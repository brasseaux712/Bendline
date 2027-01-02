import fs from "node:fs";

const src = fs.readFileSync("src/lib/domain/seed-catalog.ts", "utf8");
const lines = src.split(/\r?\n/);
const metaHead = lines
  .slice(0, 193)
  .join("\n")
  .replace('import { SEED_EXTRA_QUESTIONS } from "./seed-questions-extra";\n\n', "")
  .replace("  ServableQuestion,\n", "");
const drawStart = lines.findIndex((l) =>
  l.startsWith("export const SEED_DRAWING_EXERCISES")
);
const drawing = lines.slice(drawStart).join("\n");
const out = `${metaHead}\n\n${drawing}\n`;
fs.writeFileSync("src/lib/domain/seed-meta.ts", out);
console.log("wrote seed-meta.ts", out.split("\n").length, "lines");
