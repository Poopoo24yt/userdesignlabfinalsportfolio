// gallery.js — screenshot viewer on case study pages.
// The hero button carries data-gallery="a.png, b.png, ..." and data-title.

(function () {
  const trigger = document.querySelector("[data-gallery]");
  const dialog = document.getElementById("gallery-dialog");
  if (!trigger || !dialog) return;

  const image = dialog.querySelector(".gallery__img");
  const count = dialog.querySelector(".gallery__count");
  const previous = dialog.querySelector("[data-prev]");
  const next = dialog.querySelector("[data-next]");
  const close = dialog.querySelector("[data-close]");
  if (!image || !count || !previous || !next || !close) return;

  const title = trigger.dataset.title || "Project";
  const pictures = trigger.dataset.gallery
    .split(",")
    .map(function (p) { return p.trim(); })
    .filter(Boolean);
  if (!pictures.length) return;

  let index = 0;

  function show(i) {
    index = (i + pictures.length) % pictures.length;
    image.src = pictures[index];
    image.alt = title + " screenshot " + (index + 1) + " of " + pictures.length;
    count.textContent = index + 1 + " / " + pictures.length;
  }

  function open() {
    show(0);
    previous.hidden = next.hidden = pictures.length < 2;
    dialog.showModal();
    document.body.style.overflow = "hidden";
  }

  trigger.addEventListener("click", open);
  previous.addEventListener("click", function () { show(index - 1); });
  next.addEventListener("click", function () { show(index + 1); });
  close.addEventListener("click", function () { dialog.close(); });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  // click on the backdrop closes
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    document.body.style.overflow = "";
    trigger.focus();
  });
})();
