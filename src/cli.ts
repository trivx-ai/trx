#!/usr/bin/env node
import path from "path";
import {
  parseTrxFile,
  validateTrx,
  normalizeTrx,
  compileToInternal,
} from "./parser";

const argv = process.argv.slice(2);

async function main() {
  if (argv.length < 2 || argv[0] !== "parse") {
    console.log("Usage: node dist/cli.js parse <file.trx>");
    console.log("\nExamples:");
    console.log("  node dist/cli.js parse example.trx");
    console.log("  node dist/cli.js parse examples/basic-app.trx");
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), argv[1]);

  try {
    console.log(`Parsing TRX file: ${filePath}\n`);

    // Parse the file
    const doc = parseTrxFile(filePath);
    console.log("✓ Parsed successfully");

    // Validate against schema
    const { valid, errors } = validateTrx(doc);
    if (!valid) {
      console.error("\n✗ TRX validation failed:");
      console.error(JSON.stringify(errors, null, 2));
      process.exit(2);
    }
    console.log("✓ Validation passed");

    // Normalize the document
    const normalized = normalizeTrx(doc);
    console.log("✓ Normalized");

    // Compile to internal format
    const internal = compileToInternal(normalized);
    console.log("✓ Compiled to internal format\n");

    // Output compiled JSON to stdout
    console.log("=== Compiled Output ===");
    console.log(JSON.stringify(internal, null, 2));
  } catch (err: any) {
    console.error("\n✗ Error:", err.message || err);
    process.exit(3);
  }
}

main();
