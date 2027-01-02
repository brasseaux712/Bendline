#!/usr/bin/env node
// Generates the bundled calculator code-table seed + Supabase seed migration
// from the researched source JSON files (default: ../../bendline-code-tables,
// override with argv[2]). Single source of truth in the repo is
// src/lib/calc/code-tables.seed.json; the migration is generated from it so
// the two cannot drift. Re-run after editing source data:
//   node scripts/generate-code-tables-seed.mjs [source-dir]
//
// Normalizations applied here (documented, no values invented):
// - WA gas_pipe_sizing is dropped: UPC Ch. 12 is not adopted in Washington
//   (WAC 51-56-003) and gas is not on the WA PL01 exam.
// - Duplicate fixture_keys (WA tables key rows by fixture only, with one row
//   per occupancy) are uniquified with an occupancy suffix, and the occupancy
//   is appended to the label where the label does not already carry it.
// - WA WSFU supply_type: the source encoded every non-flushometer fixture as
//   "flush_tank" as a placeholder. Only true tank fixtures keep flush_tank;
//   fixtures with no flush distinction in Table 610.3 become null so they
//   count under either supply type instead of vanishing.
// - CA gas gains inlet_pressure_note/specific_gravity from its table heading
//   (less than 2 psi, SG 0.60); inlet_pressure_inwc stays null — the heading
//   is a range, not an in. w.c. value.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = resolve(
  process.argv[2] ?? join(repoRoot, "..", "..", "bendline-code-tables")
);

const VERIFIED_AT = "2027-01-01T00:00:00Z";

// Confidence + source basis per record, from the research sources MDs
// (ipc-2021-sources.md, upc-2024-ca-sources.md, upc-2015-wa-sources.md,
// read 2027-01-01). "Verified" = read on the official code text / official
// handout; "Likely" = third-party reproduction cross-checked against a
// second independent source.
const NOTES = {
  "IPC::2021::dfu_fixtures":
    "Confidence: Verified. IPC 2021 Table 709.1 read on ICC online code text 2027-01-01, cross-checked. Floor sink has no fixed DFU (Note h) -> dfu null. WC/urinal/bathroom-group min trap is per fixture outlet -> min_trap_in null.",
  "IPC::2021::drain_sizing":
    "Confidence: Verified. IPC 2021 Tables 710.1(1)+(2) read on ICC online code text 2027-01-01. Horizontal fixture branches/stacks are not slope-keyed (slope null; min slope is Table 704.1). Stack capacities split by branch_interval_basis (one / <=3 / >3 branch intervals). Building-drain branches size as building_drain by slope.",
  "IPC::2021::vent_sizing":
    "Confidence: Verified (two 1-1/4-in vent cells Likely, disputed by one secondary source). IPC 2021 Table 906.1 (stack vents/vent stacks) read on ICC online text 2027-01-01, cross-checked row-by-row. Section 906.1 minimums (>=1/2 drain diameter, >=1-1/4 in) enforced by calculator, not in table.",
  "IPC::2021::wsfu_supply":
    "Confidence: Verified fixtures + demand curve; pipe_sizing COULD NOT CONFIRM (not a code table). IPC 2021 Appendix E Tables E103.3(2)/(3) read on ICC online text 2027-01-01. Appendix E is non-mandatory unless adopted (Colorado adopts it). Pipe sizing in Appendix E is friction-loss charts + pressure accounting; no max-gpm/velocity table exists to transcribe, so pipe_sizing is empty and the calculator reports a partial result.",
  "IPC::2021::gas_pipe_sizing":
    "Confidence: Verified table; heating value Likely. IFGC 2021 Table 402.4(2) (Schedule 40 metallic, natural gas, inlet less than 2 psi, 0.5 in w.c. drop, SG 0.60) read on ICC online text 2027-01-01. IPC references IFGC for fuel gas. Heating value 1000 Btu/cf is an Appendix A example convention, user-editable. CO exam has no fuel-gas content area (field reference there); altitude adjustment above 2,000 ft not represented.",
  "UPC::2024::dfu_fixtures":
    "Confidence: Likely. 2025 CPC Table 702.1 (2024 UPC as adopted in CA, eff. 2026-01-01) read on third-party reproduction of adopted text 2027-01-01, cross-checked; official IAPMO viewer text not extractable. CA amendment encoded: mobilehome trap 6.0 DFU (model UPC 12.0). Indirect waste receptors have no fixed DFU -> dfu null.",
  "UPC::2024::drain_sizing":
    "Confidence: Likely. 2025 CPC Table 703.2 drainage rows, reproduction cross-checked 2027-01-01. One horizontal column serves branch + building drain. Only printed 1/4 in/ft slope encoded; note 5 factor x0.8 at 1/8 in/ft is not pre-derived. WC-count caps (note 4: 3-in max six WCs) and vertical length limits are not in this schema; calculator surfaces them as assumptions.",
  "UPC::2024::vent_sizing":
    "Confidence: Likely. 2025 CPC Table 703.2 vent rows + Section 904.1; UPC has no soil-stack dimension (soil_stack_size_in null). Section 904.1 minimums (>=1-1/4 in, >=1/2 drain diameter) enforced by calculator.",
  "UPC::2024::wsfu_supply":
    "Confidence: Likely fixtures; demand_curve/pipe_sizing COULD NOT CONFIRM (null). 2025 CPC Table 610.3 read on reproduction + cross-checks 2027-01-01; CA amendment encoded: mobilehome 6.0 WSFU (model 12.0). Flushometer WC/urinal have no per-fixture WSFU (Table 610.10 cumulative by valve count) -> wsfu null. UPC sizes via Table 610.4 (pressure x length x meter), not a demand curve; calculator totals WSFU only.",
  "UPC::2024::gas_pipe_sizing":
    "Confidence: Verified. 2025 CPC Table 1215.2(1) (Schedule 40 metallic, natural gas, inlet less than 2 psi, 0.5 in w.c. drop, SG 0.60) read on official city AHJ handouts 2027-01-01, cross-checked. Heating value 1100 Btu/cf is CA handout/CPC example conversion, not a code constant; user-editable.",
  "UPC::2015::dfu_fixtures":
    "Confidence: Likely. UPC 2015 Table 702.1 via Minnesota Rules republication + WA exam guide, full agreement on overlap, read 2027-01-01; no direct 2015 UPC page opened (paywalled). WA amendments (WAC 51-56, Verified read) contain no change to Table 702.1. Indirect waste receptors omitted (no fixed DFU).",
  "UPC::2015::drain_sizing":
    "Confidence: Likely (WA notes Verified). UPC 2015 Table 703.2 drainage rows from two agreeing reproductions 2027-01-01. 1/8 in/ft rows derived per note 5 (floor x0.8, >=4 in only). WA note 4 exception: 4x <=1.6 gpf WC on 3-in horizontal in single-family remodel with AHJ approval. WC-count caps and vertical length limits not in schema; surfaced as assumptions. Table 703.2 is not provided at the WA exam.",
  "UPC::2015::vent_sizing":
    "Confidence: Likely (note 6 Verified). UPC 2015 Section 904.1 via Table 703.2 vent columns; no soil-stack dimension (soil_stack_size_in null). Minimums >=1-1/4 in and >=1/2 drain diameter enforced by calculator. WA amendments: none to Section 904.",
  "UPC::2015::wsfu_supply":
    "Confidence: Likely fixtures; demand_curve/pipe_sizing COULD NOT CONFIRM (null). UPC 2015 Table 610.3 via WA exam guide + WA city worksheets citing 2015 UPC, read 2027-01-01. WA amendment to Section 610.4 is text-only. Flushometer WC/urinal omitted (Table 610.10 cumulative, no per-fixture value). UPC sizes via Table 610.4; calculator totals WSFU only. Normalization: non-flush fixtures encoded flush_tank in source were reset to supply_type null (Table 610.3 makes no flush distinction for them).",
};

function load(file) {
  return JSON.parse(readFileSync(join(sourceDir, file), "utf8"));
}

function uniquifyFixtures(fixtures) {
  const counts = new Map();
  for (const f of fixtures) counts.set(f.fixture_key, (counts.get(f.fixture_key) ?? 0) + 1);
  const labelCounts = new Map();
  for (const f of fixtures) labelCounts.set(f.label, (labelCounts.get(f.label) ?? 0) + 1);
  return fixtures.map((f) => {
    const out = { ...f };
    const occ = typeof f.occupancy === "string" ? f.occupancy : null;
    if (counts.get(f.fixture_key) > 1 && occ) {
      out.fixture_key = `${f.fixture_key}__${occ.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    }
    if (
      occ &&
      labelCounts.get(f.label) > 1 &&
      !f.label.toLowerCase().includes(occ.toLowerCase())
    ) {
      out.label = `${f.label} (${occ})`;
    }
    return out;
  });
}

function normalize(record) {
  const data = JSON.parse(JSON.stringify(record.data));
  if (Array.isArray(data.fixtures)) {
    data.fixtures = uniquifyFixtures(data.fixtures);
  }
  // WA WSFU placeholder supply_type cleanup.
  if (
    record.code_family === "UPC" &&
    record.edition === "2015" &&
    record.table_key === "wsfu_supply"
  ) {
    for (const f of data.fixtures) {
      const isTankFixture =
        f.fixture_key.startsWith("urinal_flush_tank") ||
        f.fixture_key.startsWith("water_closet_");
      if (f.supply_type === "flush_tank" && !isTankFixture) {
        f.supply_type = null;
      }
    }
  }
  // CA gas table heading facts.
  if (
    record.code_family === "UPC" &&
    record.edition === "2024" &&
    record.table_key === "gas_pipe_sizing"
  ) {
    data.inlet_pressure_note =
      "Less than 2 psi (table heading; not a single in. w.c. value)";
    data.specific_gravity = 0.6;
  }
  const key = `${record.code_family}::${record.edition}::${record.table_key}`;
  if (!NOTES[key]) throw new Error(`Missing provenance note for ${key}`);
  return {
    code_family: record.code_family,
    edition: record.edition,
    table_key: record.table_key,
    schema_version: 1,
    title: record.title,
    code_ref: record.code_ref,
    data,
    verified_at: VERIFIED_AT,
    notes: NOTES[key],
  };
}

const records = [
  ...load("ipc-2021.json"),
  ...load("upc-2024-ca.json"),
  ...load("upc-2015-wa.json").filter((r) => r.table_key !== "gas_pipe_sizing"),
].map(normalize);

if (records.length !== 14) {
  throw new Error(`Expected 14 seeded records, got ${records.length}`);
}
const seen = new Set();
for (const r of records) {
  const k = `${r.code_family}::${r.edition}::${r.table_key}`;
  if (seen.has(k)) throw new Error(`Duplicate record ${k}`);
  seen.add(k);
  for (const listKey of ["fixtures", "entries"]) {
    const list = r.data[listKey];
    if (Array.isArray(list) && listKey === "fixtures") {
      const keys = list.map((f) => f.fixture_key);
      if (new Set(keys).size !== keys.length) {
        throw new Error(`Duplicate fixture_key in ${k}`);
      }
    }
  }
}

const seedPath = join(repoRoot, "src/lib/calc/code-tables.seed.json");
writeFileSync(seedPath, JSON.stringify(records, null, 2) + "\n");

function sqlString(s) {
  return `'${String(s).replaceAll("'", "''")}'`;
}

const values = records
  .map((r) => {
    const json = JSON.stringify(r.data);
    if (json.includes("$bendline$")) throw new Error("JSON contains dollar-quote tag");
    return `  (${sqlString(r.code_family)}, ${sqlString(r.edition)}, ${sqlString(r.table_key)}, ${r.schema_version}, ${sqlString(r.title)}, ${sqlString(r.code_ref)}, $bendline$${json}$bendline$::jsonb, ${sqlString(r.verified_at)}::timestamptz, ${sqlString(r.notes)})`;
  })
  .join(",\n");

const migration = `-- Seed verified calculator code tables (14 records).
-- GENERATED by scripts/generate-code-tables-seed.mjs from
-- src/lib/calc/code-tables.seed.json — do not edit by hand; edit the seed
-- (via the generator) and regenerate so bundled seed and DB cannot drift.
--
-- Coverage: IPC 2021 (TX/CO), UPC 2024 as adopted in CA (2025 CPC),
-- UPC 2015 + WA amendments (WA PL01). WA gas is deliberately absent:
-- UPC Chapter 12 is not adopted in Washington (WAC 51-56-003) and gas is
-- not on the WA PL01 exam. WSFU demand_curve/pipe_sizing are null/empty
-- where the code has no such table (UPC Table 610.4 method; IPC Appendix E
-- friction charts) — see per-record notes for confidence (Verified/Likely)
-- and source basis, read 2027-01-01.

INSERT INTO public.code_tables (
  code_family, edition, table_key, schema_version, title, code_ref, data, verified_at, notes
)
VALUES
${values}
ON CONFLICT (code_family, edition, table_key) DO UPDATE SET
  schema_version = EXCLUDED.schema_version,
  title = EXCLUDED.title,
  code_ref = EXCLUDED.code_ref,
  data = EXCLUDED.data,
  verified_at = EXCLUDED.verified_at,
  notes = EXCLUDED.notes,
  updated_at = now();
`;

const migrationPath = join(
  repoRoot,
  "supabase/migrations/20261120000015_code_tables_seed.sql"
);
writeFileSync(migrationPath, migration);
console.log(`Wrote ${records.length} records to ${seedPath}`);
console.log(`Wrote migration to ${migrationPath}`);
