CREATE TYPE "AiMessageRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');
CREATE TYPE "AiSessionStatus" AS ENUM ('ACTIVE', 'CLOSED');

CREATE TABLE "ai_tutor_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "cefr_level_code" "CefrCode" NOT NULL,
    "objective" TEXT NOT NULL,
    "status" "AiSessionStatus" NOT NULL DEFAULT 'ACTIVE',
    "consent_captured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "closed_at" TIMESTAMP(3),
    CONSTRAINT "ai_tutor_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_conversation_messages" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "role" "AiMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "token_count" INTEGER,
    "provider" TEXT,
    "model" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_conversation_messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_feedback" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_feedback_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_tutor_sessions_user_id_status_created_at_idx"
ON "ai_tutor_sessions"("user_id", "status", "created_at");
CREATE INDEX "ai_conversation_messages_session_id_created_at_idx"
ON "ai_conversation_messages"("session_id", "created_at");
CREATE INDEX "ai_feedback_session_id_created_at_idx"
ON "ai_feedback"("session_id", "created_at");

ALTER TABLE "ai_tutor_sessions"
ADD CONSTRAINT "ai_tutor_sessions_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_conversation_messages"
ADD CONSTRAINT "ai_conversation_messages_session_id_fkey"
FOREIGN KEY ("session_id") REFERENCES "ai_tutor_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_feedback"
ADD CONSTRAINT "ai_feedback_session_id_fkey"
FOREIGN KEY ("session_id") REFERENCES "ai_tutor_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
