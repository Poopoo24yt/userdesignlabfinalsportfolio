// components.mjs — HTML builders for project cards, filters and case studies.
// Every page that shows a project uses these, so the markup stays identical.
// "{{root}}" is replaced by build.mjs with the right path for each page.

export const CATEGORIES = {
  web: "Web",
  mobile: "Mobile",
  desktop: "Desktop",
  bot: "Bots",
};

export const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const ICON_EXTERNAL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

const paragraphs = (text) =>
  String(text)
    .split(/\n\s*\n/)
    .map((p) => `<p>${esc(p.trim())}</p>`)
    .join("\n              ");

export const tagList = (tags) =>
  `<ul class="tags">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul>`;

// ---- project card (home, archive) ----------------------------------------

export function projectCard(p) {
  const media = p.image
    ? `<div class="project-card__media"><img src="{{root}}${esc(p.image)}" alt="" loading="lazy" decoding="async" /></div>`
    : `<div class="project-card__media" aria-hidden="true"></div>`;

  return `<article class="card project-card" data-category="${esc(p.category)}">
              ${media}
              <div class="project-card__body">
                <p class="project-card__meta">${esc(CATEGORIES[p.category] ?? p.category)}</p>
                <h3 class="project-card__title"><a class="project-card__link" href="{{root}}projects/${esc(p.slug)}.html">${esc(p.title)}</a></h3>
                <p class="project-card__summary">${esc(p.summary)}</p>
                ${tagList(p.tags)}
              </div>
            </article>`;
}

// ---- filter chips (archive) ----------------------------------------------

export function filterChips(projects) {
  const used = Object.keys(CATEGORIES).filter((key) =>
    projects.some((p) => p.category === key)
  );

  const chip = (key, label) =>
    `<button class="chip" type="button" data-filter="${key}" aria-pressed="${key === "all"}">${label}</button>`;

  return [chip("all", "All"), ...used.map((key) => chip(key, CATEGORIES[key]))].join(
    "\n          "
  );
}

// ---- case study ----------------------------------------------------------

function metaRow(label, valueHtml) {
  return valueHtml ? `<div><dt>${label}</dt><dd>${valueHtml}</dd></div>` : "";
}

function section(id, heading, bodyHtml) {
  if (!bodyHtml) return "";
  return `
      <section class="cs-section" id="${id}" aria-labelledby="${id}-title">
        <div class="container cs-section__inner">
          <h2 id="${id}-title">${heading}</h2>
          <div class="cs-section__body">${bodyHtml}</div>
        </div>
      </section>`;
}

export function caseStudyContent(p, index, all) {
  const prev = all[(index - 1 + all.length) % all.length];
  const next = all[(index + 1) % all.length];
  const hasGallery = p.gallery?.length > 0;

  const actions = [
    p.links?.demo
      ? `<a class="btn btn--primary" href="${esc(p.links.demo)}" target="_blank" rel="noopener noreferrer">Live demo ${ICON_EXTERNAL}</a>`
      : "",
    p.links?.github
      ? `<a class="btn" href="${esc(p.links.github)}" target="_blank" rel="noopener noreferrer">View on GitHub ${ICON_EXTERNAL}</a>`
      : "",
  ].join("");

  const hero = !p.image
    ? ""
    : hasGallery
    ? `<div class="container cs-hero-wrap">
        <button class="cs-hero cs-hero--button" type="button" data-gallery="${p.gallery.map((g) => `{{root}}${esc(g)}`).join(", ")}" data-title="${esc(p.title)}" aria-label="Open ${p.gallery.length} screenshots of ${esc(p.title)}">
          <img src="{{root}}${esc(p.image)}" alt="${esc(p.title)} preview" decoding="async" />
          <span class="cs-hero__badge">View ${p.gallery.length} screenshots</span>
        </button>
      </div>`
    : `<div class="container cs-hero-wrap">
        <figure class="cs-hero">
          <img src="{{root}}${esc(p.image)}" alt="${esc(p.title)} preview" decoding="async" />
        </figure>
      </div>`;

  const features = p.features?.length
    ? `<ul class="feature-list">${p.features
        .map(
          (f) =>
            `<li><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></li>`
        )
        .join("")}</ul>`
    : "";

  const gallery = hasGallery
    ? `
    <dialog class="dialog gallery" id="gallery-dialog" aria-label="${esc(p.title)} screenshots">
      <button class="icon-btn gallery__close" type="button" data-close aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      <div class="gallery__stage">
        <button class="icon-btn gallery__nav gallery__nav--prev" type="button" data-prev aria-label="Previous screenshot">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>
        </button>
        <img class="gallery__img" alt="" />
        <button class="icon-btn gallery__nav gallery__nav--next" type="button" data-next aria-label="Next screenshot">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </button>
      </div>
      <p class="gallery__count" aria-live="polite"></p>
    </dialog>`
    : "";

  return `
    <main id="main">
      <article>
        <header class="cs-head">
          <div class="container">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a href="{{root}}projects.html">Projects</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">${esc(p.title)}</span>
            </nav>
            <div class="cs-head__grid">
              <div>
                <h1>${esc(p.title)}</h1>
                <p class="lead">${esc(p.summary)}</p>
                ${actions ? `<div class="btn-row">${actions}</div>` : ""}
              </div>
              <dl class="cs-meta panel">
                ${metaRow("Role", esc(p.role))}
                ${metaRow("Timeline", esc(p.timeline))}
                ${metaRow("Type", esc(CATEGORIES[p.category] ?? p.category))}
                ${metaRow("Stack", tagList(p.tags))}
              </dl>
            </div>
          </div>
        </header>

        ${hero}
${section("problem", "The problem", p.problem && `<div class="prose">${paragraphs(p.problem)}</div>`)}
${section("approach", "The approach", p.approach && `<div class="prose">${paragraphs(p.approach)}</div>`)}
${section("features", "Key features", features)}
${section("lessons", "Lessons and outcome", p.lessons && `<div class="prose">${paragraphs(p.lessons)}</div>`)}

        <nav class="container cs-pager" aria-label="More projects">
          <div class="pager">
            <a class="card pager__link" href="{{root}}projects/${esc(prev.slug)}.html" rel="prev">
              <span class="pager__label">Previous project</span>
              <span class="pager__title">${esc(prev.title)}</span>
            </a>
            <a class="card pager__link pager__link--next" href="{{root}}projects/${esc(next.slug)}.html" rel="next">
              <span class="pager__label">Next project</span>
              <span class="pager__title">${esc(next.title)}</span>
            </a>
          </div>
        </nav>
      </article>
    </main>
${gallery}`;
}
