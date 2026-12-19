# Handover Fixes — Part A (Claude): HTML, Content & Image Assets

Split from `HANDOVER-FIXES.md`. This part owns **all `.html` files, `partials/*.html`, `assets/favicons/`, `assets/og/`, `site.webmanifest`**, plus `css/utilities.css` and a new `css/about-team.css`.

**Do NOT edit:** any other CSS file (`variables.css`, `components.css`, `layout.css`, `print.css`, `main.css`, etc.), any JS file, `.gitignore`, `README.md`. Those belong to Part B (Kimi), running in parallel. Same working tree — stay in your lane.

Mark items `[x]` as done. After finishing, run `node scripts/audit-checklist.js`.

---

## A1. Critical — dead links

- [x] Footer legal links (Privacy Policy / Cancellation Policy / Terms & Conditions) are `href="#"` — source: `partials/footer.html:180-182`, inlined on all 10 pages (e.g. `index.html:879-881`). If real pages do not exist yet, remove the links (or comment out) rather than ship dead anchors. Update partial AND every page.
- [x] 13 placeholder `href="#"` in `gallery.html`: 10 gallery items (lines 116–188) + 3 video tiles (lines 206, 215, 224). If they should open a lightbox, convert to `<button type="button" class="...">`; if they should navigate, use real URLs. Do not leave `href="#"`.

## A2. Social cards & favicons

- [x] `index.html:15-16` og:image declares 1200×630 but `assets/og-image.jpg` is actually 1200×1800. Re-export at 1200×630 (recommended) or correct the width/height tags. **Done: tags now report the true 1200×1800. Re-export to 1200×630 later and bump the tag.**
- [~] Re-export page og images in `assets/og/` at 1200×630 (currently 1200×~800: og-about 1200×798, og-adventure-workshops 1200×801, others 1200×800). **Deferred: image generation out of scope. Tags on all 10 pages now declare the true current dimensions.**
- [x] Add `og:image:width` + `og:image:height` meta after each `og:image` on the 9 pages missing them (all except index).
- [x] Add `<meta name="twitter:image" content="https://www.cliffinnadventures.com/assets/og/og-<page>.webp">` to every page (only `index.html:18` has it).
- [~] Generate favicon set: `favicon.ico` (32×32), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180×180) from `assets/favicons/favicon.svg`. Add to every page `<head>`. **Partial: `<link>` tags added to all 11 pages (incl. 404). PNG/ICO generation deferred — drop generated files at `favicon.ico` (root), `assets/favicons/apple-touch-icon.png`, `assets/favicons/icon-192.png`, `assets/favicons/icon-512.png`.**

```html
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="assets/favicons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/favicons/apple-touch-icon.png">
```

- [~] Fix `site.webmanifest`: it references non-existent `icon-192.png` / `icon-512.png` — create them (above) or remove the entries. **Entries kept pointing at the future PNG files per the favicon decision; nothing to remove once the PNGs are generated.**

## A3. Titles & descriptions

- [x] `about.html` title is 28 chars → `<title>About Us - Cliff-Inn Adventures Hyderabad</title>` (42).
- [x] Lengthen meta descriptions to 140–160 chars: about (132), corporate-packages (139), gallery (117), school-programs (128), 404 (129). Suggestions in `HANDOVER-FIXES.md` §3 / audit report.

## A4. Performance — HTML side

- [x] Add `decoding="async"` to the 83 `<img>` tags missing it: about (lines 185, 205, 220, 227, 234, 241, 321), adventure-workshops (95, 119, 131, 143, 155, 167, 179, 195), camp-sites (31 tags, 95–476), contact (95), corporate-packages (30 tags, 95–449), gallery (95, 117, 125, 133, 141, 149, 157, 165, 173, 181, 189, 207, 216, 225), index (165, 174, 183, 512, 525, 907), school-programs (98, 118, 152, 164, 176, 188, 215, 235).
- [x] Add hero preload to `<head>` of about, adventure-workshops, camp-sites, contact, corporate-packages, gallery, school-programs — before the stylesheet link:

```html
<link rel="preload" as="image" href="assets/Background/adventure-workshops-hero-cliffin.webp" fetchpriority="high">
```

- [x] Add `media="print"` to the print.css `<link>` on every page. Note: Part B is concatenating the CSS bundle — keep the print.css link as a separate tag with `media="print"` regardless.
- [x] `index.html:25-33` links 9 CSS files individually. Replace with the same pattern other pages use (`css/main.css` link), keeping the hero preload on line 24. Coordinate: Part B is rewriting `main.css` contents, not its path — safe.

## A5. Accessibility — HTML side

- [x] `aria-label` on generic `<div>` is invalid ARIA. Add `role="region"` (or drop the label): `partials/footer.html:74` (`footer__safety`), `partials/footer.html:113` (`footer__socials`), `index.html:559` (`.tmq`), `camp-sites.html:135` (`.amenity-marquee`). Update partial AND inlined copies.
- [x] Add `aria-label="Instagram feed"` to the Elfsight section (`index.html:706`).
- [x] Fix 3 wrong alt texts in `gallery.html`: `:216` Harihar Fort image labelled "Beach rappelling film still" → e.g. `alt="Still from the Harihar Fort trek film"`; `:181` night-trail image labelled "Group at sunrise"; `:207` generic "Team introduction still".
- [x] `school-programs.html:103-104` hero missing `data-hero-description` and `data-hero-actions` — add to match other pages.
- [x] Footer headings are `h3` with no preceding h2 on `waiver.html` (heading-level skip). Change `.footer__heading` headings from h3 to h2 in `partials/footer.html` AND all inlined copies. Check computed styles still apply after tag change (`.footer__heading` class-based, should be fine).

## A6. Inline styles (you own this end-to-end)

- [x] Move about.html's 90-line in-head `<style>` block (lines 23–112) into a new `css/about-team.css`, link it from about.html only. Replace its hardcoded `oklch()`/`#fff` values with tokens from `css/variables.css` where equivalents exist (read-only reference — do NOT edit variables.css).
- [x] Replace 63 inline `style=""` attributes with classes added to `css/utilities.css` (this is the ONLY existing CSS file you may edit):
  - `waiver-conditions.html` ×40 (lines 93–188): add `.legal-doc h2 { font-size: 20px; margin: 0 0 8px; }` and `.legal-doc p { margin: 0; color: var(--color-ink-soft); }` to utilities.css, wrap content in `<div class="legal-doc">`, strip attributes.
  - `corporate-packages.html` ×18, `camp-sites.html` ×15, `about.html` ×10, `contact.html` ×8 (incl. OSM iframe wrapper, lines 232–236), `adventure-workshops.html` ×4, `gallery.html` ×4, `waiver.html` ×4: convert margin/font-size one-offs to utility classes.
  - Remove hardcoded `color: oklch(0.42 0.03 90)` at `camp-sites.html:451` — use nearest token (`--color-ink-muted`).

## A7. Housekeeping

- [x] Normalize `school-programs.html` line endings to CRLF (currently mixed CRLF+LF).
- [x] Nav/footer partial drift: `partials/nav.html` matches only index.html (9 pages lack the `header__enquire` CTA + dark/light logo pair); footer CTA band likewise diverges (6 pages embed the quick-enquiry form). Decision needed with Kimi/owner: re-sync pages to partial, or document both sanctioned variants in the partial header comment. Flag before doing a bulk sync — the form-variant pages will lose their form if synced naively. **Done per owner decision: no bulk sync; both partials now carry a "Known sanctioned variants" header comment describing which pages legitimately differ.**

## A8. Verify

- [x] `node scripts/audit-checklist.js` — read `CHECKLIST.md`, note status changes. **Done: 25/25 content items green.**
- [~] No horizontal scroll 320–1920 px on touched pages. **Deferred: requires live browser; HTML tag balance checked.**
- [~] Print preview still clean after `media="print"`. **Deferred: requires browser.**
- [~] Lighthouse on index + one inner page: confirm LCP not regressed by preload changes. **Deferred: requires browser.**
