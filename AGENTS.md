# Bendline — Agent Rules

Read this before editing. It is the standing constitution for any AI
agent (Grok Build, Cursor, Muse, others) working in this repo.
`contextfile.md` remains the product brief; where the two conflict on
design or integrity, this file wins. Task prompts add scope; they do
not override these rules.

## What this is

Bendline: offline-capable PWA for journeyman plumber licensing exam
prep. Tracks: TX (IPC), CA (2025 CPC / 2024 UPC, CSLB C-36), CO (IPC),
WA PL01 (UPC 2015 + WA amendments). Stack: Next.js 15 App Router,
React 19, TypeScript strict, Tailwind, Supabase (Postgres/Auth/RLS),
Dexie + Serwist offline, Stripe, Zod, Vitest, Playwright.

Architecture: domain logic in `src/lib/`, components in
`src/components/`, routes in `src/app/`. Do not create parallel trees
(`src/domain/`, `src/ui/`) or rebuild working subsystems to match a
prompt's imagined layout. Extend what exists.

## Integrity rules (non-negotiable)

- **Verify-or-remove.** Every public claim, number, exam rule, and
  status label traces to implemented code or a verified source, or it
  comes out and gets flagged. Confidence labels stay honest:
  Verified = read directly on the source/vendor page; Likely =
  sourced/cross-checked, not read on official text; Hypothesis /
  COULD NOT CONFIRM = unproven. Never soften or rewrite away a hedge.
- **Never fabricate** pass rates, testimonials, user counts, reviewer
  names, license numbers, review dates, code-table constants, or exam
  parameters. Unverified code rules carry `needs_sme_verification`.
- **Code data is data.** Code tables, drawing rules, and code-derived
  constants live in seeded records with provenance, never hardcoded
  in calculator logic, never invented from memory. Missing data fails
  loudly with an explanation, not a guessed value.
- **Review gate is real.** Only questions with status published AND an
  approved review for the current version are servable — and
  "approved" means a human licensed reviewer actually approved it.
  Never stamp unreviewed content approved/published to fill a pool.
- **Original content only.** Never reproduce code-book text,
  exam-vendor questions, or competitor content.
- **Numbers are deterministic.** Calculators and grading are
  unit-tested functions. An LLM never computes; it only explains
  returned results, grounded in supplied material, admitting
  insufficiency when grounding is absent. AI answers end with:
  "Verify against your adopted code. Not legal advice."
- **Edition truth.** Adopted edition ≠ exam edition; track both.
  Known flags (2027-01-01): CA exams 2025 CPC (2024 UPC), credential
  is CSLB C-36 contractor — question count/pass COULD NOT CONFIRM, do
  not assert them as fact. CO exam moved to IPC 2024; IPC 2021 on
  request only until 2027-02-01 — never present CO 2021 without that
  warning. TX exam edition unverified — no unqualified assertions.
  WA PL01: UPC 2015 + WA amendments, Table 703.2 memorized, Ch. 12
  not adopted (no WA gas table). Update this section when facts
  change, with source and date.

## Security / money boundaries

- RLS on every table; service-role key server-only; Zod at every API
  boundary; rate-limit AI endpoints.
- **Fail closed.** Local-preview fallbacks (shared preview user,
  in-memory stores, seed-data substitution) must be gated on explicit
  local/dev env, never on absence of a session or missing config.
  In production, missing config errors loudly. No unauthenticated
  admin, mock, AI, offline-pack, or billing access; answer keys never
  ship to unauthenticated clients or in client bundles.
- Billing identity is the signed-in user. Account deletion cancels
  Stripe subscriptions. Webhooks signature-verified and idempotent.

## Design constitution

Bar: every decision looks inevitable — nothing to add, nothing to
take away — and holds up in the states nobody screenshots. The 40th
screen obeys the same rules as the first.

- **Hierarchy:** one primary filled CTA per viewport, one focal
  point, real type-scale contrast. Never bold everything. No
  competing cards, no badge soup.
- **Typography:** Source Sans 3 / Source Serif 4 / IBM Plex Mono via
  existing font variables. Line-height tuned per step (display
  1.06–1.12, headings 1.2–1.3, body 1.5–1.6). Prose measure
  65–75ch. Tabular numerals on every aligned number (pipe sizes,
  slopes, durations, counts, dates, edition tags). Min 12px, body
  16px.
- **Spacing:** 4/8px rhythm, no arbitrary off-grid padding.
  Proximity rule: space between groups strictly greater than space
  within groups.
- **Color/effects:** token colors only (space-separated RGB in
  `globals.css`), zero hardcoded hex in components. Neutral stepped
  surfaces, hairline 1px borders instead of shadows. Zero
  glassmorphism, neon gradients, glows, pill bloat. Semantic
  rationing: copper-amber = primary action + active drain/selection
  only; steel-teal = vent/pass/verified only; crimson = fault/error
  only, always paired with non-color cues (dashed stroke, FLT/Error
  text). Dark obsidian default, light vellum at parity. WCAG 2.2 AA:
  ≥4.5:1 text, ≥3:1 graphics/UI, both themes.
- **Geometry/icons:** controls 34–38px, radius 4–6px, frames 6px
  radius, 16–20px gutter, calm from outer whitespace. Max one
  bordered container per visual zone; divide with hairlines, never
  nested double borders. Icons monoline, ≤16px in UI chrome, no
  trade/SaaS clichés (wrenches, plungers, shields, lightbulbs,
  rockets, sparkles, trophies, checkmarks in circles), no decorative
  icons beside headings/bullets/metrics. Icon buttons need
  aria-labels. Touch targets ≥44px (48px preferred).
- **Motion:** 150–250ms decelerating, transform/opacity only, every
  animation answers "where did that come from / where did it go."
  `prefers-reduced-motion` collapses to instant swaps; respect the
  in-app reduce-motion toggle.
- **Copy as design:** buttons name exact action + scope ("Start free
  CA diagnostic", never "Continue"/"Learn more"). Errors say what
  happened + how to fix it. Numbers carry units; editions/dates
  shown where they matter. Plain practitioner language; no hype, no
  corporate jargon, no AI stock phrases, no fear marketing.
- **Every state designed:** empty, loading (geometry-matched
  skeleton), error, offline, disabled, focus-visible, longest
  realistic text, 320px width, dark + light, reduced motion, 200%
  zoom. CLS = 0 on font load, state switch, toggles.
- **Brand mark:** single copper bend. App icon/favicon/PWA keep the
  obsidian tile (full-bleed maskable variant exists); in-app mark is
  token-colored. One geometry everywhere — component, icon.svg,
  apple-icon.svg, public/icons/ stay in sync.
- **Performance is design:** watch First Load JS per route in build
  output. Seed banks and answer keys are server-only. Lazy-load
  heavy route components. No new dependency without naming what it
  replaces or why existing stack can't do it.

## Working style

- Restate the task, list files you will touch, small reviewable
  changes. Ask when a decision is genuinely ambiguous or changes
  claims, pricing, schema, or scope. Do not silently widen scope.
- Audit/report before large edits when the prompt asks for it; stop
  at approval gates the prompt sets.
- Verification before "done": `npm run typecheck`, `npm test`,
  `npm run build` pass; report exact counts. Rendered checks for UI
  work (screenshot the honest test: 320px, light, longest text,
  error state) — a 200 status or file existence is not verification.
  List what you actually clicked/ran, not what should work.
- Report: files changed, what was checked, what remains unverified
  or blocked, and whether work is local, branched, pushed, or
  deployed. Never call work live/done on your own checks alone when
  the user reports it broken.
- No outreach, emails, or messages in the user's name without
  explicit approval of the exact text. No contacting prospects,
  reviewers, or vendors on your own initiative.
- Keep known debt tracked in code or docs (TODO with context), not
  only in chat. Update README when behavior, env vars, or counts
  change; README claims obey verify-or-remove too.
