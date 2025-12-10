# 🚀 TRX Parser

Official parser and validator for `.trx` files - the Trivx Infrastructure & Workflow Definition Language.

## Overview

TRX is a YAML-compatible configuration language for defining:

- Application metadata
- Build & deployment pipelines
- Infrastructure provisioning
- Environment variables & secrets
- Monitoring & SRE rules
- AI automation & self-healing logic

## Installation

```bash
npm install
npm run build
```

## Usage

### CLI

Parse and validate a `.trx` file:

```bash
node dist/cli.js parse <file.trx>
```

Example:

```bash
node dist/cli.js parse examples/basic-app.trx
```

### Programmatic

```typescript
import {
  parseTrxFile,
  validateTrx,
  normalizeTrx,
  compileToInternal,
} from "./src/parser";

const doc = parseTrxFile("example.trx");
const { valid, errors } = validateTrx(doc);

if (valid) {
  const normalized = normalizeTrx(doc);
  const internal = compileToInternal(normalized);
  console.log(internal);
}
```

## Development

```bash
# Build TypeScript
npm run build

# Run in dev mode
npm run dev parse examples/basic-app.trx
```

## Features

- ✅ YAML parsing with full schema validation
- ✅ JSON Schema-based validation using AJV
- ✅ Automatic normalization and defaults
- ✅ Compilation to internal JSON format
- ✅ Type-safe TypeScript implementation
- ✅ Comprehensive error reporting

## TRX File Structure

```yaml
version: 1.0.0

app:
  name: my-app
  framework: nextjs
  runtime: node
  ports: [3000]

infra:
  provider: aws
  region: us-east-1
  runtime: docker
  replicas: 2
  autoscaling: true

pipeline:
  build:
    command: npm run build
  deploy:
    strategy: rolling
    trigger: on-merge
```

## Documentation

See the [docs](./docs) folder for:

- [TRX Language Specification](./docs/TRX%20Language%20Specification.md)
- [Parser Documentation](./docs/trxparser.md)
- [VS Code Extension Guide](./docs/trx-extension.md)

## License

MIT
