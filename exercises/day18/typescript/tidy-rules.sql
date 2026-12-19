-- Tidy rules for the Chimney Registry.
--
-- Chimney rules start with "-- rule: <name>" and return chimney ids.
-- Route rules start with "-- route-rule: <name>" and return stop rowids as "id".
-- Route rules are planned after all chimney rules.
--
--   node registry.ts tidy --dry-run   shows what each rule would remove
--   node registry.ts tidy             removes it
--
-- Example:
--   -- rule: chimneys surveyed before 1900
--   SELECT id FROM chimney WHERE surveyed_in < 1900;

-- rule: superseded chimneys at the same exact address
SELECT c.id
FROM chimney c
WHERE c.deleted_at IS NULL
  AND EXISTS (
    SELECT 1
    FROM chimney better
    WHERE better.address = c.address
      AND better.deleted_at IS NULL
      AND (
        better.surveyed_in > c.surveyed_in
        OR (better.surveyed_in = c.surveyed_in AND better.id < c.id)
      )
  );

-- rule: bricked chimneys remaining after earlier rules
SELECT id FROM chimney WHERE status = 'BRICKED' AND deleted_at IS NULL;

-- route-rule: stops without a live chimney
SELECT s.rowid AS id
FROM routes.stop s
WHERE NOT EXISTS (
  SELECT 1
  FROM chimney c
  WHERE c.address = s.address
    AND c.flue = s.flue
    AND c.deleted_at IS NULL
);
