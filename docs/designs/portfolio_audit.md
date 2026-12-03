# Portfolio Website Audit and Remediation Design

*   **Author:** Poopoo24yt
*   **Status:** Implemented
*   **Date:** 2026-12-03

--------------------------------------------------------------------------------

## Overview

This document records the baseline audit and remediation plan for the `userdesignlabfinalsportfolio` static website. The findings and plan describe the pre-remediation implementation; see **Implementation Outcome** for the completed changes. It covers six areas across `index.html`, `projects.html`, `style.css`, `script.js`, and the `photo/` asset tree: system architecture, client/page routing, SEO metadata, responsive breakpoints, accessibility, and asset loading.

## Pre-remediation Findings

The portfolio renders as a multi-page static site with custom theming and interactive `<dialog>` modals, but several gaps degrade reliability, search visibility, accessibility, and page weight:

*   **Intentional placeholder assets and unoptimized media**: `projects.html` references two placeholder screenshot paths (`photo/hospitalphoto/na.png` and `photo/project2.png`) that do not yet exist on disk, causing 404 network requests and `"Image unavailable"` fallbacks when opened. Meanwhile, `index.html` eagerly loads a 3.42 MB profile image (`photo/me.png`) alongside un-dimensioned raster images and external font/animation CDNs.
*   **Incomplete SEO and document metadata**: Neither `index.html` nor `projects.html` defines a meta description, canonical URL, or Open Graph/social tags, and `index.html` uses a generic `<title>Portfolio</title>` while its first `<h1>` contains underscores (`________________`).
*   **Accessibility and semantic HTML defects**: `index.html` places four `<main>` landmarks on a single page, skips heading levels (`<h1>` directly to `<h4>`), and uses `alt="pic"` for the profile photo. In `projects.html`, `#myBtn` omits `type="button"`, and `script.js` assigns `tabindex="0"` and `role="button"` to `.pd-card` elements that have no matching `:focus-visible` rule in `style.css`.
*   **Dead routing code and duplicate responsive rules**: `script.js` keeps a `[data-nav-tab]` / `#work` click handler with no matching DOM elements, while `style.css` contains duplicated `@media (min-width: 1151px)` and `@media (max-width: 700px)` rules targeting `.stage:has(#work:not([hidden]))` and `.projects-detail`.

## Goals

*   Document the exact current behavior of `index.html`, `projects.html`, `style.css`, `script.js`, and `photo/` across architecture, routing, SEO metadata, responsive breakpoints, accessibility, and asset loading.
*   Provide an actionable, file-by-file remediation plan to resolve broken asset paths, reduce initial media payload, add baseline SEO metadata, repair landmark/heading/focus accessibility defects, and clean up dead routing and duplicate CSS rules.
*   Keep the site purely static (HTML, CSS, vanilla JavaScript) with zero build tools or backend dependencies.

## Non-Goals

*   Migrating the portfolio to a JavaScript framework, static site generator, or bundler.
*   Redesigning the visual theme, typography (`Cinzel` / `Spectral`), color palette, or Zelda-inspired SVG/image artwork.
*   Modifying source files during this drafting step; all fixes are scoped to the remediation plan for later execution.

## Open Questions

*   **Question 1**: Is there a target production domain (for `<link rel="canonical">` and Open Graph `og:url` / `og:image` tags), or should canonical/OG URLs remain relative or deferred until deployment?

## Critical User Journeys (CUJs)

### CUJ 1: First-Time Visitor Lands on Home Page (`index.html`)

*   **Given**: A visitor opens `index.html` on desktop or mobile over HTTPS or a local static server.
*   **When**: The browser fetches `style.css`, Google Fonts, `cdnjs` GSAP `3.12.5`, `script.js`, and `photo/` images.
*   **Then**: The visitor reads the bio, contact links, skills marquee, and about cards, and can jump to `#bottomsection`, open `projects.html`, or scroll back to top via `#myBtn` without horizontal overflow, missing landmarks, or oversized blocking assets.

### CUJ 2: Visitor Browses Projects and Modals (`projects.html`)

*   **Given**: A visitor navigates to `projects.html` using a mouse, touch screen, or keyboard.
*   **When**: The visitor activates the featured `.pd-shot[data-gallery]` screenshot or any `.pd-card` project tile.
*   **Then**: The corresponding `<dialog>` (`#gallery-modal` or `#pd-modal`) opens with visible focus indicators, locked background scroll, working image assets (no broken file paths), keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`), and focus restoration upon closing.

### CUJ 3: Search Crawler or Link Preview Parses Site Metadata

*   **Given**: A search indexer or social link-preview crawler fetches `index.html` or `projects.html`.
*   **When**: It inspects `<head>` metadata and semantic headings (`<h1>`–`<h3>`).
*   **Then**: Each page exposes a unique descriptive `<title>`, meta description, and meaningful `<h1>` heading instead of placeholder underscores.

## Technical Plan (Architecture)

### 1. System Architecture

The site is a zero-build, two-page static web application sharing one stylesheet (`style.css`) and one JavaScript bundle (`script.js`), backed by raster images in `photo/` and `photo/hospitalphoto/`.

```mermaid
flowchart LR
  subgraph Pages["HTML Entry Points"]
    Index["index.html"]
    Projects["projects.html"]
  end

  subgraph Shared["Shared Static Assets"]
    CSS["style.css"]
    JS["script.js"]
    Photos["photo/ and photo/hospitalphoto/"]
  end

  subgraph External["External CDNs"]
    Fonts["fonts.googleapis.com (Cinzel, Spectral)"]
    GSAP["cdnjs.cloudflare.com (GSAP 3.12.5)"]
  end

  Index --> CSS
  Index --> JS
  Index --> Fonts
  Index --> GSAP
  Index --> Photos

  Projects --> CSS
  Projects --> JS
  Projects --> Fonts
  Projects --> Photos
```

*   **Home page (`index.html`)**: Renders `.topbar` navigation, `.stage` 3-column hero (Zelda-inspired `.card-wrap` ID card, `.herodivider` about panel, `aside.frame.light` contact card), `.skills` infinite marquee, `<svg class="bg-effect">` animated backdrop, `#bottomsection` 3-card grid, `#myBtn` back-to-top button, and `<footer>`.
*   **Projects page (`projects.html`)**: Renders `.topbar`, `main.projects-detail` grid (1 featured `.frame.featured` card with `.pd-shot[data-gallery]` plus 6 `.pd-card` articles), two native `<dialog>` modals (`#pd-modal` and `#gallery-modal`), `#myBtn`, and `<footer>`.
*   **Shared controller (`script.js`)**: Runs four independent units—`[data-nav-tab]` click listener, `.bg-effect` GSAP mask-animation IIFE, `#myBtn` passive scroll listener + global `topFunction()`, `#pd-modal` card-popup IIFE, and `#gallery-modal` carousel IIFE. Page-specific controllers exit early when their target DOM elements are absent.

### 2. Routing and Navigation

| Source | Trigger | Target | Current Behavior | Audit Finding / Target Remediation |
| --- | --- | --- | --- | --- |
| `index.html`, `projects.html` | `<nav class="navbar">` links | `index.html`, `#bottomsection` / `index.html#bottomsection`, `projects.html` | Standard multi-page relative `href` navigation and in-page hash jump (`scroll-margin-top: 80px` on `section`) | Keep standard MPA `<a href>` links; set `aria-current="page"` on `index.html`'s Home link (currently only `projects.html` sets it). |
| `index.html`, `projects.html` | `#myBtn` inline `onclick` | `topFunction()` | Calls `window.scrollTo({ top: 0, behavior: "smooth" })` when scrolled `> 20px` | Replace inline `onclick` with `addEventListener("click", ...)` in `script.js`. |
| `script.js` | `[data-nav-tab]` click listener | `tab === "about"` or `#work` | Queries `[data-nav-tab]` and `#work`; neither exists in `index.html` or `projects.html` | Dead tab-routing code left over from an earlier single-page layout; remove listener and unused CSS (`.tabs`, `.stage.wide`, `.stage:has(#work:not([hidden]))`). |

### 3. SEO Metadata

*   **Current state**: Both pages declare `<!doctype html>`, `<html lang="en">`, `<meta charset="utf-8" />`, and `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`. `index.html` uses `<title>Portfolio</title>`, while `projects.html` uses `<title>Projects | itzran</title>`. Neither page includes `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:*`), or Twitter card tags.
*   **Semantic heading impact**: `index.html` uses `<h1>________________</h1>` as the primary hero heading and repeats `<h1>` three more times inside `#bottomsection`, diluting crawlable topic hierarchy.
*   **Target remediation**: Give `index.html` a descriptive `<title>` (e.g., `John Cedrick Macario (itzran) | Developer Portfolio`), add unique `<meta name="description">` tags and baseline Open Graph tags (`og:title`, `og:description`, `og:type`) to both pages, and replace the underscore `<h1>` with a real heading. Canonical/absolute `og:url` values remain gated on Open Question 1.

### 4. Responsive Breakpoints

`style.css` uses desktop-first `max-width` breakpoints paired with two duplicate `min-width` rules and fluid `clamp()` / `min()` / `repeat(auto-fit, ...)` sizing:

| Media Query | Lines in `style.css` | Scope & Behavior | Audit Finding / Target Remediation |
| --- | --- | --- | --- |
| Base (desktop) | `121–742` | `.stage` 3-column grid (`300px minmax(422px, 1fr) 240px`), `.projects-layout` 3-column grid (`1.3fr 1fr 1fr` with `.featured` spanning 3 rows), `.bottompage` `auto-fit` grid | Works on desktop; `aside.frame` uses negative margins (`-80px` left, `-20px` top) that overlap at mid widths unless collapsed below `1150px`. |
| `@media (max-width: 1150px)` | `744–814` | Collapses `.stage` to `1fr`, hides `.circuit`, right-aligns `.nav-links`, resets `.herodivider` / `aside.frame` margins, scales `.ring` (`min(550px, 130vw)`), shrinks `.frame::after` border to `32px` | `130vw` on `.ring` relies on `overflow-x: hidden` on `html, body` to clip horizontal overflow. |
| `@media (max-width: 1100px)` | `956–959` | Switches `.projects-layout` to 2 columns and spans `.featured` across `1 / -1` | Defined near the end of `style.css` after the `1150px` rule; intentional cascade. |
| `@media (max-width: 700px)` | `816–934` and `961–964` | Hides `.topbar > ul` brand text, centers nav links, stacks `.bottompage` and `.projects-layout` to `1fr`, shrinks `.sword` / modal dimensions / `.skills img` | **Duplicate media block**: line `962` overrides `.projects-detail` margin (`48px 12px` at line `890`) with `12vh 20px`; lines `879` and `882–885` also duplicate `.bottompage` margins. Consolidate into one `@media (max-width: 700px)` block. |
| `@media (min-width: 1151px)` | `948–953` and `966–971` | Exact duplicate rule adjusting `.stage:has(#work:not([hidden]))` | Dead selector (`#work` does not exist) duplicated verbatim; remove both blocks. |
| `@media (prefers-reduced-motion: no-preference)` | `936–946` | Gates `.id` `sway` keyframe animation | `.skills-track` (`scroll-skills`) and `.pd-modal[open]` (`pd-pop`) animate even when `prefers-reduced-motion: reduce` is set; move or pair them with reduced-motion guards. |

### 5. Accessibility

*   **Landmarks & headings (`index.html`)**: Uses four `<main class="frame">` elements (one in `.herodivider` and three inside `#bottomsection`) instead of a single `<main>` landmark wrapping primary content. Uses `<h1>________________</h1>` as a visual line and jumps directly from `<h1>` to `<h4>` inside `#bottomsection` cards.
*   **Image alt text & button semantics**: `index.html` uses `alt="pic"` on `photo/me.png` (and `alt=""` on decorative `hylia.png`, `zonairing.png`, and duplicated marquee icons). `projects.html` omits `type="button"` on `#myBtn` (unlike `index.html`).
*   **Keyboard focus & modal interaction**:
    *   `style.css` sets `outline: none` on `#myBtn` (line `464`), whose ID specificity `(1,0,0)` overrides `button:focus-visible` (`0,1,1` at line `117`), hiding the keyboard focus ring on the back-to-top button.
    *   `script.js` assigns `tabindex="0"` and `role="button"` to `.pd-card` articles with `Enter`/`Space` handling, but `style.css` defines `:focus-visible` only for `a`, `button`, `.nav-links li a`, and `.pd-shot[data-gallery]`—leaving `.pd-card` without a custom focus indicator or `cursor: pointer`.
    *   Native `<dialog>` modals (`#pd-modal`, `#gallery-modal`) correctly trap/restore focus to `lastTrigger` on close, lock `document.body.style.overflow`, and support `Escape`, backdrop click, and `ArrowLeft`/`ArrowRight` in `#gallery-modal`.
*   **Reduced motion**: `script.js` respects `prefers-reduced-motion: reduce` for GSAP `.bg-effect` animations, and `style.css` gates `.id` sway, but the CSS `.skills-track` marquee (`15s linear infinite`) still runs continuously under reduced motion.

### 6. Asset Loading

*   **External dependencies**:
    *   Google Fonts (`Cinzel` weights 500/700, `Spectral` weights 400/500) loaded via render-blocking `<link rel="stylesheet">` on both pages without `preconnect` hints.
    *   GSAP `3.12.5` loaded synchronously at the end of `index.html` from `cdnjs.cloudflare.com` without Subresource Integrity (`integrity`) or `defer`; `projects.html` does not load GSAP.
*   **Local image inventory and loading behavior**:
    *   `index.html` eagerly loads 19 `<img>` elements on initial render: `photo/me.png` (**3,420,067 bytes / ~3.26 MiB**), `photo/hylia.png` (219 KB), `photo/zonairing.png` (197 KB), and 16 skills icons (8 unique `.png` files totaling ~693 KB, duplicated once for the marquee). CSS also loads `photo/frame.png` (359 KB) and `photo/mastersword.png` (188 KB). None of the `<img>` tags specify `width`, `height`, `loading="lazy"`, or `decoding="async"`, risking layout shift and slow first paint.
    *   `projects.html` eagerly loads `photo/hospitalphoto/receptionist_patient.png` (111 KB) plus CSS `photo/frame.png`. The 12-image gallery array and 6 `.pd-card` `data-image` paths are loaded on demand when a modal opens.
    *   **Placeholder asset paths**: `projects.html` references `photo/hospitalphoto/na.png` (line `72`) and `photo/project2.png` (line `84`) as intentional placeholders until screenshots are added; neither file exists on disk yet. Opening either card currently issues a 404 request and triggers the `image.onerror` fallback (`"Image unavailable"`). Per author preference, both placeholder `data-image` attributes stay in `projects.html` until replaced by real screenshots (optionally paired with a `data-placeholder="true"` attribute if 404 requests should be suppressed in the interim).
    *   **Target remediation**: Self-host `gsap.min.js` (`3.12.5`, ~72 KB raw / ~26.8 KB gzipped) locally (for example `vendor/gsap.min.js`) loaded with `defer` instead of calling `cdnjs.cloudflare.com`; keep the placeholder `data-image` paths in `projects.html` until screenshots are supplied; compress/resize `photo/me.png` (and optionally convert large PNGs to WebP); add explicit `width`/`height` and `decoding="async"` (plus `loading="lazy"` for below-the-fold images); and add `preconnect` hints for Google Fonts.

## Alternatives Considered

### Alternative A: Static-Site Generator or Frontend Framework (Astro, Eleventy, Vite, or React)

*   **Pros**: Eliminates duplicated `.topbar` and `<footer>` markup across HTML pages and automates image compression and asset bundling.
*   **Cons**: Introduces Node.js build tooling, npm dependencies, and a compilation step before deployment.
*   **Reason for Rejection**: Rejected by author: The project must remain purely HTML, CSS, and vanilla JavaScript with zero build tools or framework dependencies per project instructions.

### Alternative B: Replace GSAP with Browser-Native Web Animations API (`element.animate`)

*   **Pros**: Removes ~72 KB of vendored JS and eliminates all third-party animation library code.
*   **Cons**: Standard `ease-in-out` approximates rather than matches GSAP's `power1.inOut` curve and lacks GSAP plugin compatibility if animations expand later.
*   **Reason for Rejection**: Rejected by author: Selected local self-hosting of `gsap.min.js` to keep exact GSAP behavior and offline reliability without CDN dependence.

### Alternative C: Keep `cdnjs` GSAP CDN Script Tag (with `defer` and SRI `integrity`)

*   **Pros**: Zero extra vendor files committed to the repository.
*   **Cons**: Remains vulnerable to offline failures, CDN latency, or network/content blockers targeting `cdnjs.cloudflare.com`.
*   **Reason for Rejection**: Rejected by author: Selected local self-hosting of `gsap.min.js` to remove the external CDN runtime dependency.

### Alternative D: Remove Placeholder `data-image` Attributes (`na.png`, `project2.png`)

*   **Pros**: Prevents 404 console/network errors when clicking the two incomplete cards in `projects.html` by immediately hitting `script.js`'s `"No image yet"` branch.
*   **Cons**: Removes the planned target filenames from `projects.html` markup while screenshots are still pending.
*   **Reason for Rejection**: Rejected by author: Keep the placeholder `data-image` attributes in `projects.html` until the final screenshots are added.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Security & Third-Party Origins**: Moving GSAP `3.12.5` from `cdnjs.cloudflare.com` to local `vendor/gsap.min.js` eliminates third-party JavaScript execution on `index.html`. External origins are reduced strictly to Google Fonts stylesheets (`fonts.googleapis.com` / `fonts.gstatic.com`).
*   **Performance & Payload**: Resizing and compressing `photo/me.png` (currently `3,420,067` bytes) to 2x display size alongside `decoding="async"` and explicit image dimensions targets a multi-megabyte reduction on `index.html` initial load and prevents layout shifts. Self-hosting `gsap.min.js` adds `~72 KB` raw (`~26.8 KB` gzipped) locally while keeping `defer` non-blocking.
*   **Rollback**: All remediations modify static files tracked in Git (`git checkout` / `git revert` restores prior behavior with no database migrations or state cleanup).

--------------------------------------------------------------------------------

## Implementation Outcome

The original findings and implementation plan below describe the pre-remediation site. The focused remediation is now implemented with these decisions:

*   `index.html` and `projects.html` each expose one `<main>` landmark, one descriptive `<h1>`, a unique title, and a meta description. Canonical and Open Graph URLs remain deferred until a production domain is known.
*   GSAP 3.12.5 and the existing Cinzel/Spectral font subsets are self-hosted under `vendor/`; the font OFL licenses are included. No Google Fonts or cdnjs requests are required at runtime.
*   `photo/me.png` retains its existing path and is resized to `610x813` (661,894 bytes, down from 3,420,067 bytes). Static page images have dimensions and asynchronous decoding hints.
*   Incomplete screenshot paths are retained as `data-planned-image` metadata, not active image sources. The existing `"No image yet"` modal fallback handles these cards without a new JavaScript flag or 404 request.
*   Back-to-top event binding, card focus indicators, reduced-motion handling (including smooth scrolling and modal animation), unused routing styles, and duplicate mobile rules have been addressed.
*   The undefined EGM contract-verification/bootstrap step was not run; `README.md` was left unchanged.

Verification completed with `node --check script.js`, `git diff --check`, static HTML/image/link checks, and browser validation at desktop, tablet, and mobile widths. The browser checks confirmed no horizontal overflow, local font and GSAP loading, reduced-motion behavior, back-to-top operation, modal focus restoration, and placeholder cards without missing-image requests. No automated test runner is configured.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. `../../vendor/gsap.min.js` (Create)

*   **Type / Scope**: Local third-party JavaScript library (`GSAP 3.12.5`).
*   **Proposed Changes**: Commit the minified GSAP `3.12.5` build locally so `index.html` retains identical `.bg-effect` SVG stroke animations offline without requesting `cdnjs.cloudflare.com`.

#### 2. `../../photo/me.png` (Modify)

*   **Type / Scope**: Static image asset.
*   **Proposed Changes**: Resize and re-compress `photo/me.png` from `3,420,067` bytes to ~`610x814` px (2x the `.id` card display container width of `305px` at `3:4` aspect ratio) to reduce initial page weight on `index.html` while keeping the `photo/me.png` path intact.

#### 3. `../../index.html` (Modify)

*   **Type / Scope**: Home page HTML entry point.
*   **Proposed Changes**:
    *   **SEO & Head**: Update `<title>` from `Portfolio` to `John Cedrick Macario (itzran) | Developer Portfolio`; add `<meta name="description">`, `og:title`, `og:description`, and `og:type`; add `<link rel="preconnect">` hints for `https://fonts.googleapis.com` and `https://fonts.gstatic.com` (`crossorigin`).
    *   **Navigation & Controls**: Add `aria-current="page"` on the Home link (`href="index.html"`), and remove inline `onclick="topFunction()"` from `#myBtn`.
    *   **Landmarks & Headings**: Consolidate the four `<main class="frame">` elements into a single `<main>` landmark wrapping the page content, changing individual cards to `<div class="frame">` / `<article class="frame">`. Replace `<h1>________________</h1>` with a descriptive heading, change `#bottomsection` card headings from `<h1>` to `<h2>` and `<h4 class="4bold">` to `<h3>`, fix `<p class="4bold">` to `<p class="lead">`, and update `photo/me.png` `alt="pic"` to descriptive alt text.
    *   **Asset Loading**: Add `width`, `height`, and `decoding="async"` to `<img>` tags (plus `loading="lazy"` on below-the-fold marquee icons), and replace the `cdnjs` `<script>` with `<script defer src="vendor/gsap.min.js"></script>` and `<script defer src="script.js"></script>`.

#### 4. `../../projects.html` (Modify)

*   **Type / Scope**: Projects page HTML entry point.
*   **Proposed Changes**:
    *   **SEO & Head**: Add `<meta name="description">`, `og:title`, `og:description`, `og:type`, and Google Fonts `preconnect` hints.
    *   **Accessibility & Semantics**: Add `type="button"` and remove inline `onclick="topFunction()"` on `#myBtn`. Add `width`, `height`, and `decoding="async"` to the featured `receptionist_patient.png` `<img>`.
    *   **Placeholders & Scripts**: Keep `data-image="photo/hospitalphoto/na.png"` and `data-image="photo/project2.png"` as placeholders per author decision, add `data-placeholder="true"` on those two cards so `script.js` suppresses 404 requests until screenshots are supplied, and add `defer` to `<script src="script.js"></script>`.

#### 5. `../../style.css` (Modify)

*   **Type / Scope**: Shared stylesheet.
*   **Proposed Changes**:
    *   **Accessibility & Focus**: Remove `outline: none` from `#myBtn` so `button:focus-visible` displays the teal focus ring; set an explicit dark background on `#myBtn`; add `.pd-card:focus-visible` (`outline: 2px solid var(--teal); outline-offset: 3px;`) and `cursor: pointer` on `.pd-card`.
    *   **Reduced Motion**: Wrap `.skills-track` animation and `.pd-modal[open]` pop animation in `@media (prefers-reduced-motion: no-preference)` (matching the existing `.id` sway guard).
    *   **Dead Code & Breakpoints**: Remove unused `.tabs`, `.tabs button`, `.stage.wide`, and both duplicate `@media (min-width: 1151px)` blocks for `#work`. Merge the two `@media (max-width: 700px)` blocks into one, keeping a single `.projects-detail` margin and removing the duplicate `.bottompage` margin rules.

#### 6. `../../script.js` (Modify)

*   **Type / Scope**: Shared client-side JavaScript controller.
*   **Proposed Changes**:
    *   **Dead Code Removal**: Remove the unused `[data-nav-tab]` / `#work` click handler.
    *   **Event Binding**: Bind `topFunction` via `myButton.addEventListener("click", topFunction)` (guarded by `if (myButton)`) instead of relying on inline `onclick`.
    *   **Placeholder Guard**: In `openModal`, check `card.dataset.placeholder === "true"` before creating an `<img>` so placeholder cards render `"No image yet"` without emitting 404 requests while keeping `data-image` paths in markup.

#### 7. `../../README.md` (Modify)

*   **Type / Scope**: Repository Root Blueprint contract.
*   **Proposed Changes**: Re-run contract verification (or `/egm:egm-bootstrap`) after remediation edits so documented `[file:symbol_or_flag]` citations reflect the removed `[data-nav-tab]` handler, `vendor/gsap.min.js`, updated landmarks, and event bindings.

### Verification Plan

*   **Compilation/Build**: None (static HTML/CSS/JS; verify zero build/bundling steps required).
*   **Unit Tests**: None (no JS test runner configured).
*   **Static Analysis & Linting**: Run W3C HTML/CSS validation (or check zero duplicate selectors/media rules and zero broken relative `src`/`href` paths excluding intentional `data-placeholder="true"` cards).
*   **E2E/Integration (Manual Browser Verification over Local HTTP Server)**:
    *   Load `index.html` and `projects.html` across desktop (`>1150px`), mid (`1101–1150px`), tablet (`701–1100px`), and mobile (`<=700px`) viewports with zero horizontal overflow.
    *   Verify DevTools Network tab shows zero requests to `cdnjs.cloudflare.com`, `vendor/gsap.min.js` returns HTTP `200`, `photo/me.png` is substantially smaller than `3.42 MB`, and opening placeholder cards shows `"No image yet"` with zero `404` errors.
    *   Verify keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`, `ArrowLeft`, `ArrowRight`) shows visible `:focus-visible` outlines on `.nav-links`, `.pd-shot[data-gallery]`, `.pd-card`, and `#myBtn`, and verify `prefers-reduced-motion: reduce` stops `.id` sway, `.skills-track` marquee, and `.bg-effect` GSAP animations.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
