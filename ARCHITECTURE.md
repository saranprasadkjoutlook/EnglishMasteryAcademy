# Mastery Academy - Solution Architecture

## 1. Product Scope

Mastery Academy is a multi-role, mastery-based English learning platform. The initial
release separates public discovery, student learning, academic administration, and
platform administration while sharing a common domain model and identity.

## 2. Logical Architecture

```text
React / TypeScript / Vite
        |
        | HTTPS / REST
        v
NestJS API
  - HTTP controllers and OpenAPI
  - Guards, RBAC and request validation
  - Academic, learning and assessment services
  - AI provider abstraction
  - Media and payment provider abstractions
        |
        +--> PostgreSQL / Prisma
        +--> Azure Blob Storage
        +--> Azure OpenAI / Foundry
        +--> Azure Speech
        +--> Payment provider webhook/API
        +--> Application Insights
```

## 3. Monorepo Structure

```text
masteryacademy/
  apps/
    web/                    # React, TypeScript and Vite
    api/                    # NestJS REST API
  packages/
    shared/                 # Shared DTO contracts and enums
    config/                 # Shared TypeScript and lint configuration
  prisma/
    schema.prisma
    migrations/
    seed.ts
  infrastructure/
    bicep/
  .github/workflows/
  docs/
    architecture/
    api/
    database/
  docker-compose.yml
  package.json
  pnpm-workspace.yaml
```

Application modules should remain independently maintainable:

```text
Identity:
  auth, users, roles, permissions

Academic:
  programmes, cefr-levels, courses, modules, lessons,
  learning-materials, activities

Learning:
  enrolments, learning-paths, lesson-progress,
  assessments, submissions, competencies, mastery

AI:
  ai-tutor, conversation, feedback,
  recommendations, usage, provider abstraction

Operations:
  media, subscriptions, payments, notifications,
  analytics, certificates, audit
```

## 4. Frontend Architecture

Use route groups for public, student, academic administration, and super administration
areas. Reusable foundations include:

- Design tokens and accessible UI primitives
- App shell and role-aware navigation
- TanStack Query API hooks
- React Hook Form and Zod form schemas
- Central API client and typed error handling
- Loading, empty, validation, error and success states
- Protected route wrappers for user experience only; authorization remains in the API

## 5. Backend Architecture

NestJS modules own domain behavior and expose REST controllers. Cross-cutting concerns
use framework guards and interceptors for authentication, RBAC, validation, audit,
logging and response shaping.

Core implementation patterns:

- DTO validation with class-validator
- Prisma repositories or scoped data services
- Provider interfaces behind adapters
- Idempotent payment and media operations
- Domain-level competency and mastery services
- Centralized exception mapping
- OpenAPI decorators and generated/checked API documentation

## 6. Azure Hosting Architecture

```text
Azure Front Door (optional global layer)
  |
  +--> Azure Static Web Apps: React application
  |
  +--> Azure App Service: NestJS API
         |
         +--> Azure Database for PostgreSQL Flexible Server
         +--> Azure Blob Storage
         +--> Microsoft Foundry / Azure OpenAI
         +--> Azure AI Speech
         +--> Azure Key Vault
         +--> Azure Application Insights
         +--> Payment provider service
```

Azure Static Web Apps should serve only static frontend assets. The API should never
hold AI, database or provider secrets in frontend configuration.

Local development uses separate environment files and local emulators or non-production
provider accounts. No Azure resource will be provisioned without explicit approval.

## 7. Identity and Access

The recommended identity provider is Microsoft Entra External ID. It provides
standards-based login, registration, MFA options and identity federation.

Identity tables should store application user records and role assignments. Password
management is delegated to the identity provider; the application never stores
password credentials.

Required roles:

- Public visitor
- Student
- Academic administrator
- Super administrator

Authorization is enforced by server guards, while route protection in React only
controls navigation and presentation.

## 8. AI Architecture

Separate provider-facing interfaces should cover:

- Conversation
- Writing and grammar assessment
- Feedback generation
- Learning recommendations
- Speech-to-text
- Text-to-speech

Azure OpenAI or Foundry models should be selected through provider configuration. AI
calls must include student CEFR level, learning objectives and approved learning history.
Prompts must exclude unnecessary personal data and enforce child-safety, privacy and
conversation limits when applicable.

Pronunciation scoring must use Azure AI Speech or an equivalent audio speech service;
text-only AI must not be marketed as accurate pronunciation assessment.

## 9. Media Architecture

The backend generates validated upload URLs and stores media metadata in PostgreSQL.
Downloads use short-lived signed URLs or authenticated proxy endpoints. Blob containers
may be separated by public marketing assets and private educational/student assets.

Allowed content types and size limits must be configurable and enforced server-side.
Student audio consent and retention policies are required before voice features accept
recordings.

## 10. Reliability and Security

- HTTPS-only production traffic
- Server-side validation and centralized exception handling
- Parameterized queries through Prisma
- CSRF protection appropriate to the session strategy
- Rate limiting on authentication, AI and media endpoints
- Content Security Policy and secure frontend headers
- Secrets in environment variables locally and Key Vault in Azure
- Audit events for administrator and security-sensitive operations
- Backups and restore testing for PostgreSQL
- Structured logs and Application Insights monitoring
- Data minimization and configurable retention/deletion workflows

## 11. External Dependencies

Required:

- PostgreSQL
- Microsoft Entra External ID
- Azure Blob Storage
- Azure OpenAI or Microsoft Foundry
- Azure AI Speech
- Azure Application Insights
- Azure Key Vault

Conditional:

- Payment provider account and API credentials
- Azure Front Door
- Azure Static Web Apps custom domain
- Email/SMS notification providers
- CDN or media transcoding service
