import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditSdkAuthDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good SDK auth docs score highly', () => {
  const report = auditSdkAuthDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.equal(report.score, 100);
});

test('bad docs fail with recommendations', () => {
  const report = auditSdkAuthDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 30);
  assert.ok(report.recommendations.some(r => r.includes('environment variables')));
});

test('warnings catch SDK auth rough edges', () => {
  const report = auditSdkAuthDocs('Browser token auth with 401 unauthorized and scope permission.', { minScore: 1 });
  assert.ok(report.warnings.length >= 2);
});

test('formats readable report', () => {
  assert.match(formatReport(auditSdkAuthDocs(bad)), /sdk-auth-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});
