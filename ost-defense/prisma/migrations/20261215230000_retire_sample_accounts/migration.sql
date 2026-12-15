-- Switch off the demonstration logins once a real administrator exists.
-- Runs once; on a fresh database (no users yet) it does nothing and the seed applies the same rule.
UPDATE "User"
SET "active" = false, "sessionVersion" = "sessionVersion" + 1
WHERE "email" IN ('admin@ostdefense.local', 'staff@ostdefense.local', 'customer@example.com')
  AND "active" = true
  AND EXISTS (
    SELECT 1 FROM "User" a
    WHERE a."role" = 'ADMIN' AND a."active" = true AND a."email" NOT LIKE '%@ostdefense.local'
  );
