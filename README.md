# Mastery Academy

Mastery Academy is a structured, AI-assisted English learning platform based on CEFR
levels A1-C2.

Project assets and software source for the online English Mastery Academy platform.
The academy is designed to improve English language training through structured
learning, AI-assisted practice and Microsoft Azure deployment.

Implementation documentation:

- [Solution architecture](./ARCHITECTURE.md)
- [Database design](./DATABASE_DESIGN.md)
- [API modules](./API_MODULES.md)
- [Implementation roadmap](./IMPLEMENTATION_ROADMAP.md)

## Phase 2 Status

The core Prisma schema, PostgreSQL migration and server-side JWT/RBAC foundation
are implemented. A live PostgreSQL instance is required to apply migrations and seed
development data.

## Phase 3 Status

The public website, login and registration entry points, student route shell,
dashboard and course catalogue are implemented. The course catalogue loads from the
versioned `/api/v1/courses` API and displays loading, error and empty states.

## Phase 4 Status

Curriculum, assessment and competency APIs are implemented. The database migration
for this phase is in `prisma/migrations/20261128_phase4_academic/migration.sql`.
Mastery is calculated from configurable evidence count and minimum average score;
lesson completion alone does not grant mastery.

## Phase 5 Status

The provider-neutral AI tutor domain, Azure OpenAI adapter, conversation/session APIs,
daily usage limits, consent capture and recommendation endpoints are implemented.
Voice features require Azure AI Speech credentials and are not claimed to work from
text-only AI. Pronunciation assessment must use actual audio processing.

## Phase 6 Status

Permission-protected administration APIs and a responsive administrator portal shell
are implemented. They cover user status, role assignment, platform overview, audit
history and settings. Live administration data requires PostgreSQL migration and
identity provider configuration.

## Phase 7 Status

Provider-neutral payment webhook processing, subscription entitlements, Azure Blob
SAS upload/download boundaries, notifications and certificate verification are
implemented. No payment or storage credentials are committed. Configure
`PAYMENT_WEBHOOK_SECRET`, `AZURE_STORAGE_ACCOUNT_NAME` and
`AZURE_STORAGE_ACCOUNT_KEY` before enabling these services.

## Phase 8 Status

CI quality automation, unit/e2e test commands, browser journeys and security/privacy
guidance are implemented. See [TESTING.md](./TESTING.md).

## Phase 9 Status

Azure deployment templates and workflows are prepared. See
[AZURE_DEPLOYMENT.md](./AZURE_DEPLOYMENT.md). Resources are not provisioned by local
tooling and require an approved GitHub deployment with Azure credentials.

## Local Requirements

- Node.js 24 or newer
- npm 11 or newer
- Docker with Docker Compose

## Start Local Services

```powershell
docker compose up -d postgres
npm install
npm run dev:api
npm run dev:web
```

Then configure identity and database values:

```powershell
Copy-Item .env.example .env
```

Set `DATABASE_URL`, `IDENTITY_JWKS_URI`, `IDENTITY_ISSUER` and
`IDENTITY_AUDIENCE`. Passwords are managed only by Microsoft Entra External ID or
another standards-based provider.

For local database setup:

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

The API documentation will be available at `http://localhost:3000/docs`.
