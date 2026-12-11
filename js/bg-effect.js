// bg-effect.js — animated circuit lines behind the home page.
// Needs vendor/gsap.min.js loaded first. Without GSAP, or with reduced
// motion, the lines are shown static.

(function () {
  const svg = document.querySelector(".bg-effect");
  if (!svg) return;

  const show = function () {
    svg.classList.add("is-ready");
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const defs = svg.querySelector("defs");

  if (typeof gsap === "undefined" || reduceMotion || !defs) {
    show();
    return;
  }

  const xmlns = "http://www.w3.org/2000/svg";

  svg.querySelectorAll("path").forEach(function (path, index) {
    const clone = path.cloneNode();
    clone.setAttribute("stroke-dasharray", "");

    const mask = document.createElementNS(xmlns, "mask");
    mask.setAttribute("id", "path-mask-" + index);
    mask.appendChild(clone);
    defs.appendChild(mask);

    path.setAttribute("mask", "url(#path-mask-" + index + ")");

    const length = clone.getTotalLength();

    gsap.set(clone, { strokeDasharray: length, strokeDashoffset: length });

    gsap.to(clone, {
      duration: 10,
      delay: index * 0.1,
      repeat: -1,
      strokeDashoffset: length * 3,
      ease: "power1.inOut",
    });

    gsap.to(path, {
      duration: 10,
      repeat: -1,
      strokeDashoffset: length * 0.4,
      ease: "none",
    });
  });

  show();
})();
