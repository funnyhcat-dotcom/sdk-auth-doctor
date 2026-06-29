# SDK authentication

Install the SDK and create an authenticated client:

```bash
npm install @acme/sdk
```

Set environment variables in `.env` or your secret manager:

```bash
ACME_API_KEY=sk_test_123
ACME_AUTH_TOKEN=eyJhbGciOi...
ACME_CLIENT_ID=client_123
ACME_CLIENT_SECRET=secret_456
ACME_TENANT_ID=tenant_789
```

Never commit API keys, OAuth client secrets, refresh tokens, or credentials. Keep secrets server-side, store them in a vault, redact them in logs, and mask them in CI output.

```js
import { AcmeClient } from '@acme/sdk';

const client = new AcmeClient({
  apiKey: process.env.ACME_API_KEY,
  tenantId: process.env.ACME_TENANT_ID,
  region: 'eu'
});

const projects = await client.projects.list();
```

API key auth sends `Authorization: Bearer <token>` or `x-api-key` headers. Use least privilege API keys with scopes such as `read:projects`, `write:projects`, and `billing:read`.

OAuth/OIDC supports authorization code with PKCE for browser public clients and client credentials for backend confidential clients. Browser and frontend apps must never expose `CLIENT_SECRET`; exchange codes on the backend or use PKCE.

Access tokens expire after 60 minutes. The SDK refreshes tokens automatically when a refresh token is available. A 401 `invalid_token` means the token is expired or revoked; retry once after refresh, then reauthenticate. A 403 `insufficient_scope` means the token is valid but missing the required permission.

Tenant, workspace, organization, account, project, and region can be selected in the client constructor or per request.

```js
const admin = new AcmeClient({ token: process.env.ACME_AUTH_TOKEN });
await admin.tokens.rotate('key_123');
await admin.tokens.revoke('key_old');
```

Rotate API keys every 90 days and revoke leaked or unused tokens immediately.

Testing: use fake tokens in unit tests, mock the auth transport, run sandbox credentials in CI, and assert 401/403 error handling. Do not use production secrets in tests.

Troubleshooting: check missing env vars, expired refresh tokens, revoked API keys, tenant mismatch, required scope from `insufficient_scope`, and request IDs before contacting support.
