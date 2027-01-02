# Bendline `/lib/calc` Test Fixtures

This directory contains deterministic JSON test suites (`>= 20` cases per calculator) and `synthetic-test-tables.json`.

## Important Data Integrity Rule
- `synthetic-test-tables.json` holds **synthetic, non-code-book test fixtures** used solely to verify mathematical interpolation, boundary enforcement, typed errors, and practice question generation.
- Production IPC/UPC code tables are seeded from verified sources with per-record confidence notes (Verified = read on official code text/handout; Likely = cross-checked reproduction) in `src/lib/calc/code-tables.seed.json`, mirrored into Supabase (`public.code_tables`, migration `20261120000015`) and Dexie offline storage, keyed by `(code_family, edition)`. Regenerate seed + migration together with `node scripts/generate-code-tables-seed.mjs`. Values are never hardcoded in calculator logic, and gaps in the source tables (null DFU/WSFU, missing demand curves) stay null — calculators refuse or report partial results instead of inventing numbers.
- Tests in `src/lib/calc/__tests__/calc.test.ts` assert `>= 20` cases per calculator and throw `EmptyFixturesError` loudly if any fixture array is empty or incomplete.
