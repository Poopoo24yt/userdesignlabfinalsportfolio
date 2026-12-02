// ---------- for tabs ----------
function showTab(name) {
  document.querySelectorAll(".tabs button").forEach(function (x) {
    x.setAttribute("aria-selected", x.dataset.t === name);
  });
  document.getElementById("about").hidden = name !== "about";
  document.getElementById("work").hidden = name !== "work";
  document.querySelector(".stage").classList.toggle("wide", name === "work");
}

// the tab buttons inside the panel
document.querySelectorAll(".tabs button").forEach(function (b) {
  b.addEventListener("click", function () {
    showTab(b.dataset.t);
  });
});

// the links in the navigation bar that switch tabs
document.querySelectorAll("[data-nav-tab]").forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    const tab = link.dataset.navTab;
    showTab(tab);

    if (tab === "about") {
      window.scrollTo({ top: 0, behavior: "smooth" });   // Home: back to the first frame
    } else {
      document
        .querySelector(".herodivider")
        .scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
});

// ---------- bg animation ----------
(function () {
  const svg = document.querySelector(".bg-effect");
  if (!svg) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // motion related stuff
  if (typeof gsap === "undefined" || reduceMotion) {
    svg.style.opacity = 1;
    return;
  }

  const paths = svg.querySelectorAll("path");
  const defs = svg.querySelector("defs");
  const xmlns = "http://www.w3.org/2000/svg";

  paths.forEach((p, i) => {
    const clone = p.cloneNode();
    clone.setAttribute("stroke-dasharray", "");

    const mask = document.createElementNS(xmlns, "mask");
    mask.setAttribute("id", `id-${i}`);
    mask.appendChild(clone);
    defs.appendChild(mask);
    p.setAttribute("mask", `url(#id-${i})`);

    const len = clone.getTotalLength();

    gsap.set(clone, { strokeDasharray: len, strokeDashoffset: len });

    gsap.to(clone, {
      duration: 10,
      delay: i * 0.1,
      repeat: -1,
      strokeDashoffset: len * 3,
      ease: "power1.inOut",
    });

    gsap.to(p, {
      duration: 10,
      repeat: -1,
      strokeDashoffset: len * 0.4,
      ease: "none",
    });
  });

  svg.style.opacity = 1;
})();

// Get the button:
let mybutton = document.getElementById("myBtn");

// When the user scrolls down 20px from the top of the document, show the button
window.onscroll = function() {scrollFunction()};

function scrollFunction() {
  if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
    mybutton.style.display = "block";
  } else {
    mybutton.style.display = "none";
  }
}

// When the user clicks on the button, scroll to the top of the document
function topFunction() {
  document.body.scrollTop = 0; // For Safari
  document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
} 

// ---------- project popup ----------
(function () {
  const modal = document.getElementById("pd-modal");
  if (!modal) return;

  const shot = modal.querySelector(".pd-modal-shot");
  const title = modal.querySelector("#pd-modal-title");
  const text = modal.querySelector(".pd-modal-text");
  const tags = modal.querySelector(".pd-tags");
  const links = modal.querySelector(".pd-links");

  function openModal(card) {
    shot.innerHTML = "";
      if (card.dataset.image) {
        const big = document.createElement("img");
        big.src = card.dataset.image;
        big.alt = card.querySelector("h3").textContent + " screenshot";
        shot.appendChild(big);
      } else {
        shot.textContent = "No image yet";
      }

    title.textContent = card.querySelector("h3").textContent;
    // longer text from data-details if you add it, otherwise the card's text
    text.textContent =
      card.dataset.details || card.querySelector("p").textContent;
    tags.innerHTML = card.querySelector(".pd-tags")?.innerHTML || "";
    links.innerHTML = card.querySelector(".pd-links")?.innerHTML || "";

    modal.showModal();
    document.body.style.overflow = "hidden"; // lock page scroll
  }

  document.querySelectorAll(".pd-card").forEach(function (card) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return; // let real links work normally
      openModal(card);
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  // X button
  modal.querySelector(".pd-modal-close").addEventListener("click", function () {
    modal.close();
  });

  // click on the dark backdrop (the <dialog> itself, not its content)
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.close();
  });

  // runs for X, backdrop, and the Esc key
  modal.addEventListener("close", function () {
    document.body.style.overflow = "";
  });
})();

// ---------- featured project gallery ----------
(function () {
  const trigger = document.querySelector(".pd-shot[data-gallery]");
  const modal = document.getElementById("gallery-modal");
  if (!trigger || !modal) return;

  const pics = trigger.dataset.gallery
    .split(",")
    .map(function (s) { return s.trim(); })
    .filter(Boolean);
  const img = modal.querySelector(".gallery-img");
  const count = modal.querySelector(".gallery-count");
  const prev = modal.querySelector(".prev");
  const next = modal.querySelector(".next");
  let i = 0;

  function show(n) {
    i = (n + pics.length) % pics.length; // wraps around at both ends
    img.src = pics[i];
    img.alt = "Project picture " + (i + 1) + " of " + pics.length;
    count.textContent = (i + 1) + " / " + pics.length;
  }

  function open() {
    show(0);
    const single = pics.length < 2;
    prev.hidden = single;
    next.hidden = single;
    modal.showModal();
    document.body.style.overflow = "hidden";
  }

  trigger.addEventListener("click", open);
  trigger.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });

  prev.addEventListener("click", function () { show(i - 1); });
  next.addEventListener("click", function () { show(i + 1); });

  // arrow keys
  modal.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });

  // X button
  modal.querySelector(".pd-modal-close").addEventListener("click", function () {
    modal.close();
  });

  // click outside the frame
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.close();
  });

  modal.addEventListener("close", function () {
    document.body.style.overflow = "";
  });
})();