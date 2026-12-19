# Handover Fixes — Part B (Kimi): CSS, JS, Repo & Infra

Split from `HANDOVER-FIXES.md`. This part owns **`css/` (EXCEPT `css/utilities.css`), `js/`, `.gitignore`, `README.md`, `apps-script/`, `scripts/`, root-level assets cleanup**.

**Do NOT edit:** any `.html` file, `partials/*.html`, `css/utilities.css`, `assets/favicons/`, `assets/og/`, `site.webmanifest`. Those belong to Part A (Claude), running in parallel. Same working tree — stay in your lane. Single exception: item B6 (form `action` attributes) touches HTML and is deferred to phase 2, after Part A finishes.

Mark items `[x]` as done.

---

## B1. Critical — color contrast (WCAG 2.2 AA, site-wide)

Current failures (computed from oklch tokens): `--color-subheading` oklch(0.67 0.15 47) on page bg = 2.77:1 (feeds every h3 via `css/base.css:37` and every eyebrow via `css/base.css:116`); white on `--grad-ember` buttons = 2.61–3.89:1 (needs 4.5); `--color-focus-ring` on page bg = 2.77:1 (needs 3:1).

- [ ] Token changes in `css/variables.css`:

```css
--color-subheading: var(--color-ember-text);  /* 7.2:1 on page */
--color-focus-ring: var(--color-ember-text);  /* passes 3:1 */
--color-ember-2: oklch(0.55 0.15 47);         /* white text = 5.16:1 */
--color-ember-3: oklch(0.50 0.15 47);         /* white text = 6.37:1 */
```

- [ ] Swap remaining `color: var(--color-ember)` **text** usages to `var(--color-ember-text)`: `css/components.css:258, 1310, 1327, 1402, 1638, 2015, 2223, 2227, 2716, 3934, 4471, 4564, 4716`; `css/school-animations.css:459, 622`. Keep bright ember for decorative fills/backgrounds only.
- [ ] Fix `.btn--dark:hover` white-on-ember (`css/components.css:80-82`, currently 3.16:1) — use darkened ember token.
- [ ] Fix `.eyebrow--on-dark` used on the cream home hero (2.57:1) — selector at `css/components.css:3726`; scope it to genuinely dark contexts or switch to `--color-ember-text`.
- [ ] `.filter-btn` hover/focus border is the sole state indicator (`css/components.css:2715-2716`) — use the darker token so it hits 3:1.
- [ ] Re-verify every changed pair with a contrast checker. Flag the visual shift (slightly darker ember) for client sign-off.

## B2. JS correctness

- [ ] Duplicate-submission bug, `js/components/form.js:73` — replace `Promise.all`:

```js
const results = await Promise.allSettled(webhookTargetsFor(form).map((url) => sendToWebhook(payload, url)));
if (results.every((r) => r.status === 'rejected')) throw results[0].reason;
```

- [ ] Mobile menu focus trap, `js/components/navigation.js` (open at lines 34–37, trap at 139–171): focus never moves into the panel on open, so Tab from the burger escapes into the page behind the drawer. On `setOpen(true)`: `panel.querySelector('a, button')?.focus();` and include the toggle in the trap wrap logic (or set `inert` on the page root while open). Verify Escape/close still restores focus to the toggle (line 44).
- [ ] Self-check: serve site, open mobile menu with keyboard only, Tab through, confirm focus cycles inside drawer and returns to burger on close.

## B3. CSS delivery

- [ ] Concatenate the 9 files imported by `css/main.css:6-14` into a single `main.css` (preserve import order: variables → reset → base → layout → components → animations → utilities → print → modal). No build step — one-time manual concat. Keep the `@import`-free result at the same path so all pages keep working. Part A is adding `media="print"` links and switching index.html to `css/main.css` — compatible.
- [ ] Replace hardcoded hex with tokens: `css/layout.css:52, 55, 63` (`#112118` → `--color-forest` family incl. the `100vmax` shadow) and `:144` (`#10281D` — add a token to variables.css).
- [ ] Consolidate `css/print.css` hex palette (21 occurrences, lines 7–84) — reference existing tokens or add comment-marked print tokens in variables.css. Leave the 12 `#000` mask-image luminance gradients in components.css alone (functional, not theme).

## B4. Repo hygiene

- [ ] `git rm -r --cached .claude .playwright-mcp`
- [ ] Append to `.gitignore`:

```gitignore
.claude/
.kilo/
.playwright-mcp/
```

- [ ] Remove unreferenced PNG masters from deploy root (no HTML/CSS references them — verified): `assets/Expeditions/Dog Kayaking Website YT.png` (2.5 MB), `assets/Background/Hero Image 2.png` (2.2 MB), `BG Image Cliffin.png` (1.9 MB), `adventure-workshops-hero-cliffin.png` (1.8 MB), `Separator-cliffin.png` (1.3 MB), `Background opact.png` (1.3 MB), `hero-res-desktop.png` (643 KB, repo root). Move to an ignored `masters/` dir rather than delete, unless owner confirms.
- [ ] Re-compress `school-wix-09.webp` (496 KB), `school-wix-04.webp` (452 KB), `school-wix-02.webp` (420 KB) via `scripts/optimize-production-images.py`.

## B5. README & docs

- [ ] Fix stale claims: lines 184/212 say images are Unsplash URLs (site is now local WebP — zero Unsplash refs remain); line 211 lists Space Grotesk + Archivo (actual: Outfit + DM Sans + Lora).
- [ ] Update structure block (lines 31–80): add `waiver.html`, `waiver-conditions.html`, `404.html`, `css/modal.css`, `css/school-animations.css`, `apps-script/`, `scripts/`.
- [ ] Add a Deployment section (currently only in AGENTS.md §11): static deploy of repo root, host checklist (Enforce HTTPS, apex→www redirect, 404.html serving).
- [ ] If AGENTS.md documents anything changed by B1–B4 (e.g. token values in its color table), update AGENTS.md to match.

## B6. Phase 2 (after Part A completes — touches HTML)

- [ ] No-JS form fallback: add `action="<apps-script /exec URL from js/config.js FORMS_WEBHOOK_URL>" method="post"` to the waiver form (`waiver.html:99`) and contact form (`contact.html:143`). First verify `apps-script/waiver.gs` handles `application/x-www-form-urlencoded` posts; if not, add that handling in waiver.gs.
- [ ] Decision with Part A on nav/footer partial re-sync strategy (see A7).

## B7. Advisory — verify at host / with owner (no code change here)

- [ ] Enforce HTTPS (301) at hosting provider; apex → `www.cliffinnadventures.com` redirect. No `_redirects`/`.htaccess` in repo — all host-side.
- [ ] Confirm 404.html served with real 404 status post-deploy.
- [ ] Decide oklch browser floor: pre-2023 Safari (≤15.3) gets unset colors (broken-looking). If in scope, add hex fallbacks per token in variables.css (`--color-ember: #e0813f; --color-ember: oklch(0.67 0.15 47);` pattern). Else document the floor in README.
- [ ] Decide keep/strip on committed Google IDs in `apps-script/waiver.gs:18-39`. Consider origin check / rate limit if spam appears.
- [ ] Owner to confirm: waiver legal wording (`waiver.html:153` — Part A file, owner content), prices/dates/spot counts, real address for map.
- [ ] Signature pad keyboard fallback (`waiver.html:163` — Part A file): propose "type your name instead" input; implement in phase 2 with Part A.

## B8. Verify

- [ ] Serve site (`python -m http.server 5173`), load every page, confirm zero console errors after CSS concat.
- [ ] Emulate `prefers-reduced-motion` — all content appears instantly.
- [ ] Contrast spot-check h3, eyebrow, primary button, focus ring against 4.5/3.0 ratios.
- [ ] Mobile menu keyboard test (B2 self-check).
- [ ] Form test: payload logs + success UI with webhook URLs emptied; dual-write partial-failure path with one URL broken.
- [ ] `node scripts/audit-checklist.js` after all HTML edits land (coordinate with Part A — run last).
