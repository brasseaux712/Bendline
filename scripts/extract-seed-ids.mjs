import fs from "node:fs";

const catalog = fs.readFileSync("src/lib/domain/seed-catalog.ts", "utf8");
const extra = fs.readFileSync("src/lib/domain/seed-questions-extra.ts", "utf8");
const ids = [...`${catalog}\n${extra}`.matchAll(/"?id"?\s*:\s*"([^"]+)"/g)].map(
  (m) => m[1]
);
const unique = [...new Set(ids)].filter((id) => id.startsWith("70000000-"));
const body = `/** Public ledger membership IDs only. No stems, options, or answer keys. */
export const SEED_LEDGER_QUESTION_IDS: readonly string[] = ${JSON.stringify(
  unique,
  null,
  2
)};

export const SEED_LEDGER_QUESTION_ID_SET: ReadonlySet<string> = new Set(
  SEED_LEDGER_QUESTION_IDS
);
`;
fs.writeFileSync("src/lib/domain/seed-question-ids.ts", body);
console.log("ids", unique.length);
