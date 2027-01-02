import fs from "node:fs";

const src = fs.readFileSync("src/lib/domain/seed-catalog.ts", "utf8");
const start = src.indexOf("const SEED_DRILL_QUESTIONS_BASE");
const end = src.indexOf("export const SEED_DRAWING_EXERCISES");
if (start < 0 || end < 0) {
  throw new Error("Could not locate question block in seed-catalog.ts");
}
const questions = src.slice(start, end).trimEnd();
const next = `import "server-only";

import type { ServableQuestion } from "./types";
import { SEED_EXTRA_QUESTIONS } from "./seed-questions-extra";

export {
  SEED_BLUEPRINTS,
  SEED_DRAWING_EXERCISES,
  SEED_JURISDICTIONS,
  SEED_TOPICS,
} from "./seed-meta";

${questions}
`;
fs.writeFileSync("src/lib/domain/seed-catalog.ts", next);
console.log("rewrote seed-catalog.ts", next.split("\n").length, "lines");
