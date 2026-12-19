# Handover Fix Checklist — Cliff-Inn Adventures

> **Split for parallel work:** this master list is now executed via `HANDOVER-FIXES-PART-A.md` (Claude — HTML, content, image assets) and `HANDOVER-FIXES-PART-B.md` (Kimi — CSS, JS, repo, infra). File ownership rules are at the top of each part. Items below remain the master reference.

Generated from the pre-handover audit (6 pillars, 49 checks). Work top to bottom; sections are ordered by priority. Every item lists the evidence location and the fix. Mark items `[x]` as they land.

Legend: **P** = pillar, **Impact** = Low / Medium / Critical.

---

## 1. Critical — must clear before public launch

### 1.1 Color contrast (WCAG 2.2 AA, site-wide) — P4 — Critical

- [ ] Darken tokens in `css/variables.css`:

```css
--color-subheading: var(--color-ember-text);  /* was oklch(0.67 0.15 47) = 2.77:1 on page */
--color-focus-ring: var(--color-ember-text);  /* focus ring must hit 3:1 (WCAG 1.4.11) */
--color-ember-2: oklch(0.55 0.15 47);         /* white text on buttons = 5.16:1 */
--color-ember-3: oklch(0.50 0.15 47);         /* white text on buttons = 6.37:1 */
```

- [ ] Swap remaining `color: var(--color-ember)` **text** usages to `var(--color-ember-text)`:
  `css/components.css:258, 1310, 1327, 1402, 1638, 2015, 2223, 2227, 2716, 3934, 4471, 4564, 4716`;
  `css/school-animations.css:459, 622`. Keep bright ember for decorative fills only.
- [ ] Fix `.btn--dark:hover` white-on-ember (`css/components.css:80-82`, currently 3.16:1).
- [ ] Fix `.eyebrow--on-dark` used on the cream home hero — 2.57:1 (`index.html:135`, `school-programs.html:113`; selector at `css/components.css:3726`).
- [ ] Fix `.filter-btn` hover/focus border as sole state indicator (`css/components.css:2715-2716`) — use darker token.
- [ ] Get client sign-off on the slightly darker ember, then re-verify ratios with a contrast checker.

### 1.2 Dead links — P2 — Critical if shipped

- [ ] Footer legal links (Privacy Policy / Cancellation Policy / Terms & Conditions) are `href="#"` on all 10 pages (`partials/footer.html:180-182`, inlined e.g. `index.html:879-881`). Ship real pages or remove links.
- [ ] 13 placeholder `href="#"` in `gallery.html` — 10 gallery items (lines 116–188) + 3 video tiles (lines 206, 215, 224). Wire to lightbox via `<button type="button">` or use real URLs.

### 1.3 Placeholder business content — P6 — Critical if shipped

- [ ] Waiver declaration legal wording placeholder — owner to confirm (`waiver.html:153`).
- [ ] Placeholder prices/dates/spot counts (e.g. `₹18,500`, `8 spots left`, `Oct 2026`) — owner to confirm (see README "What still needs a human").
- [ ] OSM map centred on generic Hyderabad coordinates — real address (`contact.html:235`).

---

## 2. High — correctness bugs

### 2.1 Forms

- [ ] Duplicate-submission bug: replace `Promise.all` with all-settled semantics in `js/components/form.js:73`:

```js
const results = await Promise.allSettled(webhookTargetsFor(form).map((url) => sendToWebhook(payload, url)));
if (results.every((r) => r.status === 'rejected')) throw results[0].reason;
```

- [ ] No-JS fallback: add `action="<apps-script /exec URL>" method="post"` to waiver + contact forms. Verify `apps-script/waiver.gs` handles `application/x-www-form-urlencoded` first.

### 2.2 Mobile menu focus trap — P4 — Medium

- [ ] `js/components/navigation.js` `setOpen(true)` never moves focus into the panel; keyboard user escapes the trap (lines 34–37, 139–171). On open: `panel.querySelector('a, button')?.focus();` and include the toggle in the wrap logic (or set `inert` on the page root while open).

### 2.3 Repo hygiene — P6 — Medium

- [ ] `git rm -r --cached .claude .playwright-mcp`
- [ ] Append to `.gitignore`:

```gitignore
.claude/
.kilo/
.playwright-mcp/
```

---

## 3. Medium — SEO & social

- [ ] `index.html:15-16` og:image declares 1200×630 but `assets/og-image.jpg` is 1200×1800 — re-export at 1200×630 (recommended ratio) or correct the tags.
- [ ] Re-export page og images (`assets/og/og-*.webp`) at 1200×630; currently 1200×~800.
- [ ] Add `og:image:width` / `og:image:height` to the 9 pages missing them.
- [ ] Add `<meta name="twitter:image" content="https://www.cliffinnadventures.com/assets/og/og-<page>.webp">` to all pages (only `index.html:18` has it).
- [ ] Favicons: generate `favicon.ico`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`; add to every `<head>`:

```html
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="assets/favicons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/favicons/apple-touch-icon.png">
```

- [ ] Fix `site.webmanifest` — it references non-existent `icon-192.png` / `icon-512.png` (create them or remove the entries).
- [ ] about.html title 28 chars → `<title>About Us - Cliff-Inn Adventures Hyderabad</title>` (42).
- [ ] Lengthen meta descriptions: about (132), corporate-packages (139), gallery (117), school-programs (128), 404 (129) → 140–160 chars.
- [ ] Nav/footer partial drift: `partials/nav.html` matches only index.html (9 pages lack `header__enquire` CTA + dark/light logo pair); footer CTA band likewise. Re-sync or document both sanctioned variants.
- [ ] Remove 6 unreferenced PNG masters (1.3–2.5 MB each) from `assets/` + `hero-res-desktop.png` (643 KB) at root before deploy — they upload but never load.

---

## 4. Medium — performance

- [ ] Kill the `@import` waterfall: concatenate the 9 CSS files into one `css/main.css` (order per current `main.css:6-14`). Affects all pages.
- [ ] Add `media="print"` to the print.css link on every page (render-blocking today).
- [ ] Unify index.html with other pages: replace 9 individual links (`index.html:25-33`) with single `css/main.css` link (keeps the hero preload on line 24).
- [ ] Add `decoding="async"` to the 83 `<img>` tags missing it: about (185, 205, 220, 227, 234, 241, 321), adventure-workshops (95, 119, 131, 143, 155, 167, 179, 195), camp-sites (31 tags, 95–476), contact (95), corporate-packages (30 tags, 95–449), gallery (95–225), index (165, 174, 183, 512, 525, 907), school-programs (98–235).
- [ ] Add hero preload to the 7 inner pages sharing `adventure-workshops-hero-cliffin.webp`, before the stylesheet link, then verify LCP via Lighthouse:

```html
<link rel="preload" as="image" href="assets/Background/adventure-workshops-hero-cliffin.webp" fetchpriority="high">
```

- [ ] Re-compress `school-wix-09.webp` (496 KB), `school-wix-04.webp` (452 KB), `school-wix-02.webp` (420 KB) via `scripts/optimize-production-images.py`.

---

## 5. Medium — infrastructure (host dashboard, verify post-deploy)

- [ ] Enable Enforce HTTPS (HTTP → HTTPS 301) at hosting provider — no `_redirects`/`.htaccess` in repo.
- [ ] Redirect apex → `www.cliffinnadventures.com` (all repo absolute URLs use www).
- [ ] Confirm `404.html` is served with a real 404 status on the host.
- [ ] Decide oklch browser floor: if pre-2023 Safari (≤15.3) matters, add hex fallbacks per token (`--color-ember: #e0813f; --color-ember: oklch(0.67 0.15 47);` pattern). Else document the floor in README.
- [ ] Decide keep/strip on committed Google IDs in `apps-script/waiver.gs:18-39` (FOLDER_ID, TEMPLATE_ID, SHEET_ID, owner email). Consider origin check / rate limit in Apps Script if spam appears.

---

## 6. Low — polish

- [ ] Add `role="region"` (or drop label) on labelled generic divs: `partials/footer.html:74, 113`, `index.html:559`, `camp-sites.html:135`.
- [ ] Add `aria-label="Instagram feed"` to the Elfsight section (`index.html:706`).
- [ ] Add missing hero attributes to `school-programs.html:103-104`: `data-hero-description`, `data-hero-actions`.
- [ ] Fix 3 wrong alt texts in gallery.html: `:216` (Harihar Fort image labelled "Beach rappelling film still"), `:181`, `:207`.
- [ ] waiver.html heading skip h1 → h3 (`:274, 285, 296`) — make footer headings h2 site-wide.
- [ ] Move about.html's 90-line in-head `<style>` block (lines 23–112) into `css/components.css`.
- [ ] Replace 63 inline `style=""` attributes (worst: waiver-conditions.html ×40, corporate-packages.html ×18) with utility/component classes; remove hardcoded `oklch(0.42 0.03 90)` at `camp-sites.html:451`.
- [ ] Replace hardcoded hex in `css/layout.css:52, 55, 63, 144` with tokens; consolidate `css/print.css` hex palette (21 occurrences).
- [ ] Normalize `school-programs.html` line endings (mixed CRLF+LF).
- [ ] Signature pad keyboard fallback: "type your name instead" text input rendered onto canvas (`waiver.html:163`).
- [ ] Update stale README claims: Unsplash images (lines 184, 212 — site now local WebP), font list (line 211 — actual: Outfit + DM Sans + Lora), structure block (missing waiver pages, 404, modal.css, school-animations.css, apps-script/, scripts/).
- [ ] Add Deployment section to README (currently only in AGENTS.md §11).
- [ ] Verify `sitemap.xml` lastmod dates stay honest on future edits.
- [ ] Run full W3C validator pass on all 11 pages (audit used a parser, not the validator).

---

## 7. Post-fix verification

- [ ] Run `node scripts/audit-checklist.js` and diff `CHECKLIST.md` (per AGENTS.md §9).
- [ ] No horizontal scroll 320–1920 px.
- [ ] Tab order + skip link first focusable.
- [ ] Mobile menu opens/closes via keyboard + Escape, focus enters panel.
- [ ] `prefers-reduced-motion` emulation — all content appears instantly.
- [ ] Print preview clean (`css/print.css`).
- [ ] Lighthouse per page: LCP, CLS, accessibility score.
- [ ] Contrast spot-check fixed tokens (h3, eyebrows, buttons, focus ring).
- [ ] Live form end-to-end test against both webhooks.
