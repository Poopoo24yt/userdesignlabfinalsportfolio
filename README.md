# itzran portfolio

Plain HTML, CSS and JS. No framework. Node 18+ is only needed to rebuild pages.

## Editing

| To change…                         | Edit…                                              | Then run        |
| ---------------------------------- | -------------------------------------------------- | --------------- |
| Colors, fonts, spacing, radii      | `css/tokens.css`                                   | nothing         |
| Navbar, footer, shared `<head>`    | `templates/partials/*.html`                        | `node build.mjs`|
| Home or Projects page text         | `src/index.html`, `src/projects.html`              | `node build.mjs`|
| A project (card + case study page) | `data/projects.json`                               | `node build.mjs`|
| Case study layout                  | `templates/components.mjs`, `templates/case-study.html` | `node build.mjs`|

`node build.mjs` writes `index.html`, `projects.html` and `projects/<slug>.html`
in the project root. Do not edit those files by hand; edit the sources above.

## Adding a project

Add an object to `data/projects.json` (copy an existing one). Leave `problem`,
`lessons`, `role`, `timeline` or the `links` empty and that part is simply
hidden. Set `"featured": true` to show it on the home page.

## Folders

    css/        tokens.css · base.css · components.css · pages.css
    js/         main.js (nav, back-to-top) · filter.js · gallery.js · bg-effect.js
    data/       projects.json
    src/        page sources (home, projects, styleguide)
    templates/  shared partials and case study template
    vendor/     fonts, gsap.min.js
    photo/      your images (unchanged)

## Retired after migration

`style.css` and `script.js` in the root are no longer used by any page. Keep
them until you've checked the new site, then delete them.

