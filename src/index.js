const CHECKS = [
  { id: 'install-config', points: 8, message: 'Shows install and auth client setup.', test: t => /(npm install|pnpm add|yarn add|pip install|go get|install)/i.test(t) && /(api key|token|client|auth)/i.test(t) },
  { id: 'env-vars', points: 8, message: 'Documents environment variables.', test: t => /(environment variable|env var|\.env|process\.env|SDK_.*KEY|API_KEY|AUTH_TOKEN)/i.test(t) },
  { id: 'api-key-auth', points: 7, message: 'Covers API key or bearer token auth.', test: t => /(api key|bearer token|authorization header|Authorization: Bearer|x-api-key)/i.test(t) },
  { id: 'oauth-flow', points: 9, message: 'Explains OAuth/token flow when relevant.', test: t => /(OAuth|OIDC|authorization code|client credentials|refresh token|access token|scope)/i.test(t) },
  { id: 'token-refresh', points: 8, message: 'Documents refresh/expiry behavior.', test: t => /(refresh|expires|expiry|expired|token rotation|renew|401 retry)/i.test(t) },
  { id: 'secret-safety', points: 10, message: 'Warns about secret safety.', test: t => /(secret|never commit|do not commit|server-side|redact|mask|leak|credential|vault)/i.test(t) },
  { id: 'browser-server', points: 7, message: 'Clarifies browser vs server usage.', test: t => /(browser|frontend|client-side|server-side|backend|public client|confidential client)/i.test(t) },
  { id: 'errors', points: 8, message: 'Documents auth errors.', test: t => /(401|403|unauthorized|forbidden|invalid_token|insufficient_scope|invalid api key|permission)/i.test(t) },
  { id: 'scopes-permissions', points: 7, message: 'Covers scopes/permissions.', test: t => /(scope|permission|read:|write:|least privilege|role|RBAC)/i.test(t) },
  { id: 'multi-tenant', points: 5, message: 'Explains tenant/account selection.', test: t => /(tenant|workspace|organization|account id|project id|region)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete code examples.', test: t => /(```(js|ts|javascript|typescript|python|go)|curl)/i.test(t) && /(api key|token|oauth|auth|client)/i.test(t) },
  { id: 'testing-mocks', points: 5, message: 'Includes testing/mocking guidance.', test: t => /(test|mock|stub|fake token|sandbox|CI|unit test)/i.test(t) },
  { id: 'rotation-revocation', points: 5, message: 'Mentions key rotation/revocation.', test: t => /(rotate|rotation|revoke|revocation|roll key|disable token)/i.test(t) },
  { id: 'troubleshooting', points: 3, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|debug|common errors|diagnose|support)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditSdkAuthDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditRegionResidencyDocs = auditSdkAuthDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(api key|token|secret)/i.test(text) && !/(never commit|do not commit|vault|server-side|redact|mask)/i.test(text)) warnings.push('Auth docs should warn users not to commit or expose secrets.');
  if (/(browser|frontend|client-side)/i.test(text) && !/(server-side|public client|PKCE|do not expose|backend)/i.test(text)) warnings.push('Browser auth docs should clarify safe public-client patterns and server-side secret handling.');
  if (/(401|unauthorized|expired)/i.test(text) && !/(refresh|rotate|retry|reauthenticate)/i.test(text)) warnings.push('401 docs should explain refresh, rotation, retry, or reauthentication behavior.');
  if (/(scope|permission)/i.test(text) && !/(least privilege|required scope|insufficient_scope)/i.test(text)) warnings.push('Scope docs should identify least-privilege and missing-scope errors.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'install-config': 'Show package installation plus authenticated SDK client construction.',
    'env-vars': 'Document environment variables such as API_KEY, AUTH_TOKEN, CLIENT_ID, and CLIENT_SECRET.',
    'api-key-auth': 'Explain API key or bearer-token authentication and required headers.',
    'oauth-flow': 'Document OAuth/OIDC flow, scopes, authorization code, client credentials, or PKCE if supported.',
    'token-refresh': 'Explain access-token expiry, refresh tokens, 401 retry, and reauthentication behavior.',
    'secret-safety': 'Warn users never to commit secrets; recommend server-side storage, vaults, redaction, and masking.',
    'browser-server': 'Clarify browser vs server usage, public vs confidential clients, and frontend safety.',
    errors: 'Document 401, 403, invalid_token, insufficient_scope, and invalid API key errors.',
    'scopes-permissions': 'List scopes/permissions and least-privilege recommendations.',
    'multi-tenant': 'Explain tenant, workspace, organization, account, project, or region selection.',
    examples: 'Add concrete JavaScript/TypeScript/Python/curl examples for authenticated requests.',
    'testing-mocks': 'Add test, mock, fake token, sandbox, or CI guidance.',
    'rotation-revocation': 'Document key rotation, revocation, disabling tokens, and incident response.',
    troubleshooting: 'Add troubleshooting guidance for missing env vars, expired tokens, scopes, and 401/403 errors.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} sdk-auth-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
