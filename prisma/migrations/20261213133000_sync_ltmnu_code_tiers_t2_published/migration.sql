-- Sync mosques.ltmnu_code Tier according to updated Tier rules:
--   T3 = Terpasang Papanisasi (papanisasi DISETUJUI or branding PLANG_PAPANISASI SELESAI)
--   T2 = Terpublikasi + QR LTMNU (publication_status = DISETUJUI or branding QR_CODE_LTMNU SELESAI)
--   T1 = Terverifikasi (default)
UPDATE "mosques" m
SET "ltmnu_code" = regexp_replace(
    m."ltmnu_code",
    '^(LTMNU-(?:MA|MU))-(?:T[123]\s+)?([0-9]+)$',
    '\1-' ||
    CASE
        WHEN EXISTS (
            SELECT 1 FROM "papanisasi_requests" pr
            WHERE pr."mosque_id" = m."id" AND pr."status" = 'DISETUJUI'
        ) OR EXISTS (
            SELECT 1 FROM "branding_requests" br
            WHERE br."mosque_id" = m."id" AND br."type" = 'PLANG_PAPANISASI' AND br."status" = 'SELESAI'
        ) THEN 'T3'
        WHEN m."publication_status" = 'DISETUJUI' OR EXISTS (
            SELECT 1 FROM "branding_requests" br
            WHERE br."mosque_id" = m."id" AND br."type" = 'QR_CODE_LTMNU' AND br."status" = 'SELESAI'
        ) THEN 'T2'
        ELSE 'T1'
    END
    || ' \2'
)
WHERE m."ltmnu_code" ~ '^LTMNU-(MA|MU)-(T[123]\s+)?[0-9]+$';
