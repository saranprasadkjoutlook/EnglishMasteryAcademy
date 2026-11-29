CREATE TYPE "CompetencyType" AS ENUM ('SPEAKING', 'LISTENING', 'READING', 'WRITING', 'GRAMMAR', 'VOCABULARY', 'PRONUNCIATION');
CREATE TYPE "SubmissionStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'SCORED', 'EXPIRED');
CREATE TYPE "MasteryStatus" AS ENUM ('DEVELOPING', 'PROFICIENT', 'MASTERED');
CREATE TYPE "LessonProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

CREATE TABLE "modules" (
    "id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sort_order" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lessons" (
    "id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "objectives" JSONB NOT NULL,
    "video_asset_id" UUID,
    "audio_asset_id" UUID,
    "written_content" TEXT,
    "sort_order" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lessons_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "activities" (
    "id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "assessments" (
    "id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "competency_id" UUID,
    "title" TEXT NOT NULL,
    "instructions" TEXT,
    "passing_score" DECIMAL(5,2) NOT NULL DEFAULT 70,
    "max_attempts" INTEGER,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "assessments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "questions" (
    "id" UUID NOT NULL,
    "assessment_id" UUID NOT NULL,
    "prompt" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "points" DECIMAL(8,2) NOT NULL DEFAULT 1,
    "sort_order" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "answer_options" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL,
    CONSTRAINT "answer_options_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "submissions" (
    "id" UUID NOT NULL,
    "assessment_id" UUID NOT NULL,
    "enrolment_id" UUID NOT NULL,
    "attempt_no" INTEGER NOT NULL,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "score" DECIMAL(5,2),
    "submitted_at" TIMESTAMP(3),
    "scored_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "submissions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "answer_submissions" (
    "id" UUID NOT NULL,
    "submission_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "text_answer" TEXT,
    "option_id" UUID,
    "is_correct" BOOLEAN,
    "points_earned" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "feedback" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "answer_submissions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lesson_progress" (
    "id" UUID NOT NULL,
    "enrolment_id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "status" "LessonProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "percent" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "competencies" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "type" "CompetencyType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "cefr_level_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "competencies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "mastery_policies" (
    "id" UUID NOT NULL,
    "competency_id" UUID NOT NULL,
    "minimum_score" DECIMAL(5,2) NOT NULL DEFAULT 80,
    "minimum_attempts" INTEGER NOT NULL DEFAULT 1,
    "evidence_count" INTEGER NOT NULL DEFAULT 1,
    "validity_days" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "mastery_policies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "student_competencies" (
    "id" UUID NOT NULL,
    "enrolment_id" UUID NOT NULL,
    "competency_id" UUID NOT NULL,
    "status" "MasteryStatus" NOT NULL DEFAULT 'DEVELOPING',
    "best_score" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "evidence_count" INTEGER NOT NULL DEFAULT 0,
    "last_assessed_at" TIMESTAMP(3),
    "mastered_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "student_competencies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "mastery_records" (
    "id" UUID NOT NULL,
    "enrolment_id" UUID NOT NULL,
    "student_competency_id" UUID NOT NULL,
    "submission_id" UUID,
    "status" "MasteryStatus" NOT NULL,
    "score" DECIMAL(5,2) NOT NULL,
    "evidence_summary" JSONB NOT NULL,
    "decided_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "mastery_records_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "modules_course_id_sort_order_key" ON "modules"("course_id", "sort_order");
CREATE UNIQUE INDEX "lessons_module_id_sort_order_key" ON "lessons"("module_id", "sort_order");
CREATE UNIQUE INDEX "activities_lesson_id_sort_order_key" ON "activities"("lesson_id", "sort_order");
CREATE UNIQUE INDEX "questions_assessment_id_sort_order_key" ON "questions"("assessment_id", "sort_order");
CREATE UNIQUE INDEX "answer_options_question_id_sort_order_key" ON "answer_options"("question_id", "sort_order");
CREATE UNIQUE INDEX "submissions_assessment_id_enrolment_id_attempt_no_key" ON "submissions"("assessment_id", "enrolment_id", "attempt_no");
CREATE UNIQUE INDEX "answer_submissions_submission_id_question_id_key" ON "answer_submissions"("submission_id", "question_id");
CREATE UNIQUE INDEX "lesson_progress_enrolment_id_lesson_id_key" ON "lesson_progress"("enrolment_id", "lesson_id");
CREATE UNIQUE INDEX "competencies_code_key" ON "competencies"("code");
CREATE UNIQUE INDEX "mastery_policies_competency_id_key" ON "mastery_policies"("competency_id");
CREATE UNIQUE INDEX "student_competencies_enrolment_id_competency_id_key" ON "student_competencies"("enrolment_id", "competency_id");
CREATE INDEX "mastery_records_enrolment_id_decided_at_idx" ON "mastery_records"("enrolment_id", "decided_at");

ALTER TABLE "modules" ADD CONSTRAINT "modules_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "activities" ADD CONSTRAINT "activities_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_competency_id_fkey" FOREIGN KEY ("competency_id") REFERENCES "competencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "questions" ADD CONSTRAINT "questions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "answer_options" ADD CONSTRAINT "answer_options_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_enrolment_id_fkey" FOREIGN KEY ("enrolment_id") REFERENCES "enrolments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "answer_submissions" ADD CONSTRAINT "answer_submissions_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "answer_submissions" ADD CONSTRAINT "answer_submissions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_enrolment_id_fkey" FOREIGN KEY ("enrolment_id") REFERENCES "enrolments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "competencies" ADD CONSTRAINT "competencies_cefr_level_id_fkey" FOREIGN KEY ("cefr_level_id") REFERENCES "cefr_levels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "mastery_policies" ADD CONSTRAINT "mastery_policies_competency_id_fkey" FOREIGN KEY ("competency_id") REFERENCES "competencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_competencies" ADD CONSTRAINT "student_competencies_enrolment_id_fkey" FOREIGN KEY ("enrolment_id") REFERENCES "enrolments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_competencies" ADD CONSTRAINT "student_competencies_competency_id_fkey" FOREIGN KEY ("competency_id") REFERENCES "competencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "mastery_records" ADD CONSTRAINT "mastery_records_enrolment_id_fkey" FOREIGN KEY ("enrolment_id") REFERENCES "enrolments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "mastery_records" ADD CONSTRAINT "mastery_records_student_competency_id_fkey" FOREIGN KEY ("student_competency_id") REFERENCES "student_competencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
