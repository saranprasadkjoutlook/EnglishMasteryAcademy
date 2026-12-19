ALTER TABLE "users"
  ADD COLUMN "login_name" TEXT,
  ADD COLUMN "password_hash" TEXT;

CREATE UNIQUE INDEX "users_login_name_key" ON "users"("login_name");
