# sdk-auth-doctor

A zero-dependency CLI that grades SDK authentication docs so developers can copy, paste, and authenticate safely without leaking secrets or getting stuck on 401/403 errors.

```bash
npx sdk-auth-doctor README.md --min-score 85
```

## Checks

- Install and authenticated client setup
- Environment variables
- API keys and bearer tokens
- OAuth/OIDC flows, client credentials, PKCE
- Token expiry, refresh, retry, reauthentication
- Secret safety: vaults, redaction, masking, never commit
- Browser vs server usage
- 401/403, invalid token, insufficient scope errors
- Scopes and least privilege
- Tenant/workspace/account/region selection
- Concrete code examples
- Testing, mocks, fake tokens, sandbox/CI
- Key rotation and revocation
- Troubleshooting guidance

## Usage

```bash
sdk-auth-doctor README.md
sdk-auth-doctor docs/auth.md --min-score 90
sdk-auth-doctor docs/auth.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx sdk-auth-doctor README.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
