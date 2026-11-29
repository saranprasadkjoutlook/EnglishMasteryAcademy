# Mastery Academy - Testing and QA

## Automated Checks

Run all unit and route tests:

```powershell
npm run test
npm run lint
npm run build
```

Run API end-to-end tests:

```powershell
npm run test:e2e --workspace apps/api
```

Run browser journeys:

```powershell
npm run test:e2e --workspace apps/web
```

Browser tests require Playwright Chromium:

```powershell
npx playwright install chromium
```

## Security Checks

Before a release:

- Run `npm audit --omit=dev`.
- Confirm `.env` and credential files are not tracked.
- Rotate and remove any key accidentally committed.
- Validate identity JWKS, issuer and audience settings.
- Verify webhook secrets and signatures against the configured provider.
- Review audit events for role, status and platform-setting changes.
- Confirm private media containers do not allow public anonymous access.
- Confirm AI consent and student audio consent are captured.
- Verify PostgreSQL backup and restore procedures.
- Confirm HTTPS and HSTS are enforced in production.

## Privacy Checklist

- Collect only necessary student information.
- Minimize AI prompts and remove unnecessary personal data.
- Store no payment card details.
- Preserve an auditable deletion and retention process.
- Obtain and record consent before voice or recording features.
- Do not represent text-only AI as pronunciation assessment.
