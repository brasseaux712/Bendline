import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Keep field-gauge foundation classes in the production CSS before page
  // refactors start consuming every utility.
  safelist: [
    "prose-measure",
    "pill",
    "badge",
    "kpi-figure",
    "tabular-nums",
    "worked-math",
    "font-code",
    "code-id",
    "edition-tag",
    "hairline",
    "divide-hairline",
    "surface-interactive",
    "surface-overlay",
    "band-open",
    "font-reading",
  ],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        primary: "rgb(var(--primary) / <alpha-value>)",
        success: "rgb(var(--success) / <alpha-value>)",
        error: "rgb(var(--error) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          primary: "rgb(var(--ink) / <alpha-value>)",
          secondary: "rgb(var(--muted) / <alpha-value>)",
          muted: "rgb(var(--muted) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          amber: "rgb(var(--primary) / <alpha-value>)",
          cyan: "rgb(var(--accent) / <alpha-value>)",
          emerald: "rgb(var(--success) / <alpha-value>)",
          crimson: "rgb(var(--error) / <alpha-value>)",
        },
        canvas: "rgb(var(--bg-canvas) / <alpha-value>)",
        surface: "rgb(var(--bg-surface) / <alpha-value>)",
        elevated: "rgb(var(--bg-elevated) / <alpha-value>)",
        interactive: "rgb(var(--bg-interactive) / <alpha-value>)",
        overlay: "rgb(var(--bg-overlay) / <alpha-value>)",
        glass: "rgb(var(--bg-glass) / <alpha-value>)",
        copper: "rgb(var(--copper) / <alpha-value>)",
        "on-copper": "rgb(var(--on-copper) / <alpha-value>)",
        vent: "rgb(var(--vent) / <alpha-value>)",
        pending: "rgb(var(--pending) / <alpha-value>)",
        verified: "rgb(var(--verified) / <alpha-value>)",
        fg: {
          DEFAULT: "rgb(var(--text-primary) / <alpha-value>)",
          primary: "rgb(var(--text-primary) / <alpha-value>)",
          secondary: "rgb(var(--text-secondary) / <alpha-value>)",
          muted: "rgb(var(--text-muted) / <alpha-value>)",
        },
        line: {
          subtle: "rgb(var(--border-subtle) / <alpha-value>)",
          strong: "rgb(var(--border-strong) / <alpha-value>)",
          control: "rgb(var(--border-control) / <alpha-value>)",
        },
      },
      borderColor: {
        subtle: "rgb(var(--border-subtle) / <alpha-value>)",
        strong: "rgb(var(--border-strong) / <alpha-value>)",
        hairline: "rgb(var(--hairline) / <alpha-value>)",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          '"Source Sans 3"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
        serif: [
          "var(--font-serif)",
          '"Source Serif 4"',
          "Georgia",
          "serif",
        ],
        mono: [
          "var(--font-mono)",
          '"IBM Plex Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        hero: [
          "clamp(2rem, 4.2vw, 3.15rem)",
          { lineHeight: "1.12", letterSpacing: "-0.022em", fontWeight: "600" },
        ],
        h1: [
          "clamp(1.5rem, 2.6vw, 1.875rem)",
          { lineHeight: "1.22", letterSpacing: "-0.018em", fontWeight: "600" },
        ],
        h2: [
          "1.25rem",
          { lineHeight: "1.28", letterSpacing: "-0.012em", fontWeight: "600" },
        ],
        h3: ["1.0625rem", { lineHeight: "1.28", fontWeight: "600" }],
        body: ["1rem", { lineHeight: "1.55", fontWeight: "400" }],
        caption: ["0.75rem", { lineHeight: "1.4", fontWeight: "500" }],
        mono: ["0.75rem", { lineHeight: "1.35", letterSpacing: "0.01em" }],
      },
      lineHeight: {
        prose: "1.6",
      },
      maxWidth: {
        prose: "70ch",
      },
      borderRadius: {
        lg: "6px",
        xl: "6px",
        "2xl": "6px",
        "3xl": "6px",
        card: "6px",
        pill: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
