# Mastery Academy - Implementation Roadmap

## Phase 1 - Architecture and Project Foundation

1. Create the React, NestJS and workspace structure.
2. Configure TypeScript, ESLint, Prettier, package scripts and environment templates.
3. Configure shared contracts and API conventions.
4. Add architecture, setup and developer documentation.
5. Add initial CI build and test workflows.

Exit criteria:

- Frontend and backend start locally.
- Baseline builds and lint pass.
- Swagger is available.
- Environment configuration is documented.
- No secrets are stored in source control.

## Phase 2 - Database and Authentication

1. Implement the Prisma schema and initial migrations.
2. Add seed data for roles, CEFR levels and sample academics.
3. Configure the identity provider adapter.
4. Implement application users, role claims and RBAC guards.
5. Add authentication and authorization integration tests.

Exit criteria:

- Database migrations and seeds work from a clean environment.
- Each role is enforced server-side.
- Protected and unauthorized journeys are tested.

Status: implementation complete. The Prisma schema, initial SQL migration, seed
configuration and JWT/RBAC foundation are present. Live migration and seed execution
remain pending because Docker/PostgreSQL is not installed in the current environment.

## Phase 3 - Public Website and Student Interface

1. Build the design system and public pages.
2. Build login and registration flows.
3. Build the student dashboard, profile and course browsing.
4. Build enrolment and lesson interfaces.

Exit criteria:

- Responsive desktop, tablet and mobile layouts.
- Public and student journeys pass Playwright tests.
- Loading, empty and error states are implemented.

Status: implementation complete for the public and student foundation. Responsive
route shells, public pages, authentication entry points, student dashboard and course
catalogue integration are present. Live course and enrolment data still require the
PostgreSQL migration and seed described in the Phase 2 prerequisite.

## Phase 4 - Academic Management and Mastery

1. Build programme, course, module and lesson administration.
2. Build activities and assessment authoring.
3. Implement progress and competency tracking.
4. Implement configurable mastery policies.

Exit criteria:

- Complete curriculum management works.
- Mastery decisions use measurable evidence rather than completion count.
- Academic and student API journeys pass integration tests.

Status: academic domain implemented. The Prisma model now includes modules, lessons,
activities, assessments, questions, submissions, lesson progress, competencies,
mastery policies and auditable mastery decisions. REST endpoints cover curriculum,
lesson progress, competency summaries and assessment submissions. Live database
verification remains pending until PostgreSQL/Docker is available.

## Phase 5 - AI English Tutor

1. Build provider abstractions for conversation and feedback.
2. Implement CEFR-aware context and usage controls.
3. Build text conversation and structured feedback.
4. Integrate speech-to-text and text-to-speech.
5. Integrate audio pronunciation assessment only through a supported speech service.

Exit criteria:

- AI provider can be changed through configuration.
- Prompts and responses remain provider-neutral at the domain layer.
- Usage, consent and safety controls are tested.

Status: text tutor foundations implemented. AI sessions and messages are persisted,
Azure OpenAI is accessed only through a backend provider, and the student interface
requires explicit consent. Azure AI Speech is documented but not yet configured or
claimed as a pronunciation service.

## Phase 6 - Administration

1. Build student and role management.
2. Build media and curriculum administration.
3. Build reports and platform analytics.
4. Build audit and platform settings views.

Exit criteria:

- Administrative capabilities are permission-controlled.
- Audit-sensitive actions are recorded.
- Major administration journeys pass tests.

Status: administration foundation implemented. Protected APIs provide user status,
role assignment, role inspection, platform overview, audit history and platform
settings. The responsive admin route shell includes overview, users, courses,
reports, audit and settings areas.

## Phase 7 - Media, Subscriptions and Notifications

1. Implement signed media upload and retrieval.
2. Implement Blob Storage adapter.
3. Implement provider-neutral subscriptions and payments.
4. Implement verified, idempotent payment webhooks.
5. Implement notifications and certificates.

Exit criteria:

- Private media access is time-limited and authorized.
- Subscription state is derived from verified payment events.
- No payment credentials or card data are stored.

Status: commerce, media and notification foundations implemented. Webhooks require
raw payload signature verification and deduplicate by provider event ID. Blob uploads
and downloads use short-lived Azure SAS URLs. Live operations remain dependent on
PostgreSQL migrations and provider credentials.

## Phase 8 - Testing and Quality Assurance

1. Run unit and integration suites.
2. Run frontend and end-to-end tests.
3. Perform security and privacy checks.
4. Verify major user journeys and accessibility.
5. Resolve build, test and regression failures.

Status: testing and quality automation implemented. Unit, route and API health tests
are present, Playwright browser journeys are configured, and CI runs build, lint,
test and Prisma validation. Live database and external provider integration remain
deployment prerequisites.

## Phase 9 - Azure Deployment

1. Prepare Bicep infrastructure templates.
2. Configure Key Vault and environment values.
3. Configure Static Web Apps and App Service deployments.
4. Configure database, storage and monitoring.
5. Add GitHub Actions deployment workflows.
6. Run production smoke tests and rollback checks.

Azure resources will not be created by implementation tooling until the user approves
the production architecture and explicitly authorizes deployment.

Status: Azure deployment assets prepared. The Bicep template defines App Service,
PostgreSQL Flexible Server, private Blob Storage, Key Vault, Application Insights and
Static Web Apps. A manual GitHub Actions deployment workflow is present. Azure CLI
and Bicep compilation are pending locally because those tools are not installed.
