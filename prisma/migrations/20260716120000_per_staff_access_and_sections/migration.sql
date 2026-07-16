-- Per-user admin section access. Owners ignore this list (full access); each
-- sub-admin's `capabilities` is the allow-list of sections they can reach.
-- Existing sub-admins keep the previous day-to-day set so nobody loses access.
ALTER TABLE "AdminUser" ADD COLUMN "capabilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "AdminUser" SET "capabilities" = ARRAY['bookings','hours','pricing'] WHERE "role" = 'SUBADMIN';

-- Front-page section visibility. §02 "Five kinds of day" is parked by default;
-- its content is kept and it can be turned back on from the admin settings.
ALTER TABLE "SiteSettings" ADD COLUMN "sectionsHidden" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "SiteSettings" SET "sectionsHidden" = ARRAY['days'] WHERE "id" = 1;
