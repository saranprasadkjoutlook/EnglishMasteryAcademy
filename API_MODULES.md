# Mastery Academy - API Module Structure

## 1. API Conventions

- REST-style resources with versioned routes such as `/api/v1`
- JSON request and response bodies
- Prisma-neutral DTO contracts
- JWT or secure identity-provider bearer tokens
- NestJS guards for authentication and RBAC
- Class-validator request validation
- Pagination for collection endpoints
- Filtering and sorting through explicit query DTOs
- Centralized exceptions and correlation identifiers
- Swagger/OpenAPI generated from controllers and schemas

## 2. Modules

| Module | Example Resources |
|---|---|
| Auth | Session verification, account linking, token claims |
| Users | `/users`, profiles, role assignments |
| Students | `/students`, profile, learning summary |
| Roles | `/roles`, `/permissions` |
| Programmes | `/programmes` |
| CEFR | `/cefr-levels` |
| Courses | `/courses`, outcomes, publishing state |
| Modules | `/modules` |
| Lessons | `/lessons`, lesson resources and activities |
| Enrolments | `/enrolments` |
| LearningPaths | `/learning-paths` |
| Progress | `/progress`, competency and mastery state |
| Assessments | `/assessments`, `/questions`, submissions |
| AI Tutor | `/ai/sessions`, `/ai/messages`, feedback |
| Media | `/media/upload`, `/media/:id/access` |
| Subscriptions | `/subscriptions`, entitlements |
| Payments | `/payments`, provider webhooks |
| Notifications | `/notifications` |
| Analytics | `/analytics/student`, `/analytics/platform` |
| Certificates | `/certificates` |
| Administration | platform settings, audit logs |

## 3. Required Cross-Cutting Behavior

- Authentication guard on protected resources
- Role and permission guards for administrative operations
- Ownership guards for student records and submissions
- Input validation and maximum payload limits
- Rate limiting for authentication and AI endpoints
- Audit events for role changes and sensitive administration
- Structured logs without secrets or sensitive media content
- Idempotency on payment and media operations where required

## 4. Payment Boundary

The API will expose provider-neutral subscription and checkout operations. Provider
webhooks enter a dedicated adapter and update transactions through idempotency keys.
The platform must not store card details.

## 5. AI Boundary

AI endpoints will be provider-neutral and enforce:

- Authentication and role access
- Per-session and per-user usage limits
- Cost and token-budget configuration
- PII minimization
- Consent checks for voice or recording features
- Structured provider error responses
- Configurable model and safety settings
