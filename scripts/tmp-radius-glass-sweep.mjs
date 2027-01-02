import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src");

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx|ts|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

function sweep(source) {
  let next = source;
  next = next.replace(/\s*backdrop-blur(?:-\w+)?/g, "");
  next = next.replace(/\s*shadow-\[[^\]]+\]/g, "");
  next = next.replace(/\s*shadow-(?:sm|md|lg|xl|2xl|inner|none)\b/g, "");
  next = next.replace(/\bbg-glass\/\d+/g, "bg-canvas");
  next = next.replace(/\bbg-glass\b/g, "bg-canvas");
  next = next.replace(/(?<!h-1\.5 w-1\.5 )(?<!h-2 w-2 )rounded-full/g, "rounded-md");
  return next;
}

let changed = 0;
for (const file of walk(root)) {
  const before = fs.readFileSync(file, "utf8");
  const after = sweep(before);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed += 1;
  }
}

const cssPath = path.resolve("src/app/globals.css");
let css = fs.readFileSync(cssPath, "utf8");
css = css.replace(
  `.glass-surface {
    @apply rounded-2xl border border-ink/[0.08] bg-glass/90 backdrop-blur-xl;
    box-shadow: inset 0 1px 0 0 rgb(255 255 255 / 0.04), 0 18px 50px rgb(0 0 0 / 0.28);
  }`,
  `.glass-surface {
    @apply rounded-md border border-line-subtle bg-card;
  }`
);
css = css.replace(
  `.bento-card {
    @apply rounded-card border border-ink/[0.08] bg-card p-4 sm:p-5;
    box-shadow: inset 0 1px 0 0 rgb(255 255 255 / 0.03);
  }`,
  `.bento-card {
    @apply rounded-card border border-line-subtle bg-card p-4 sm:p-5;
  }`
);
fs.writeFileSync(cssPath, css);

console.log(`Updated ${changed} files`);
