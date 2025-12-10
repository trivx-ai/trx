import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import Ajv, { ErrorObject } from "ajv";

const SCHEMA_PATH = path.resolve(process.cwd(), "trx.schema.json");

export type TrxDocument = any; // you can replace 'any' with a stricter TS interface if desired

/**
 * Load the TRX JSON schema from disk
 */
function loadSchema(): object {
  const raw = fs.readFileSync(SCHEMA_PATH, "utf8");
  return JSON.parse(raw);
}

/**
 * Parse a .trx file (YAML format)
 * @param filePath Path to the .trx file
 * @returns Parsed TRX document
 */
export function parseTrxFile(filePath: string): TrxDocument {
  const content = fs.readFileSync(filePath, "utf8");
  // parse YAML: allows TRX to be YAML-compatible
  const doc = yaml.load(content);
  if (!doc || typeof doc !== "object") {
    throw new Error("Empty or invalid TRX document");
  }
  return doc as TrxDocument;
}

/**
 * Validate a TRX document against the schema
 * @param doc Parsed TRX document
 * @returns Validation result with errors if invalid
 */
export function validateTrx(doc: TrxDocument): {
  valid: boolean;
  errors?: ErrorObject[];
} {
  const schema = loadSchema();
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const valid = validate(doc) as boolean;
  return { valid, errors: validate.errors ?? undefined };
}

/**
 * Normalize a TRX document by adding defaults and converting shorthand
 * @param doc Parsed TRX document
 * @returns Normalized TRX document
 */
export function normalizeTrx(doc: TrxDocument): TrxDocument {
  // Minimal normalization: fill defaults and convert shorthand
  const normalized = { ...doc };

  // Ensure version exists
  if (!normalized.version) normalized.version = "1.0.0";

  // Ensure app.ports is array if present as single number
  if (normalized.app && typeof normalized.app.ports === "number") {
    normalized.app.ports = [normalized.app.ports];
  }

  // Defaults for infra
  if (!normalized.infra)
    normalized.infra = { provider: "custom", runtime: "docker" };
  if (!("autoscaling" in normalized.infra))
    normalized.infra.autoscaling = false;
  if (!("replicas" in normalized.infra)) normalized.infra.replicas = 1;

  // pipeline defaults
  if (normalized.pipeline && normalized.pipeline.deploy) {
    if (!normalized.pipeline.deploy.strategy)
      normalized.pipeline.deploy.strategy = "rolling";
    if (!normalized.pipeline.deploy.trigger)
      normalized.pipeline.deploy.trigger = "on-merge";
  }

  // monitoring defaults
  if (normalized.monitoring) {
    if (!("logs" in normalized.monitoring)) normalized.monitoring.logs = true;
    if (!("metrics" in normalized.monitoring))
      normalized.monitoring.metrics = true;
  }

  // ai defaults
  if (normalized.ai) {
    if (!("optimize_pipeline" in normalized.ai))
      normalized.ai.optimize_pipeline = false;
    if (!("detect_vulnerabilities" in normalized.ai))
      normalized.ai.detect_vulnerabilities = false;
    if (!("suggest_improvements" in normalized.ai))
      normalized.ai.suggest_improvements = false;
  }

  return normalized;
}

/**
 * Compile a TRX document into internal engine-friendly JSON
 * @param doc Normalized TRX document
 * @returns Internal JSON representation
 */
export function compileToInternal(doc: TrxDocument): object {
  // This function converts TRX schema into an internal, engine-friendly JSON.
  // Keep this mapping lightweight and adjust later for your infra engine.
  const internal = {
    meta: {
      version: doc.version,
      project: doc.metadata?.project ?? doc.app?.name,
      owner: doc.metadata?.owner ?? null,
      team: doc.metadata?.team ?? null,
    },
    app: doc.app ?? {},
    infra: doc.infra ?? {},
    pipeline: doc.pipeline ?? {},
    env: doc.env ?? {},
    monitoring: doc.monitoring ?? {},
    self_heal: doc.self_heal ?? {},
    ai: doc.ai ?? {},
    sre: doc.sre ?? {},
  };
  return internal;
}
