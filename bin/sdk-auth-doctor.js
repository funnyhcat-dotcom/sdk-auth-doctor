#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditSdkAuthDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`sdk-auth-doctor

Usage:
  sdk-auth-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]

Checks SDK auth docs for copy-paste-ready developer experience:
  - install/setup, env vars, API keys, OAuth, token refresh
  - secret safety, browser/server usage, errors, scopes
  - examples, tests/mocks, rotation, troubleshooting

Examples:
  sdk-auth-doctor README.md
  sdk-auth-doctor docs/auth.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: sdk-auth-doctor <README.md|docs.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditSdkAuthDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
