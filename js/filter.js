// filter.js — category filter on the projects archive.
// Works on any element list: cards carry data-category, chips carry data-filter.

(function () {
  const chips = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-category]");
  const status = document.getElementById("filter-status");

  if (!chips.length || !cards.length) return;

  function apply(filter) {
    let shown = 0;

    cards.forEach(function (card) {
      const match = filter === "all" || card.dataset.category === filter;
      card.hidden = !match;
      if (match) shown += 1;
    });

    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.dataset.filter === filter));
    });

    if (status) {
      status.textContent =
        shown + (shown === 1 ? " project" : " projects");
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      apply(chip.dataset.filter);
    });
  });

  apply("all");
})();
