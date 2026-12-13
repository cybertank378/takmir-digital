-- Backfill existing legacy mosques.ltmnu_code values (LTMNU-MA-3671...) to Tier format (LTMNU-MA-T1..T3 3671...)
-- Tier precedence:
--   T3: Approved papanisasi request OR completed PLANG_PAPANISASI branding request
--   T2: Completed QR_CODE_LTMNU branding request
--   T1: Default (Terpublikasi / Terdaftar)
UPDATE "mosques" m
SET "ltmnu_code" = regexp_replace(
    m."ltmnu_code",
    '^(LTMNU-(?:MA|MU))-([0-9]+)$',
    '\1-' ||
    CASE
        WHEN EXISTS (
            SELECT 1 FROM "papanisasi_requests" pr
            WHERE pr."mosque_id" = m."id" AND pr."status" = 'DISETUJUI'
        ) OR EXISTS (
            SELECT 1 FROM "branding_requests" br
            WHERE br."mosque_id" = m."id" AND br."type" = 'PLANG_PAPANISASI' AND br."status" = 'SELESAI'
        ) THEN 'T3'
        WHEN EXISTS (
            SELECT 1 FROM "branding_requests" br
            WHERE br."mosque_id" = m."id" AND br."type" = 'QR_CODE_LTMNU' AND br."status" = 'SELESAI'
        ) THEN 'T2'
        ELSE 'T1'
    END
    || ' \2'
)
WHERE m."ltmnu_code" ~ '^LTMNU-(MA|MU)-[0-9]+$';
