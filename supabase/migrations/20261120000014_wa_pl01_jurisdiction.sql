-- Washington Journey Level Plumber (PL01) jurisdiction + blueprint weights.
--
-- WA exam basis: 2015 UPC + Washington amendments (the enforced code is the
-- 2021 UPC — different). Closed book, 3 parts at 70% each: 100 code/trade,
-- 25 waste/vent sizing (Ch. 7), 25 water sizing (Ch. 6); 150 questions,
-- 270 minutes total. Tables 702.1/610.3/610.4/610.10 are provided at the
-- exam; Table 703.2 is NOT provided. WA amendment-specific question
-- coverage is COULD NOT CONFIRM / in progress — the diagnostic draws on
-- UPC-family questions, not verified WA amendments. Mirrors the WA row in
-- src/lib/domain/seed-catalog.ts (SEED_JURISDICTIONS) so the DB-backed
-- jurisdiction list does not drop WA when Supabase is configured.

INSERT INTO public.jurisdictions (
  id,
  state,
  name,
  license_level,
  code_family,
  edition,
  amendments_note,
  exam_vendor,
  question_count,
  time_limit_min,
  pass_pct,
  open_book,
  allowed_refs,
  bulletin_url,
  last_verified_at
)
VALUES (
  '11111111-1111-4111-8111-111111111104',
  'WA',
  'Washington Journey Level Plumber (PL01)',
  'journeyman',
  'UPC',
  '2015',
  'WA exam: 2015 UPC + Washington amendments (enforced code is 2021 UPC — different). Closed book, 3 parts at 70% each: 100 code/trade, 25 waste/vent sizing (Ch. 7), 25 water sizing (Ch. 6). Tables 702.1/610.3/610.4/610.10 provided; Table 703.2 is NOT provided — memorize it. WA amendment-specific question coverage: COULD NOT CONFIRM / in progress; diagnostic draws on UPC-family questions, not verified WA amendments.',
  'PSI',
  150,
  270,
  70.00,
  false,
  ARRAY['UPC Table 702.1 (provided at exam)', 'UPC Table 610.3 (provided at exam)', 'UPC Table 610.4 (provided at exam)', 'UPC Table 610.10 (provided at exam)'],
  'https://lni.wa.gov/licensing-permits/plumbing/plumber-examination',
  '2027-01-01T00:00:00Z'::timestamptz
)
ON CONFLICT (state, license_level) DO NOTHING;

-- Same 100%-normalized topic blueprint weights as TX/CA/CO
-- (migration 20261120000006); WA-specific blueprint weights are
-- COULD NOT CONFIRM.
WITH weights(topic_id, weight_pct) AS (
  VALUES
    ('22222222-2222-4222-8222-222222222201'::uuid, 8.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222202'::uuid, 10.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222203'::uuid, 9.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222204'::uuid, 14.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222205'::uuid, 8.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222206'::uuid, 18.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222207'::uuid, 13.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222208'::uuid, 8.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222209'::uuid, 6.00::numeric(5,2)),
    ('22222222-2222-4222-8222-222222222210'::uuid, 6.00::numeric(5,2))
)
INSERT INTO public.blueprints (jurisdiction_id, topic_id, weight_pct)
SELECT '11111111-1111-4111-8111-111111111104'::uuid, w.topic_id, w.weight_pct
FROM weights w
ON CONFLICT (jurisdiction_id, topic_id) DO NOTHING;
