# userdesignlabfinalsportfolio Blueprint

## System Overview

Static multi-page portfolio website with two HTML entry points—`index.html` (profile, contact links, skills marquee, animated SVG background, and about sections) and `projects.html` (featured project gallery and project cards backed by native `<dialog>` modals)—sharing `style.css` and `script.js`. There is no package manifest, build step, or local backend; `script.js` has no module imports or exports and attaches DOM controllers directly to document elements.

## Local Interface & Invariants

### Interface
- `[index.html:document]` Main portfolio HTML entry point loading Google Fonts, `style.css`, external GSAP `3.12.5` (`cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js`), and `script.js`.
- `[index.html:nav.navbar]` Primary navigation links targeting `index.html`, `#bottomsection`, and `projects.html`.
- `[index.html:svg.bg-effect]` Inline decorative SVG containing `<defs>` and `<path>` elements consumed by the background animation IIFE in `script.js`.
- `[index.html:#myBtn]` Button element invoking global `onclick="topFunction()"`.
- `[projects.html:document]` Projects HTML entry point loading Google Fonts, `style.css`, and `script.js`.
- `[projects.html:nav.navbar]` Primary navigation links targeting `index.html`, `index.html#bottomsection`, and `projects.html` (with `aria-current="page"`).
- `[projects.html:.pd-shot[data-gallery]]` Keyboard-accessible trigger (`tabindex="0"`, `role="button"`) providing comma-separated image paths in `data-gallery` for `#gallery-modal`.
- `[projects.html:.pd-card]` Project card articles carrying `data-image` attributes, `<h3>` titles, `<p>` summaries, and `.pd-tags` lists consumed by `#pd-modal`.
- `[projects.html:#pd-modal]` Native `<dialog>` element exposing `.pd-modal-close`, `.pd-modal-shot`, `#pd-modal-title`, `.pd-modal-text`, `.pd-tags`, and `.pd-links` slots.
- `[projects.html:#gallery-modal]` Native `<dialog>` element exposing `.pd-modal-close`, `.gallery-img`, `.prev`, `.next`, and `.gallery-count` slots.
- `[projects.html:#myBtn]` Button element invoking global `onclick="topFunction()"`.
- `[script.js:myButton]` Top-level constant referencing `document.getElementById("myBtn")`.
- `[script.js:scrollFunction]` Top-level function registered as a passive `window` `"scroll"` listener.
- `[script.js:topFunction]` Global function invoked by inline `onclick="topFunction()"` attributes in `index.html` and `projects.html`.
- `[script.js:[data-nav-tab]]` Top-level click listener querying `[data-nav-tab]` elements and handling `dataset.navTab` values `"about"` and `"work"` (`#work`); no matching elements exist in `index.html` or `projects.html`.

### Invariants
- `[script.js:bg-effect-iife]` Background SVG animation exits early if `.bg-effect` is missing, `typeof gsap === "undefined"`, `prefers-reduced-motion: reduce` matches, or `<defs>` is missing inside `.bg-effect`.
- `[script.js:scrollFunction]` Guards against null `myButton` (`if (!myButton) return`) and displays `#myBtn` strictly when `document.body.scrollTop > 20 || document.documentElement.scrollTop > 20`.
- `[script.js:pd-modal-iife]` Project popup controller exits early unless `#pd-modal` and all required descendants (`.pd-modal-shot`, `#pd-modal-title`, `.pd-modal-text`, `.pd-tags`, `.pd-links`) are present.
- `[script.js:openModal]` Clicks inside a descendant `<a>` element on a `.pd-card` do not open `#pd-modal` (`if (event.target.closest("a")) return`); keyboard activation only triggers on `"Enter"` or `" "`; missing `data-image` renders `"No image yet"` and image load errors display `"Image unavailable"`.
- `[script.js:gallery-iife]` Gallery controller exits early unless `.pd-shot[data-gallery]`, `#gallery-modal`, `.gallery-img`, `.gallery-count`, `.prev`, `.next`, and `.pd-modal-close` exist and `data-gallery` yields at least one non-empty trimmed path.
- `[script.js:showPicture]` Gallery index wraps modulo `pictures.length` via `(index + pictures.length) % pictures.length`.
- `[script.js:openGallery]` Previous/next buttons (`.prev`, `.next`) are hidden whenever `pictures.length <= 1`.
- `[script.js:modal-close]` Both `#pd-modal` and `#gallery-modal` lock `document.body.style.overflow` to `"hidden"` on open, clear it to `""` on `"close"`, and restore focus to `lastTrigger` if set.

### Side Effects
- `[script.js:[data-nav-tab]]` Calls `event.preventDefault()`, smoothly scrolls window to `top: 0` for `"about"`, or sets `work.hidden = false` and calls `work.scrollIntoView({ behavior: "smooth", block: "center" })` for `"work"`.
- `[script.js:bg-effect-iife]` Clones each `<path>` in `.bg-effect`, clears `stroke-dasharray` on the clone, appends `<mask id="path-mask-{index}">` elements to `<defs>`, sets `mask` attributes on original paths, starts infinite (`repeat: -1`) `gsap.to` tweens on `strokeDashoffset`, and sets `svg.style.opacity = "1"`.
- `[script.js:scrollFunction]` Attaches a passive `"scroll"` listener to `window` that mutates `myButton.style.display` between `"block"` and `"none"`.
- `[script.js:topFunction]` Scrolls window smoothly to `{ top: 0, behavior: "smooth" }`.
- `[script.js:pd-modal-iife]` Mutates every `.pd-card` in the DOM by setting `tabindex="0"` and `role="button"` and binding `"click"` and `"keydown"` listeners.
- `[script.js:openModal]` Replaces `.pd-modal-shot` children with a newly created `<img>` or text, populates `#pd-modal-title`, `.pd-modal-text`, `.pd-tags.innerHTML`, and `.pd-links.innerHTML`, opens `#pd-modal` via `modal.showModal()`, and mutates `document.body.style.overflow`.
- `[script.js:openGallery]` Mutates `.gallery-img` (`src`, `alt`), `.gallery-count` (`textContent`), `.prev.hidden`, and `.next.hidden`, opens `#gallery-modal` via `modal.showModal()`, mutates `document.body.style.overflow`, and binds click/`ArrowLeft`/`ArrowRight`/`close` handlers.
- `[index.html:photo/me.png]` Inline `onerror` handler sets `this.style.display = 'none'` if the profile photo fails to load.
- `[index.html:head/script]` Issues external network requests to `fonts.googleapis.com` and `cdnjs.cloudflare.com` (GSAP `3.12.5`); `[projects.html:head]` requests `fonts.googleapis.com`.

## Subdirectories & System Boundaries

- `photo` (and nested `photo/hospitalphoto`): Static `.png` image asset directories only; pruned from contract generation because they contain no source code or code-containing subdirectories.

## Global Invariants

- `[script.js:bg-effect-iife]`, `[script.js:scrollFunction]`, `[script.js:pd-modal-iife]`, `[script.js:gallery-iife]`: Because `index.html` and `projects.html` share a single `script.js` bundle, every page-specific controller guards on required DOM elements before initializing or mutating DOM state.
- `[script.js:modal-close]`: Native `<dialog>` modals on `projects.html` enforce body scroll locking (`overflow = "hidden"`) while open and clean restoration on close.

## Global Side Effects

- `[index.html:head/script]`, `[projects.html:head]`: Browser runtime loads external stylesheets and scripts from `fonts.googleapis.com` and `cdnjs.cloudflare.com`.
- `[script.js:scrollFunction]`, `[script.js:pd-modal-iife]`, `[script.js:openModal]`, `[script.js:openGallery]`: Client-side DOM and `document.body.style.overflow` mutations across loaded pages.

## System Verification

- Run: `<test-command>` (No automated test runner or package manifest exists in this repository; verify manually in a browser over a static HTTP server.)
