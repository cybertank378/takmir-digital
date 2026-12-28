ALTER TABLE "users" ADD COLUMN "district_code" VARCHAR(16);

CREATE INDEX "users_district_code_idx" ON "users"("district_code");

ALTER TABLE "users" ADD CONSTRAINT "users_district_code_fkey" FOREIGN KEY ("district_code") REFERENCES "districts"("code") ON DELETE SET NULL ON UPDATE CASCADE;
