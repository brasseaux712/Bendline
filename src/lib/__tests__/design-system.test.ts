import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DRAWER,
  MOTION_DURATION,
  MOTION_SPRING,
  MOTION_VARIANTS,
  SETTLE,
  STEP_STAGGER,
} from "../motion";

const REQUIRED_TOKENS = [
  "--bg",
  "--card",
  "--ink",
  "--muted",
  "--border",
  "--primary",
  "--accent",
  "--success",
  "--error",
  "--pending",
] as const;

const SEMANTIC_TOKENS = [
  "--bg-canvas",
  "--bg-interactive",
  "--bg-overlay",
  "--border-subtle",
  "--border-strong",
  "--text-primary",
  "--text-secondary",
  "--text-muted",
  "--copper",
  "--on-copper",
  "--vent",
  "--focus-ring",
  "--verified",
  "--status-error",
] as const;

describe("Bendline design system and motion tokens", () => {
  it("keeps all interactive motion durations at or below 300ms", () => {
    for (const value of Object.values(MOTION_DURATION)) {
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThanOrEqual(0.3);
    }
  });

  it("keeps all spring presets bounded and critically/over-damped enough without overshoot bounce", () => {
    for (const spring of Object.values(MOTION_SPRING)) {
      expect(spring.type).toBe("spring");
      expect(spring.stiffness).toBeGreaterThanOrEqual(200);
      expect(spring.stiffness).toBeLessThanOrEqual(500);
      expect(spring.damping).toBeGreaterThanOrEqual(25);
    }
  });

  it("restricts motion variants to transform and opacity properties only", () => {
    const allowedKeys = new Set(["opacity", "x", "y", "scale", "transition"]);
    const variantGroups = [
      MOTION_VARIANTS.staggerContainer,
      MOTION_VARIANTS.bentoCard,
      MOTION_VARIANTS.stepSlide,
      MOTION_VARIANTS.overlayFade,
    ];

    for (const group of variantGroups) {
      for (const state of Object.values(group)) {
        if (typeof state === "object" && state !== null) {
          for (const key of Object.keys(state)) {
            expect(allowedKeys.has(key)).toBe(true);
          }
        }
      }
    }
  });

  it("defines space-separated RGB tokens in globals.css for both dark default and light themes", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );

    const lightSplit = css.split('html[data-theme="light"]');
    expect(lightSplit.length).toBeGreaterThanOrEqual(2);

    const darkBlock = lightSplit[0];
    const lightBlock = lightSplit[1];

    for (const token of REQUIRED_TOKENS) {
      const darkMatch = darkBlock.match(
        new RegExp(`${token}:\\s*(\\d+\\s+\\d+\\s+\\d+)\\s*;`)
      );
      const lightMatch = lightBlock.match(
        new RegExp(`${token}:\\s*(\\d+\\s+\\d+\\s+\\d+)\\s*;`)
      );
      expect(darkMatch, `Missing dark space-separated RGB token ${token}`).not.toBeNull();
      expect(lightMatch, `Missing light space-separated RGB token ${token}`).not.toBeNull();
    }
  });

  it("wires dark default html attributes, Source Sans/Serif, and MotionConfig at root", () => {
    const layoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/layout.tsx"),
      "utf8"
    );
    expect(layoutSrc).toContain('data-theme="dark"');
    expect(layoutSrc).toContain("dark");
    expect(layoutSrc).toContain("Source_Sans_3");
    expect(layoutSrc).toContain("Source_Serif_4");
    expect(layoutSrc).toContain("MotionConfig");
    expect(layoutSrc).toContain('reducedMotion="user"');
    expect(layoutSrc).toContain("preload: true");
    expect(layoutSrc).toContain("adjustFontFallback: true");
    expect(layoutSrc).not.toContain("Geist");
    const nextConfig = fs.readFileSync(
      path.resolve(process.cwd(), "next.config.mjs"),
      "utf8"
    );
    expect(nextConfig).toContain("BendlineWindowsFontManifest");
  });

  it("keeps caption at 12px and ships a shared Bendline mark", () => {
    const tailwind = fs.readFileSync(
      path.resolve(process.cwd(), "tailwind.config.ts"),
      "utf8"
    );
    expect(tailwind).toContain('caption: ["0.75rem"');
    expect(tailwind).toContain("var(--font-sans)");
    expect(tailwind).toContain("'\"Source Sans 3\"'");
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );
    expect(css).toContain('font-family: var(--font-sans), "Source Sans 3"');
    const mark = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/brand/bendline-mark.tsx"),
      "utf8"
    );
    expect(mark).toContain("BendlineMark");
    const canvas = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/draw/iso-canvas.tsx"),
      "utf8"
    );
    expect(canvas).not.toMatch(/fontSize=\{10\}/);
  });

  it("defines field-gauge semantic surface, type, and status tokens", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );
    const lightSplit = css.split('html[data-theme="light"]');
    const darkBlock = lightSplit[0];
    const lightBlock = lightSplit[1];

    for (const token of SEMANTIC_TOKENS) {
      expect(darkBlock, `Missing dark semantic token ${token}`).toContain(
        `${token}:`
      );
      expect(lightBlock, `Missing light semantic token ${token}`).toContain(
        `${token}:`
      );
    }

    expect(css).toContain(".prose-measure");
    expect(css).toContain("max-width: 64ch");
    expect(css).toContain(".pill");
    expect(css).toContain("line-height: 1");
    expect(css).toContain("white-space: nowrap");
    expect(css).toContain(".kpi-figure");
    expect(css).toContain(".font-code");
    expect(css).toContain("font-variant-numeric: tabular-nums");
    expect(css).toContain("outline: 2px solid rgb(var(--focus-ring))");
    expect(css).not.toContain("rotateY");
  });

  it("keeps Precision Recall Deck free of rotateY flips and scopes layoutIds", () => {
    const deck = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/recall/recall-deck.tsx"),
      "utf8"
    );
    expect(deck).not.toContain("rotateY");
    expect(deck).toContain("Reveal answer");
    expect(deck).toContain("tabular-nums");

    const sources = [
      "src/components/landing/blueprint-landing.tsx",
      "src/components/accuracy/accuracy-ledger-page.tsx",
      "src/components/accuracy/accuracy-inspector-drawer.tsx",
      "src/components/practice/practice-workspace.tsx",
      "src/components/questions/explanation-drawer.tsx",
      "src/components/draw/drawing-lab-workspace.tsx",
      "src/components/tools/tools-workspace.tsx",
      "src/components/library/library-workspace.tsx",
    ].map((file) =>
      fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    );
    const joined = sources.join("\n");
    for (const layoutId of [
      "exam-jurisdiction-pill",
      "accuracy-edition-pill",
      "accuracy-status-pill",
      "workspace-mode-tab",
      "inspector-tab",
    ]) {
      expect(joined).toContain(`layoutId="${layoutId}"`);
    }
  });

  it("exports Vernier settle, drawer, and worked-math stagger presets", () => {
    expect(SETTLE.duration).toBeGreaterThanOrEqual(0.18);
    expect(SETTLE.duration).toBeLessThanOrEqual(0.24);
    expect(SETTLE.ease).toEqual([0.22, 1, 0.36, 1]);
    expect(DRAWER.duration).toBe(0.24);
    expect(STEP_STAGGER.staggerChildren).toBeGreaterThanOrEqual(0.035);
    expect(STEP_STAGGER.staggerChildren).toBeLessThanOrEqual(0.05);

    const allowedKeys = new Set(["opacity", "x", "y", "scale", "transition"]);
    for (const group of [
      MOTION_VARIANTS.settleIn,
      MOTION_VARIANTS.drawerMotion,
      MOTION_VARIANTS.stepRow,
    ]) {
      for (const state of Object.values(group)) {
        if (typeof state === "object" && state !== null) {
          for (const key of Object.keys(state)) {
            expect(allowedKeys.has(key)).toBe(true);
          }
        }
      }
    }
  });

  it("exposes border-subtle, copper, and pill utilities in Tailwind theme", () => {
    const tailwind = fs.readFileSync(
      path.resolve(process.cwd(), "tailwind.config.ts"),
      "utf8"
    );
    expect(tailwind).toContain("subtle:");
    expect(tailwind).toContain("strong:");
    expect(tailwind).toContain("on-copper");
    expect(tailwind).toContain("vent:");
    expect(tailwind).toContain("pending:");
    expect(tailwind).toContain('prose: "64ch"');
    expect(tailwind).toContain('mono: ["0.75rem"');
    for (const className of [
      "prose-measure",
      "pill",
      "badge",
      "kpi-figure",
      "font-code",
      "edition-tag",
      "hairline",
      "divide-hairline",
      "surface-interactive",
      "surface-overlay",
      "band-open",
    ]) {
      expect(tailwind).toContain(`"${className}"`);
    }
  });

  it("keeps landing review copy aligned with the public accuracy ledger", () => {
    const landing = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/landing/blueprint-landing.tsx"),
      "utf8"
    );
    expect(landing).toContain("8-point review rubric");
    expect(landing).toContain("Accuracy Ledger");
    expect(landing).toContain("max-w-[58ch]");
    expect(landing).toContain("max-w-[65ch]");
    expect(landing).not.toContain(
      "Questions publish only after an 8-point review by a licensed plumber."
    );

    const signin = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/modals/global-modal-provider.tsx"),
      "utf8"
    );
    expect(signin).toContain("max-w-[420px]");
    expect(signin).not.toContain("Done");

    const terms = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/modals/terms-content.tsx"),
      "utf8"
    );
    expect(terms).toContain("LegalDocument");
  });
});
