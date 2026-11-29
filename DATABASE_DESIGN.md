# Mastery Academy - Database and Domain Design

## 1. Entity Hierarchy

```text
Academy
  -> Programmes
  -> CEFR Levels
  -> Courses
  -> Modules
  -> Lessons
  -> Activities
  -> Assessments
```

Assessments and activities belong to lessons and may also be linked to competencies.
Courses belong to a programme and CEFR level; levels represent A1 through C2.

## 2. Core Entities

| Entity | Purpose |
|---|---|
| User | Identity-provider subject and application account |
| Role | Student, academic administrator or super administrator |
| Permission | Fine-grained capability |
| StudentProfile | Student-specific profile and learning preferences |
| Programme | A learning product or curriculum track |
| CefrLevel | CEFR level metadata and ordering |
| Course | Measurable course with outcomes and enrolments |
| Module | Curriculum grouping inside a course |
| Lesson | Learning unit with objectives and media |
| Activity | Practice item or interactive exercise |
| Enrolment | Student membership in a course |
| LearningPath | Ordered courses and/or competencies |
| LessonProgress | Lesson state and completion evidence |
| Assessment | Quiz, writing task or structured evaluation |
| Question | Assessment prompt and configuration |
| AnswerOption | Selectable options where applicable |
| Submission | Student assessment attempt |
| AnswerSubmission | Individual answers in a submission |
| Competency | Speaking, listening, reading, writing, grammar or vocabulary |
| StudentCompetency | Student evidence and current status |
| MasteryRecord | Mastery decision and criterion evidence |
| AiTutorSession | Tutor interaction context |
| AiConversationMessage | Conversation turn and safe content metadata |
| AiFeedback | Structured tutor or assessment feedback |
| MediaAsset | Media metadata and private/public storage location |
| Subscription | Student plan or course entitlement |
| Payment | Provider transaction and status |
| Notification | In-app or external notification |
| Certificate | Issued learning credential |
| AuditLog | Security-sensitive administrative event |

## 3. Important Relationships

- Users may have multiple roles; roles may contain many permissions.
- A student profile belongs to one user.
- Programmes contain courses.
- Courses belong to a CEFR level and contain modules.
- Modules contain lessons.
- Lessons contain activities and assessments.
- Enrolments connect users to courses and control access.
- Learning paths are composed of ordered course or competency requirements.
- Submissions belong to one enrolment, assessment and attempt sequence.
- Mastery records aggregate assessment and activity evidence for competency decisions.
- AI sessions belong to a student and may reference course, lesson and CEFR context.
- Payments belong to a subscription or course purchase and retain provider identifiers.
- Media assets reference a PostgreSQL row rather than storing file bytes.
- Audit logs reference acting users without storing secrets or payment data.

## 4. Relational Requirements

- UUID primary keys for public-domain entities
- UTC timestamps: createdAt and updatedAt
- Soft deletion or archival state for academic and commercial records
- Cascading only for true ownership; protect financial and audit history
- Unique constraints on provider identities, enrolments and external references
- Check constraints for enum-like and score-range data where supported
- Indexes for user, enrolment, course, level, assessment and mastery lookups
- Optimistic or transactional writes for submission and mastery transitions

## 5. Mastery Model

A competency combines multiple evidence sources: assessment attempts, activities and
human review where required. Mastery is determined by a configurable policy rather than
lesson completion alone.

Each policy should specify:

- Minimum score
- Minimum attempts or evidence count
- Required skill or competency
- Validity/expiry period where applicable
- Reassessment interval

Writing, grammar and vocabulary may use AI-generated feedback plus measurable rubric
scores, but final policy decisions must remain auditable and configurable.

## 6. Migration and Seeding

Prisma migrations will be checked into source control. Seed data should include:

- Core roles and permissions
- CEFR levels A1-C2
- Sample programmes and courses
- Representative modules and lessons
- Sample assessments and competencies
- Development-only users

Seed scripts must be deterministic and must never contain production secrets.
