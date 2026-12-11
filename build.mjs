// build.mjs — tiny static page builder. No dependencies. Needs Node 18+.
//
//   node build.mjs
//
// 1. Every .html file in src/ is built to the project root (same path),
//    with shared partials filled in.
// 2. One case study page per entry in data/projects.json is built to
//    projects/<slug>.html, using templates/case-study.html.
// Commit the generated files and host the folder as-is.
//
// Placeholders available in src/ pages:
//   <!--@head-->          shared <head> tags (CSS, fonts, JS)
//   <!--@header-->        skip link + navbar
//   <!--@footer-->        footer + back-to-top button
//   <!--@bg-effect-->     animated background SVG (home only)
//   <!--@featured-->      cards for projects marked "featured": true
//   <!--@project-grid-->  cards for every project
//   <!--@filters-->       category filter chips
//   {{root}}              path back to the site root ("./" or "../")
//   {{year}}              current year

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { projectCard, filterChips, caseStudyContent, esc } from "./templates/components.mjs";

const SRC = "src";
const PARTIALS = "templates/partials";

const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const partial = (name) => read(path.join(PARTIALS, `${name}.html`)).trimEnd();

const projects = JSON.parse(read("data/projects.json"));

const blocks = {
  "<!--@head-->": partial("head"),
  "<!--@header-->": partial("header"),
  "<!--@footer-->": partial("footer"),
  "<!--@bg-effect-->": partial("bg-effect"),
  "<!--@featured-->": projects.filter((p) => p.featured).map(projectCard).join("\n            "),
  "<!--@project-grid-->": projects.map(projectCard).join("\n          "),
  "<!--@filters-->": filterChips(projects),
};

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// which nav item is "current" for a given output path
function navKey(rel) {
  if (rel === "index.html") return "home";
  if (rel === "projects.html" || rel.startsWith("projects/")) return "projects";
  return null;
}

function render(rel, source) {
  const depth = rel.split("/").length - 1;
  const root = depth === 0 ? "./" : "../".repeat(depth);
  const key = navKey(rel);

  let html = source;
  for (const [marker, value] of Object.entries(blocks)) {
    html = html.replaceAll(marker, () => value);
  }
  html = html.replaceAll("{{root}}", root).replaceAll("{{year}}", String(new Date().getFullYear()));

  if (key) {
    html = html.replace(`data-nav="${key}"`, `data-nav="${key}" aria-current="page"`);
  }
  return html;
}

function write(rel, html) {
  mkdirSync(path.dirname(rel) || ".", { recursive: true });
  writeFileSync(rel, html);
  console.log(`built ${rel}`);
}

// 1. pages in src/
for (const file of walk(SRC).filter((f) => f.endsWith(".html"))) {
  const rel = path.relative(SRC, file).split(path.sep).join("/");
  write(rel, render(rel, read(file)));
}

// 2. one case study per project
const shell = read("templates/case-study.html");

projects.forEach((p, index) => {
  const source = shell
    .replaceAll("{{title}}", esc(p.title))
    .replaceAll("{{summary}}", esc(p.summary))
    .replace("{{content}}", () => caseStudyContent(p, index, projects))
    .replace("{{scripts}}", p.gallery?.length ? '<script defer src="{{root}}js/gallery.js"></script>' : "");
  write(`projects/${p.slug}.html`, render(`projects/${p.slug}.html`, source));
});

// 3. report what still needs writing
const gaps = [];
for (const p of projects) {
  const missing = [];
  if (!p.role) missing.push("role");
  if (!p.timeline) missing.push("timeline");
  if (!p.problem) missing.push("problem");
  if (!p.lessons) missing.push("lessons");
  if (!p.features?.length) missing.push("features");
  if (!p.image) missing.push("image");
  if (!p.links?.demo) missing.push("demo link");
  if (!p.links?.github) missing.push("github link");
  if (missing.length) gaps.push(`  ${p.slug}: ${missing.join(", ")}`);
}
if (gaps.length) {
  console.log("\nOptional details still empty in data/projects.json (sections/buttons are hidden until filled):");
  console.log(gaps.join("\n"));
}
