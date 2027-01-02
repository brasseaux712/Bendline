// Generates PWA PNG icons from the canonical SVG mark.
// PNGs are build artifacts (gitignored); the SVG is the source of truth.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = join(root, "public", "icons");

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#12100E"/>
  <path d="M176 156v134c0 62 50 112 112 112h48" fill="none" stroke="#C48452" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error(
    "generate-icons: sharp is not installed; cannot generate PWA PNG icons.",
  );
  process.exit(1);
}

const markSvg = readFileSync(join(iconsDir, "bendline-icon.svg"));
for (const size of [192, 512]) {
  await sharp(markSvg, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(join(iconsDir, `bendline-icon-${size}.png`));
}
await sharp(Buffer.from(maskableSvg), { density: 300 })
  .resize(512, 512)
  .png()
  .toFile(join(iconsDir, "bendline-icon-maskable-512.png"));

console.log("generate-icons: wrote 192, 512, maskable-512 PNG icons.");
