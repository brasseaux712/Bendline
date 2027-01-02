# Bendline design-system audit

- Date: 2027-01-01
- Tree: `main` / `origin/main` at `244b502` (`Add agent rules and simplified copper bend logo`)
- Standard: `AGENTS.md`. `.cursor/rules/bendline.mdc` points at that file. `contextfile.md` is not the bar where the two conflict.
- Mode: read-only. No source edits, commits, or branches. This report is uncommitted.
- Checkout: working tree was clean; `git fetch origin`, `git checkout main`, and `git pull` left `HEAD` = `origin/main` = `244b502`.

## Audit rules used for collisions

1. Controls may stay 36px visually. This audit measured **hit area**, not painted height. A control fails touch if its rendered hit box is under 44×44 CSS px.
2. WCAG 2.2 non-text contrast (3:1) was applied only to **essential UI boundaries**: input borders, focus indicators, and state-bearing graphics. Decorative hairline dividers were not flagged for 3:1.
3. Fail-closed preview and answer-keys-in-client-bundle findings are reported with severity below. They are **excluded** from the top-15 design fix list. They belong to the separate integrity batch.

## Method

- Token and class inventory of `src/`
- `npm run typecheck`, `npm test`, `npm run build` on this tree
- Production First Load JS from that build, then chunk inspection for seed-bank strings
- Local `next dev` at `http://localhost:3000` (no `.env`; local preview used)
- Rendered checks of landing, diagnostic, practice, mock, tools, accuracy, onboarding, authenticated home, offline, and a missing route

### Verification counts

| Check | Result |
|---|---|
| `npm run typecheck` | pass (`tsc --noEmit`, exit 0) |
| `npm test` | 18 files, 109 tests passed |
| `npm run build` | pass, Next.js 15.5.29 |
| Playwright e2e | not run |

### What was actually rendered

| Surface | Viewports / themes observed |
|---|---|
| Landing `/` | 1280×720 dark and light; 320 light; 390 light; 1440×900 light |
| Diagnostic | CA 1440 light; CA 320 light question; CO 320 light question; WA 320 light question; CA selector measured at 320 and 1280 |
| Practice | 1280 light; 320 light question; 320 light error (honest test) |
| Mock | 1280 light; 320 light |
| Tools | 1280 light; 320 light |
| Accuracy | 1280; 320 light |
| Onboarding | 1280 light; 320 light WA |
| Home (preview) | 1280 light; 320 light; 200% zoom equivalent |
| Offline | rendered; screenshot captured in dark |
| Missing route | default Next.js 404 |

Not every required route was captured at 390×844 and 1440×900 in both themes. Those combinations remain unverified. Empty missed-review UI was not reached: the local preview already had missed items (`1 / 3`).

Honest test performed: **320px, light, longest CA edition label, practice error state**.

## First Load JS

Shared JS: **104 kB**.

| Route | Size | First Load JS |
|---|---:|---:|
| `/` | 15.5 kB | **398 kB** |
| `/_not-found` | 1 kB | 105 kB |
| `/account` | 1.74 kB | 370 kB |
| `/accuracy` | 9.07 kB | 374 kB |
| `/admin/review` | 11.5 kB | 380 kB |
| `/auth` | 2.74 kB | 299 kB |
| `/diagnostic` | 7.88 kB | 362 kB |
| `/draw` | 12.7 kB | 388 kB |
| `/library` | 9.87 kB | 378 kB |
| `/mock` | 13.5 kB | 386 kB |
| `/navigate` | 9.84 kB | 378 kB |
| `/offline` | 1.42 kB | 109 kB |
| `/onboarding` | 1.28 kB | **350 kB** |
| `/practice` | 7.67 kB | 387 kB |
| `/privacy` | 3.12 kB | 368 kB |
| `/progress` | 7.13 kB | 376 kB |
| `/terms` | 3.25 kB | 369 kB |
| `/tools` | 9.5 kB | 382 kB |

The 350–398 kB claim is **confirmed** on this tree.

Diagnosis is also confirmed: the root client `AppStateProvider` imports `SEED_DRILL_QUESTIONS`, other seed records, and `SEED_OUTLINE_NODES`. `src/lib/domain/seed-catalog.ts` is not `server-only`. Client components `active-question-canvas.tsx` and `post-submit-explanation.tsx` also import the drill bank. A production client chunk contained `correct_index`, `California Journeyman Plumber`, and `Table 703.2`. `code-tables.seed.json` is used by `/api/calc/tables` and tests, not by those client UI imports.

Bundle split is a separate approved task. It is not on the design fix list.

## Inventory (this tree)

| Token / pattern | Count |
|---|---:|
| `rounded-xl` | 221 |
| `rounded-2xl` | 23 |
| `rounded-3xl` | 0 |
| `rounded-full` | 40 |
| `strokeWidth={1.75}` | 225 |
| `backdrop-blur` | 13 |
| `shadow-` | 10 |
| half-step spacing utilities | 301 |
| `min-h-12` | 133 |
| `min-h-[44px]` | 30 |
| `min-h-[40px]` | 7 |
| `min-h-[36px]` | 2 |
| `h-5 w-5` | 34 |

Hardcoded hex in app UI: `src/app/icon.svg`, `src/app/apple-icon.svg`, and `public/icons/bendline-icon.svg` (`#12100E`, `#443C34`, `#C48452`). Other literals: `globals.css` `rgb(214 206 196)` and shadow RGB; `layout.tsx` / `manifest.ts` `rgb(18, 16, 14)`; `iso-canvas.tsx` `rgb(10 14 20)`.

## Violations by constitution section

Severity: **P0** ship-blocking / **P1** fails the bar on a primary surface / **P2** local or secondary. Effort: S / M / L.

### Hierarchy

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| H1 | Home, mock, tools, and onboarding stack competing bordered cards. Home rendered 10 `.bento-card` nodes plus nested study-plan cards. Mock repeats IPC 2021, 100 questions, and 70% in the briefing, pills, and metric tiles. | `home-1280-light.png`; `mock-1280-light.png`; `src/components/home/home-bento.tsx`; `src/components/mock/mock-exam-runner.tsx` | P1 | M |
| H2 | Tools shows several equal-weight actions above the fold (`Bundled verified seed tables`, `Import Verified Table`, calculator tabs) before `Calculate`. | `tools-1280-light.png`; `src/components/tools/tools-workspace.tsx` 490–553 | P2 | S |
| H3 | Landing hero is one filled CTA, which holds. Secondary “How questions are reviewed” is a text link. | landing 1280 screenshots; `blueprint-landing.tsx` 147–166 | — | — |

One filled copper CTA did hold on landing, diagnostic question, practice question, mock lobby (`Start Timed Mock`), tools (`Calculate`), and home (`Drill Weakest Topic`).

### Typography

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| T1 | Prose measure is 64ch. Constitution asks 65–75ch. Tests lock 64ch. | `src/app/globals.css` 162–163; `tailwind.config.ts` 127; `src/lib/__tests__/design-system.test.ts` 169, 214 | P2 | S |
| T2 | `.hero-display` line-height is 1.05. Display range is 1.06–1.12. The Tailwind `hero` step is 1.12. | `globals.css` 356–363; `tailwind.config.ts` 105–107 | P2 | S |
| T3 | `h2` line-height 1.32 and `h3` 1.4 sit outside headings 1.2–1.3. | `tailwind.config.ts` 113–117 | P2 | S |
| T4 | Accuracy 320 wraps “MEDIAN REVIEW AGE” into a broken stack. | `accuracy-320-light-chips.png` | P2 | S |

Fonts are Source Sans 3 / Source Serif 4 / IBM Plex Mono. Body is 16px. Caption is 12px. Body uses tabular numerals.

### Spacing

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| S1 | 301 half-step spacing utilities (`*-1.5`, `*-2.5`, `*-3.5`, `*-0.5`) break the 4/8 rhythm. | inventory of `src/` | P2 | M |
| S2 | App-shell header at 320 clips the wordmark to “Bendl…” and shrinks the jurisdiction chip to ~26px wide. Overflow is hidden, so `scrollWidth` stayed 320 while content was cut. | `tools-320-light.png`, `mock-320-light.png`, `home-320-light.png`; `app-shell.tsx` 46–65 | P1 | S |
| S3 | Diagnostic CA at 320 overflows 47px. Exit sits at left 325 / right 366, off-canvas. CO and WA question headers fit. The longest label is `CA · 2025 CPC (2024 UPC)`. | CDP measure; `diagnostic-320-light-question.png` | P1 | S |
| S4 | Practice at 320 overflows 22px. Exit right edge measured 342 against a 320 client. | CDP; honest-test screenshot | P1 | S |

Landing at 320 light did not overflow. CA edition text on landing cards remained readable.

### Color and effects

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| C1 | Glass, blur, and drop shadows remain on public header, app shell, session bar, preview pill, hero figure, and explanation drawer. | `public-site-chrome.tsx` 15; `app-shell.tsx` 45; `question-session-bar.tsx` 23; `dev-preview-pill.tsx` 60, 89; `blueprint-landing.tsx` 257–260; `globals.css` 342–349; `explanation-drawer.tsx` 49 | P1 | M |
| C2 | Hero DWV preview is a double frame: outer `rounded-2xl` + shadow, inner `rounded-xl` + glow. Constitution asks one frame, hairlines, no glow. | `blueprint-landing.tsx` 257–260 | P1 | S |
| C3 | Essential input borders fail 3:1 in both themes. Tools inputs computed `rgb(196, 186, 174)` (`--border`): light vs card 1.87, vs elevated 1.57. `--border-strong` is 1.62–2.63 against nearby surfaces. Accuracy search uses `border-ink/[0.12]`, about 1.27:1 on light. | `tools-workspace.tsx` 606+; `accuracy-ledger-page.tsx` 366; token contrast calc | P1 | M |
| C4 | Disabled primary CTA uses `opacity-50`. Composited light contrast is about 2.07 fill/page and 2.16 text/fill. Diagnostic “Check answer” rendered washed out. | `globals.css` 311; diagnostic 1280/320 screenshots | P1 | S |
| C5 | Copper is used for more than primary action and active selection (offline kicker, icon wells, warning notes). Steel-teal / cyan is used as generic accent. | `src/app/offline/page.tsx` 11–16; onboarding metric icons | P2 | M |
| C6 | Error state pairs crimson with the word “Incorrect”. Radio cards use color + border, with no dashed stroke. Text cue is present. | `verdict-bar.tsx` 20–25; `radio-card.tsx` 38–40; practice error screenshot | P2 | S |

Text contrast passed the measured pairs: ink/bg dark 16.18 and light 15.95; on-copper/primary dark 6.15 and light 5.66; muted and text-muted both ≥5.7. Focus ring uses `--primary`: dark 6.12, light 5.24, both ≥3:1. Decorative hairlines that fail 3:1 were not flagged.

Dark default and light vellum both exist. Light was usable on landing, diagnostic, practice, mock, tools, home, and accuracy.

### Geometry and icons

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| G1 | Radius is 12px (`rounded-xl`, 221 uses), 14px cards, and `rounded-2xl` / pills. Constitution asks 4–6px controls and 6px frames. | inventory; `.btn-primary` `rounded-xl` | P1 | M |
| G2 | Pill bloat: jurisdiction chip, edition pills, accuracy filters, mock timer, verdict tags. 40 `rounded-full` uses. | `app-shell.tsx` 54; `question-session-bar.tsx` 27; `accuracy-ledger-page.tsx` 275 | P2 | M |
| G3 | Hit-area failures (measured box, not painted height): practice miss tags 36px (`min-h-9`); accuracy filter chips 40px; diagnostic “Back to overview” 36px; dev-preview controls 40px; modal close 40×40; tools quantity inputs 40px; Calculator / Calc Practice 40px. App-shell home link at 320 measured 32px tall. | CDP on practice, tools, accuracy; `practice/page.tsx` 809; `accuracy-ledger-page.tsx` 383, 416; `diagnostic-workspace.tsx` 355; `dev-preview-pill.tsx` 69–89 | P1 | S |
| G4 | Icons are 1.75px stroke throughout (225 uses). Chrome icons include 34 `h-5 w-5` (20px), above the 16px chrome cap. | inventory; `offline/page.tsx` 12; bottom nav | P2 | S |
| G5 | Cliché icons: Wrench in side/bottom nav; Sparkles on the reduce-motion button; ShieldCheck beside onboarding and mock metrics; CheckCircle2 for Synced / Correct; checkmark in a circle on onboarding jurisdiction cards. Decorative icons sit beside metric labels. | `side-nav.tsx` 21; `bottom-nav.tsx` 27; `app-shell.tsx` 103, 138; `onboarding-wizard.tsx` 268–275, 507–537; `mock-exam-runner.tsx` 724 | P1 | S |
| G6 | Public Accuracy link is hidden below 420px, including 320 and 390. Footer still has Accuracy ledger. | `public-site-chrome.tsx` 28–31; landing 320/390 | P2 | S |

Primary buttons, radio cards, and many header icon buttons already meet 44px hit area. Desktop diagnostic jurisdiction buttons measured 52px tall. At 320 those same buttons grew to 100px because the CA label wrapped; the group still overflowed by 5px because each button kept `min-w-[76px]`.

### Motion

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| M1 | Tests and comments still cap motion at 300ms. Constitution is 150–250ms. Home and progress bars animate `width` for 300ms, which is neither transform/opacity nor inside 150–250ms. | `design-system.test.ts` 44–48; `motion.ts` 7–16; `home-bento.tsx` 364 | P2 | S |
| M2 | `prefers-reduced-motion: reduce` only disables `.page-enter`. A width transition stayed `0.2s` under the emulated media query. MotionConfig `reducedMotion="user"` is present. | `globals.css` 207–210; CDP | P1 | S |
| M3 | In-app reduce-motion toggle sets `data-reduce-motion="true"` and collapsed a width transition to `0.01ms`. The control is `hidden` below `md`, and its icon is Sparkles. | `app-shell.tsx` 127–138; CDP after click | P2 | S |

`src/lib/motion.ts` durations themselves are 100–240ms and variants are transform/opacity. Landing parallax respects reduced motion / the in-app flag.

### Copy as design

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| Y1 | Onboarding primary buttons say “Continue to License Level” and “Continue to Exam Date”. Constitution forbids bare “Continue”. | `onboarding-wizard.tsx` 379, 615 | P2 | S |
| Y2 | Landing CTA is “Start the free diagnostic”, with no state. The link does include `?state=`. | `blueprint-landing.tsx` 151 | P2 | S |
| Y3 | Loading copy is a sentence, not a geometry-matched skeleton: “Preparing 10-domain diagnostic…”, “Loading adaptive practice…”. Global loading is a 2px pulse bar. | `diagnostic-workspace.tsx` 422; `drill-empty-state.tsx` 32–39; `src/app/loading.tsx` | P2 | M |
| Y4 | Diagnostic H1 nests parentheses: `CA Journeyman Diagnostic (2025 CPC (2024 UPC))`. | diagnostic start snapshot | P2 | S |
| Y5 | Tools labels the local fallback “Bundled verified seed tables”. Calculators fetch `/api/calc/tables`; the seed JSON is not a client bundle. | `tools-workspace.tsx` 497–499 | P2 | S |

Error verdicts say Incorrect / Correct. Practice explanation includes “Verify against your adopted code. Not legal advice.”

### Every state designed

| ID | Finding | Evidence | Sev | Effort |
|---|---|---|---|---|
| E1 | No `src/app/error.tsx` or `not-found.tsx`. Missing route renders the default Next.js 404, outside Bendline chrome. | `not-found-default.png` | P1 | S |
| E2 | Empty-state component is text between hairlines, which is acceptable, but loading is text rather than a skeleton. Missed-review empty copy exists and was not reached live. | `drill-empty-state.tsx`; `practice/page.tsx` 948–949 | P2 | M |
| E3 | Offline page exists and is on-constitution in structure, with remaining card / icon / copper issues. | `offline-1280-light.png` (rendered dark); `src/app/offline/page.tsx` | P2 | S |
| E4 | Focus-visible is a 2px copper outline and passed 3:1. Practice tab order after a miss was Flag → Reference → Exit → Hide explanation → Next Question → miss tags → Explain this miss → Report error → ledger link. Session chrome is keyboard reachable. | CDP + Tab | — | — |
| E5 | 200% zoom equivalent (640×360 of a 1280 layout) on home: overflow 0, header readable. | `home-200pct-zoom.png` | — | — |
| E6 | Landing 1280×720: next H2 sat below the fold (~882 dark/light). Hero section bottom was ~753, so a strip of the hero block remains below the fold. Next heading did not peek. | prior CDP on this run | — | — |

### Brand mark

In-app `BendlineMark` is token-colored. `icon.svg`, `apple-icon.svg`, and `public/icons/bendline-icon.svg` share the copper-bend path on an obsidian tile. Maskable PNG exists in the manifest. Icon files use hex, which is expected for standalone SVG tiles; in-app mark does not.

### Performance is design

Covered in First Load JS. Seed banks and answer keys are not server-only on this tree. That is a P0 integrity/performance finding, listed in the integrity section and kept off the design fix list.

## Integrity findings (report only; not design-fix scope)

These are design-adjacent because they appear as UI claims, but claim rewrites and data changes were out of scope for this pass.

| ID | Finding | Evidence | Sev |
|---|---|---|---|
| I1 | CA is named “California Journeyman Plumber”. AGENTS.md says the credential is CSLB C-36 contractor. Question count 100 and 70% pass are shown as fact on landing, onboarding, mock, home, and diagnostic completion. AGENTS.md: CA count/pass **COULD NOT CONFIRM**. | `seed-catalog.ts` 32–41; landing cards; `onboarding-wizard.tsx` 511, 531; `jurisdiction-briefing.tsx` 25–27 | P0 |
| I2 | CO is shown as IPC 2021 without the 2024 / 2027-02-01 warning on diagnostic and accuracy. The warning exists in `briefing.ts` 117–118 and appears on landing, home, library, mock, and onboarding. Onboarding shortens it to “Edition transition in progress”. | diagnostic CO 320; accuracy CO card; `accuracy-ledger-page.tsx` 276–278 | P0 |
| I3 | TX exam edition is unverified. UI and README assert IPC 2021 with no hedge. | `seed-catalog.ts` 17; mock/home/practice headers; `README.md` 29 | P0 |
| I4 | WA keeps UPC 2015 + amendments, Table 703.2 memorized, and COULD NOT CONFIRM on diagnostic and seed notes. Landing still asserts 150 Qs / 70% pass. | `seed-catalog.ts` 73; diagnostic WA note | P1 |
| I5 | README claims “State-accurate question count” and unqualified TX/CO IPC 2021. | `README.md` 29, 34 | P1 |

### Fail-closed and answer keys (excluded from top-15 design fixes)

| ID | Finding | Evidence | Sev |
|---|---|---|---|
| F1 | Local preview UI is gated on `NODE_ENV === "development"` and missing Supabase. `enterLocalPreview` itself is not gated. Hydration restores `bendline_auth_preview_v1` and a Dexie cached session with no development check. | `dev-preview-pill.tsx` 41–47; `app-state-provider.tsx` 364–366, 432–442, 761–770 | P0 |
| F2 | Answer keys ship in client bundles. `ServableQuestion` includes `correct_index`. Client provider and question canvases import `SEED_DRILL_QUESTIONS`. Production chunks contained `correct_index`. | `types.ts` 88; `app-state-provider.tsx` 21–24; `active-question-canvas.tsx` 12 | P0 |
| F3 | `GET /api/offline/question-pack` returns filtered questions, including `correct_index`, with no auth check in the route. | `src/app/api/offline/question-pack/route.ts` 10–64 | P0 |

## Rules already satisfied

- Stack and file layout match the brief. No `src/domain` or `src/ui`.
- Token colors are space-separated RGB in `globals.css` for dark default and light.
- Required fonts are wired in `layout.tsx`.
- Body copy is 16px; caption floor is 12px; tabular numerals are on `body`.
- Text contrast of the main ink/muted/copper pairs passes 4.5:1 in both themes.
- Focus-visible outline is present and passes 3:1.
- Dark and light themes both render; theme toggle hit area is 44px on public chrome.
- Landing 1280×720 does not peek the next section heading.
- Landing 320 light: no horizontal overflow; CA edition label readable.
- Radio options and primary buttons meet 44px hit area.
- Verdict uses “Correct” / “Incorrect” text with color.
- WA diagnostic note keeps COULD NOT CONFIRM and Table 703.2.
- CO warning text exists and is used on several authenticated surfaces.
- Affiliation disclaimer is present.
- Brand geometry is shared across the in-app mark and icon SVGs.
- In-app reduce-motion toggle collapses CSS animation and transition durations.
- `npm run typecheck`, 109 unit tests, and production build passed on this tree.
- Offline fallback route exists.

## Top 15 design fixes

Copy-, behavior-, and schema-safe. Integrity batch items F1–F3 and the seed-bank split are not in this list.

1. **Unclip 320px app chrome.** Let the wordmark and jurisdiction chip wrap or collapse so Tools, Mock, and Home headers stay readable at 320. (`app-shell.tsx`) — P1 / S
2. **Keep diagnostic and practice Exit on canvas at 320**, especially with `CA · 2025 CPC (2024 UPC)`. (`question-session-bar.tsx`) — P1 / S
3. **Expand hit areas to ≥44px** on miss tags, accuracy chips, Back to overview, preview controls, modal close, calculator quantity fields, and Calculator/Calc Practice, keeping 36px visual height where that is the intended look. — P1 / S
4. **Raise essential control borders to ≥3:1** in both themes: inputs, selects, search fields, and unselected answer-card boundaries. Leave decorative hairlines alone. — P1 / M
5. **Replace disabled CTA `opacity-50`** with a disabled treatment that still meets contrast, or keep the control visibly inactive without dropping below 3:1 / 4.5:1. — P1 / S
6. **Make the landing DWV preview a single frame.** Remove nested borders, hero glow, and the large drop shadow. — P1 / S
7. **Remove glass, blur, and shadow** from headers, session bars, preview pill, and cards. Use hairlines and stepped surfaces. — P1 / M
8. **Bring radius to 4–6px controls and 6px frames.** Retire `rounded-xl` / `rounded-2xl` / pill chrome as the default. — P1 / M
9. **Remove cliché and decorative icons**: Wrench, Sparkles, ShieldCheck, CheckCircle2-as-status, check-in-circle, and icons beside metric labels. Keep aria-labels on remaining icon buttons. — P1 / S
10. **Reduce competing cards** on home, mock, tools, and onboarding so each viewport has one focal surface and one filled CTA. — P1 / M
11. **Surface the existing CO edition warning** on diagnostic and accuracy wherever IPC 2021 is shown. Do not invent a new edition. — P1 / S
12. **Align type tokens and tests** to 65–75ch, display 1.06–1.12, headings 1.2–1.3. Update `design-system.test.ts` so it stops locking 64ch. — P2 / S
13. **Finish reduced-motion and duration rules**: `prefers-reduced-motion` should collapse CSS transitions, not only `.page-enter`; stop animating `width`; move the test cap from 300ms to 250ms. — P1 / S
14. **Design the missing states**: `not-found.tsx`, `error.tsx`, and geometry-matched loading skeletons instead of a pulse bar and “Preparing…” / “Loading…” text. — P1 / M
15. **CTA copy**: replace onboarding “Continue…” labels with the exact next action; name the landing diagnostic state (`Start free TX diagnostic`, updating with the selected card). — P2 / S

## Needs Tyler’s decision

1. CA public name: keep “California Journeyman Plumber”, or change to CSLB C-36 contractor language.
2. CA 100 questions / 70% pass: remove, or keep only with an explicit COULD NOT CONFIRM hedge.
3. TX exam edition: keep IPC 2021 with an unverified hedge, or wait for a sourced edition.
4. CO track: keep IPC 2021 plus the existing 2024 / 2027-02-01 warning everywhere, or schedule a verified IPC 2024 table update.
5. Painted control height: constitution says 34–38px visual with ≥44px hit area. Current primary buttons are 48px (`min-h-12`). Confirm whether the fix pass should shrink painted height or only repair hit-area failures.
6. Whether README / landing exam-parameter claims are rewritten in the design pass or held for the integrity batch.

## Out-of-scope sightings

- Accuracy ledger shows 30 of 190 published items with a recorded trade-license sign-off; reviewer identity and license numbers are displayed in the inspector. Not reviewed here.
- Answer-position distribution was not measured.
- Billing identity, Stripe, pricing, and deployment were not audited.
- Question-bank review stamps and the 8-point review rubric were seen on `/accuracy` and not scored.
- Port 3001 was serving an unrelated Bendline process; this audit used only `localhost:3000`.

## Stop

No fixes were implemented. Waiting for approval of the design fix list. Approved work would go on `design/audit-fixes`. Fail-closed preview, answer keys, and the seed-bank client bundle stay in the separate integrity batch.
