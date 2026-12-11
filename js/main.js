// main.js — behavior shared by every page: mobile navigation + back-to-top.

(function () {
  // ---------- mobile navigation ----------
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  if (toggle && nav) {
    const setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // close after choosing a link, on Escape, or on a click outside
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".site-header")) setOpen(false);
    });

    window
      .matchMedia("(min-width: 721px)")
      .addEventListener("change", function () {
        setOpen(false);
      });
  }

  // ---------- back to top ----------
  const topButton = document.querySelector(".to-top");

  if (topButton) {
    const update = function () {
      topButton.classList.toggle("is-visible", window.scrollY > 400);
    };

    window.addEventListener("scroll", update, { passive: true });
    update();

    topButton.addEventListener("click", function () {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }
})();
