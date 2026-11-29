CREATE TYPE "SubscriptionStatus" AS ENUM ('INACTIVE', 'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'DISPUTED');
CREATE TYPE "MediaVisibility" AS ENUM ('PRIVATE', 'PUBLIC');
CREATE TYPE "MediaStatus" AS ENUM ('PENDING', 'READY', 'REJECTED', 'DELETED');
CREATE TYPE "NotificationChannel" AS ENUM ('IN_APP', 'EMAIL', 'SMS');
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'READ');
CREATE TYPE "CertificateStatus" AS ENUM ('ISSUED', 'REVOKED', 'EXPIRED');

CREATE TABLE "subscriptions" (
 "id" UUID NOT NULL,
 "user_id" UUID NOT NULL,
 "plan_code" TEXT NOT NULL,
 "status" "SubscriptionStatus" NOT NULL DEFAULT 'INACTIVE',
 "current_period_start" TIMESTAMP(3),
 "current_period_end" TIMESTAMP(3),
 "cancel_at_period_end" BOOLEAN NOT NULL DEFAULT false,
 "provider" TEXT NOT NULL,
 "provider_subscription_id" TEXT,
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updated_at" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payments" (
 "id" UUID NOT NULL,
 "user_id" UUID NOT NULL,
 "subscription_id" UUID,
 "amount_minor" INTEGER NOT NULL,
 "currency" TEXT NOT NULL,
 "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
 "provider" TEXT NOT NULL,
 "provider_payment_id" TEXT NOT NULL,
 "idempotency_key" TEXT NOT NULL,
 "metadata" JSONB,
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updated_at" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payment_webhook_events" (
 "id" UUID NOT NULL,
 "provider" TEXT NOT NULL,
 "external_event_id" TEXT NOT NULL,
 "event_type" TEXT NOT NULL,
 "payment_id" UUID,
 "payload_hash" TEXT NOT NULL,
 "processed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "payment_webhook_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "media_assets" (
 "id" UUID NOT NULL,
 "owner_id" UUID NOT NULL,
 "name" TEXT NOT NULL,
 "content_type" TEXT NOT NULL,
 "size_bytes" INTEGER NOT NULL,
 "blob_container" TEXT NOT NULL,
 "blob_name" TEXT NOT NULL,
 "visibility" "MediaVisibility" NOT NULL DEFAULT 'PRIVATE',
 "status" "MediaStatus" NOT NULL DEFAULT 'PENDING',
 "consent_captured" BOOLEAN NOT NULL DEFAULT false,
 "expires_at" TIMESTAMP(3),
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updated_at" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notifications" (
 "id" UUID NOT NULL,
 "user_id" UUID NOT NULL,
 "channel" "NotificationChannel" NOT NULL,
 "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
 "subject" TEXT,
 "body" TEXT NOT NULL,
 "sent_at" TIMESTAMP(3),
 "read_at" TIMESTAMP(3),
 "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "certificates" (
 "id" UUID NOT NULL,
 "user_id" UUID NOT NULL,
 "course_id" UUID NOT NULL,
 "certificate_no" TEXT NOT NULL,
 "status" "CertificateStatus" NOT NULL DEFAULT 'ISSUED',
 "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "expires_at" TIMESTAMP(3),
 "verification_hash" TEXT NOT NULL,
 "revoked_at" TIMESTAMP(3),
 CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "payments_idempotency_key_key" ON "payments"("idempotency_key");
CREATE INDEX "subscriptions_user_id_status_idx" ON "subscriptions"("user_id", "status");
CREATE INDEX "subscriptions_provider_provider_subscription_id_idx" ON "subscriptions"("provider", "provider_subscription_id");
CREATE INDEX "payments_user_id_status_idx" ON "payments"("user_id", "status");
CREATE INDEX "payments_provider_provider_payment_id_idx" ON "payments"("provider", "provider_payment_id");
CREATE UNIQUE INDEX "payment_webhook_events_external_event_id_key" ON "payment_webhook_events"("external_event_id");
CREATE UNIQUE INDEX "media_assets_blob_container_blob_name_key" ON "media_assets"("blob_container", "blob_name");
CREATE INDEX "media_assets_owner_id_status_idx" ON "media_assets"("owner_id", "status");
CREATE INDEX "notifications_user_id_status_created_at_idx" ON "notifications"("user_id", "status", "created_at");
CREATE UNIQUE INDEX "certificates_certificate_no_key" ON "certificates"("certificate_no");
CREATE UNIQUE INDEX "certificates_user_id_course_id_key" ON "certificates"("user_id", "course_id");

ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "payment_webhook_events" ADD CONSTRAINT "payment_webhook_events_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
