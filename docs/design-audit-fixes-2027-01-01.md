# Bendline design-audit fix pass

- Date: 2027-01-01
- Branch: `design/audit-fixes` from `main` at `a23e0f5`
- HEAD at report time: `ce6955c`
- Scope: approved fixes 1–9 and 11–15. Item 10 is proposal-only. Integrity-batch items (CA/TX assertions, fail-closed preview, answer keys, offline-pack auth) were left untouched.
- Merge: not merged to `main`.

Screenshots for this pass live in `docs/design-audit-fixes-shots/`.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass (`tsc --noEmit`, exit 0) |
| `npm test` | 18 files, 109 tests passed |
| `npm run build` | pass, Next.js 15.5.29 |
| Playwright `npm run test:e2e` | 2 passed, 10 failed (details below) |
| Honest test | 320px, light, CA longest edition label, practice/diagnostic error |

Rendered after this pass on local `next dev` at `http://127.0.0.1:3000` (no `.env`; local preview used after expanding the dev toolbar):

- Landing, diagnostic CA/CO, practice, tools, accuracy, home, mock, onboarding, missing route
- 320 light honest test for landing, diagnostic, practice, tools
- Desktop light for landing, diagnostic, tools, home, mock, onboarding
- Tools desktop also captured in dark for control-border measurement

## First Load JS

Baseline is the 2027-01-01 audit build on `main`. This pass did not regress First Load JS.

Shared JS: **104 kB** (unchanged).

| Route | Audit baseline | This pass |
|---|---:|---:|
| `/` | 398 kB | **398 kB** |
| `/onboarding` | 350 kB | **349 kB** |
| `/diagnostic` | 362 kB | **362 kB** |
| `/practice` | 387 kB | **386 kB** |
| `/mock` | 386 kB | **386 kB** |
| `/tools` | 382 kB | **382 kB** |
| `/accuracy` | 374 kB | **374 kB** |
| `/_not-found` | 105 kB | **104 kB** |

The CO warning first shipped through a client import of the briefing catalog and raised `/diagnostic` to 363 kB and `/accuracy` to 375 kB. That was reversed by exporting `CO_EDITION_WARNING` and passing the accuracy string from the server page.

## Playwright

The configured suite starts production (`npm run start`). After Chromium was installed, the production run was **2 passed, 10 failed**.

Passed:

- Public `/accuracy` ledger
- Public-route axe WCAG AA in dark and light (this run; an earlier production attempt timed out on `networkidle`)

Failed, all before the study UI under test:

- Nine tests need **Preview HomeBento**. Production `DevPreviewPill` returns null unless `NODE_ENV === "development"` and Supabase is missing. That gate was left closed.
- On `next dev`, the pill is present, and **Preview HomeBento** stays hidden until **Expand dev preview toolbar** is clicked. The specs click the inner button directly.
- Draw / navigate / admin skip the preview click when the button is not visible, then fail because the signed-in surface never appears.

A local follow-up on `next dev`, after expanding the toolbar, entered preview and loaded `/`, `/practice`, `/mock`, `/tools`, `/progress`, and `/account`. Home axe WCAG AA reported 0 violations. `prefers-reduced-motion: reduce` and the in-app Motion toggle both collapsed `.btn-primary` `transitionDuration` to `1e-05s`. That follow-up is not a substitute for a green official suite.

`e2e/offline-billing-legal.spec.ts` expected an older affiliation sentence. The spec now matches `AFFILIATION_DISCLAIMER`. That was a test-string alignment, outside the design-fix clusters.

## Commits

Grouped as requested. Two auto-commit messages and one later test-string commit sit on the branch as well.

| Cluster | Commits |
|---|---|
| 320px chrome (fixes 1–2) | `d5796b7` |
| Hit areas (fix 3) | `39c848e` |
| Contrast + disabled CTA (fixes 4–5) | `da57e63` |
| Surfaces / radius / icons (fixes 6–9) | `a8ab626`, `831098e`, `23ae7be`, `254f7b0` |
| Type / motion (fixes 12–13) | `571cb77` |
| States / copy (fixes 11, 14, 15) | `d46f07e`, `21f2ca9`, `f1c630c` |
| Legal e2e string | `ce6955c` |

## Per-fix evidence

### 1. Unclip 320px app chrome

`app-shell.tsx` wraps the header at 320. Wordmark stays **Bendline**. Jurisdiction chip measured **121×48** with `TX IPC 2021` readable. Header height at 320 is **121px** (was a clipped ~26px chip row). Overflow at 320: **0**.

See `before-home-320-light.png` / `after-home-320-light.png` and the tools pair.

### 2. Keep diagnostic and practice Exit on canvas at 320

Session bar stacks. CA diagnostic 320: Exit right **304**, height **44**, overflow **0**. Before, Exit sat at right **366**. Practice 320: Exit right **304**, overflow **0**. Before, Exit right measured **342**.

See `before-diagnostic-320-light-ca.png` / `after-diagnostic-320-light-ca.png` and the practice pair.

### 3. Hit areas ≥44px

Measured after:

- Tools quantity inputs: **80×44**, search **48** tall
- Calculator / Calc Practice: **44** tall
- Accuracy search: **44** tall
- Diagnostic Back to overview and session controls: `min-h-[44px]`
- Miss tags keep 36px visual height with `.hit-target::before` 44px

### 4. Essential control-border contrast ≥3:1

`--border-control` applies to inputs, selects, quantity fields, and search. Decorative hairlines were left on `--border-subtle` / existing header hairlines.

Rendered tools inputs:

| Theme | Control border | Input fill | Page |
|---|---|---|---|
| Light | `rgb(132, 122, 110)` | `rgb(238, 232, 222)` | `rgb(247, 243, 236)` |
| Dark | `rgb(124, 112, 100)` | `rgb(36, 32, 28)` | `rgb(18, 16, 14)` |

Token contrast (WCAG relative luminance):

| Pair | Before | After |
|---|---:|---:|
| Dark `--border-strong` vs bg | 1.76 | — |
| Dark `--border-strong` vs card | 1.62 | — |
| Dark control vs bg / card / elevated | — | **3.94 / 3.63 / 3.36** |
| Light `--border` vs card / elevated | 1.87 / 1.57 | — |
| Light `--border-strong` vs bg / card | 2.43 / 2.63 | — |
| Light control vs bg / card / elevated | — | **3.80 / 4.11 / 3.45** |

Rendered input fill is elevated, so the working pairs are light **3.45** and dark **3.36**, both ≥3:1.

Hairlines stayed decorative: app-shell header `rgba(196, 186, 174, 0.8)` light and `rgba(42, 38, 34, 0.8)` dark. Accuracy search computed `rgb(132, 122, 110)` on light.

Answer-card boundaries from the original audit wording were left as hairlines. This pass followed the approval note: inputs, selects, quantity fields, search.

### 5. Designed disabled CTA

`opacity-50` is gone from `src/`. Disabled `.btn-primary` uses elevated fill, muted text, opacity **1**. Diagnostic 320 light, unanswered: fill `rgb(238, 232, 222)`, text `rgb(104, 94, 82)`, contrast **5.20**. The control reads as inactive. See `after-diagnostic-disabled-cta-light.png` and `after-practice-320-light.png`.

### 6. Single-frame landing DWV preview

Hero figure is one `rounded-md` hairline frame. Nested glow/shadow frame is gone. See `before-landing-desktop-light.png` / `after-landing-desktop-light.png`.

### 7. Remove glass, blur, and shadow

`backdrop-blur` and `shadow-` matches in `src/` are **0**. Headers, session bars, and the preview pill use opaque canvas/card plus a hairline. Side nav still uses `bg-card/80` without blur.

### 8. Radius 4–6px controls, 6px frames

Tailwind `lg` / `xl` / `2xl` / `3xl` / `card` / `pill` are **6px**. Computed `.btn-primary`, tools inputs, and `.bento-card` are **6px**. Brand-mark `rx` was left unchanged so icon geometry stays in sync. Tiny status dots stay `rounded-full`.

Layout height after the sweep, 1280 light:

| Surface | Before `scrollHeight` | After `scrollHeight` |
|---|---:|---:|
| Landing desktop | 2074 | **2065** (−9) |
| Tools desktop | 2789 | **2919** (+130) |
| Diagnostic desktop question | 800 viewport fill | **800** viewport fill |

The tools +130px change is reported here. Cause was not isolated to radius alone; the after capture also showed a loaded calculator with table provenance chrome.

See landing, diagnostic, and tools before/after pairs.

### 9. Cliché and decorative icons

`Wrench`, `Sparkles`, `ShieldCheck`, and `CheckCircle2` matches in `src/` are **0**. Tools nav uses Calculator. Reduce-motion control is labeled **Motion**. Onboarding selection uses the word **Selected**.

### 11. CO edition warning on diagnostic and accuracy

Diagnostic start/session and the accuracy CO card use `CO_EDITION_WARNING` verbatim:

> Colorado adopted the 2024 IPC/IFGC effective 2026-08-14, and PSI exams moved to the 2024 IPC from 2026-11-01, with 2021 books available on request until 2027-02-01. Bendline’s Colorado track still uses IPC 2021 because the verified table set in this product is IPC 2021. Confirm the edition printed on your PSI authorization before exam day.

See `after-diagnostic-desktop-light-co.png` and `after-accuracy-320-light-co.png`. Track edition remains IPC 2021.

### 12. Type tokens and tests

`.prose-measure` and Tailwind prose are **70ch** (inside 65–75ch). `.hero-display` line-height **1.08**. `h2`/`h3` line-height **1.28**. `design-system.test.ts` now locks 70ch and 150–250ms.

### 13. Reduced motion and durations

`MOTION_DURATION` values sit in 0.15–0.24s. `prefers-reduced-motion: reduce` collapses CSS animations and transitions. Width transitions on home/progress bars were removed; remaining width styles are static. Follow-up measurement on home: both the media query and the in-app toggle set transition duration to `1e-05s`.

### 14. Missing states

`not-found.tsx` renders **This page is not in Bendline**. `error.tsx` renders **This screen failed to load**. Global `loading.tsx` and drill/practice fallbacks use geometry-matched skeletons. Drill loading still includes a short status label beside the skeleton. Live `error.tsx` was not triggered in the browser. See `after-not-found-light.png`.

### 15. CTA copy

Landing: **Start free {state} diagnostic** (CA honest test: **Start free CA diagnostic**). Onboarding: **Choose license level**, **Set exam date**.

## Item 10 — competing cards (proposal only)

No layout refactor in this pass. Home still renders **10** `.bento-card` nodes. Current captures: `after-home-desktop-light.png`, `after-mock-desktop-light.png`, `after-tools-desktop-light.png`, `after-onboarding-desktop-light.png`.

**Home.** First viewport currently stacks a jurisdiction briefing card, a study-plan card with four nested task cards, and metric cards for readiness, weakest topic, and due reviews. Proposal: keep the briefing as the one frame; turn study-plan tasks into hairline rows on that frame; move readiness / weakest / due reviews onto the open canvas with hairlines; keep **Drill Weakest Topic** as the one filled CTA.

**Mock.** Briefing, verified-bank card, four metric tiles, closed-book note, and allocation grid repeat edition, 100 questions, and 70%. Proposal: one briefing frame; edition and rules as hairline rows; drop the repeated metric tiles; keep **Start Timed Mock** as the one filled CTA.

**Tools.** Table-provenance chip, **Import Verified Table**, calculator tabs, and Calculator / Calc Practice sit above **Calculate** as equal-weight actions. Inputs and output are two peer cards. Proposal: provenance as a caption under the heading; import as a secondary text control; keep **Calculate** as the one filled CTA; keep the input frame and put output on the canvas under a hairline.

**Onboarding.** Four bordered step chips plus one bordered card per state. Proposal: steps as a hairline progress row; states as one frame with hairline-divided rows; keep **Choose license level** as the one filled CTA.

## Larger than S/M

- 320px header wrap raised chrome height to **121px**. That is the cost of keeping Bendline and the edition chip readable.
- Session bars now stack at 320 so CA edition text and Exit stay on canvas.
- CO warning bundle work needed a follow-up so First Load JS did not grow.
- Radius landed as a token sweep. Class names such as `rounded-2xl` remain in source and compute to 6px.
- Tools desktop `scrollHeight` moved **2789 → 2919**.

## Remains unverified or out of this pass

- Official Playwright authenticated paths, including offline outbox replay, under the configured production server
- Live `error.tsx` trigger
- Loading skeletons at the moment of route transition
- 390×844 and 1440×900 in both themes
- 200% zoom
- Dark-theme honest test (honest test is specified as 320 / light)
- Integrity batch: CA credential naming, CA/TX exam-parameter claims, fail-closed preview restore, answer keys in client bundles, unauthenticated offline question-pack
- Accuracy 320 still wraps **MEDIAN REVIEW AGE** (audit T4; not on the approved list)
- Public Accuracy link still hidden below 420px (audit G6; not on the approved list)
- Half-step spacing inventory (audit S1; not on the approved list)
- README / landing exam-parameter claims held for the integrity batch

## Stop

Work is on `design/audit-fixes`. It is not merged to `main`.
