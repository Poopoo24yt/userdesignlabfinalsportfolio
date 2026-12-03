// ---------- navigation ----------

document.querySelectorAll("[data-nav-tab]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const tab = link.dataset.navTab;

    if (tab === "about") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }

    if (tab === "work") {
      const work = document.getElementById("work");

      if (work) {
        work.hidden = false;
        work.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  });
});

// ---------- background animation ----------

(function () {
  const svg = document.querySelector(".bg-effect");

  if (!svg) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (typeof gsap === "undefined" || reduceMotion) {
    svg.style.opacity = "1";
    return;
  }

  const paths = svg.querySelectorAll("path");
  const defs = svg.querySelector("defs");
  const xmlns = "http://www.w3.org/2000/svg";

  if (!defs) {
    svg.style.opacity = "1";
    return;
  }

  paths.forEach(function (path, index) {
    const clone = path.cloneNode();
    clone.setAttribute("stroke-dasharray", "");

    const mask = document.createElementNS(xmlns, "mask");
    mask.setAttribute("id", `path-mask-${index}`);
    mask.appendChild(clone);
    defs.appendChild(mask);

    path.setAttribute("mask", `url(#path-mask-${index})`);

    const length = clone.getTotalLength();

    gsap.set(clone, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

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

  svg.style.opacity = "1";
})();

// ---------- back-to-top button ----------

const myButton = document.getElementById("myBtn");

function scrollFunction() {
  if (!myButton) return;

  if (
    document.body.scrollTop > 20 ||
    document.documentElement.scrollTop > 20
  ) {
    myButton.style.display = "block";
  } else {
    myButton.style.display = "none";
  }
}

window.addEventListener("scroll", scrollFunction, {
  passive: true,
});

function topFunction() {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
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

  if (!shot || !title || !text || !tags || !links) return;

  let lastTrigger = null;

  function openModal(card) {
    lastTrigger = card;

    shot.replaceChildren();

    if (card.dataset.image) {
      const image = document.createElement("img");

      image.src = card.dataset.image;
      image.alt =
        card.querySelector("h3")?.textContent || "Project screenshot";

      image.addEventListener("error", function () {
        shot.textContent = "Image unavailable";
      });

      shot.appendChild(image);
    } else {
      shot.textContent = "No image yet";
    }

    title.textContent = card.querySelector("h3")?.textContent || "";

    text.textContent =
      card.dataset.details ||
      card.querySelector("p")?.textContent ||
      "";

    tags.innerHTML =
      card.querySelector(".pd-tags")?.innerHTML || "";

    links.innerHTML =
      card.querySelector(".pd-links")?.innerHTML || "";

    modal.showModal();
    document.body.style.overflow = "hidden";
  }

  document.querySelectorAll(".pd-card").forEach(function (card) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    card.addEventListener("click", function (event) {
      if (event.target.closest("a")) return;

      openModal(card);
    });

    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(card);
      }
    });
  });

  const closeButton = modal.querySelector(".pd-modal-close");

  if (closeButton) {
    closeButton.addEventListener("click", function () {
      modal.close();
    });
  }

  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", function () {
    document.body.style.overflow = "";

    if (lastTrigger) {
      lastTrigger.focus();
    }
  });
})();

// ---------- featured project gallery ----------

(function () {
  const trigger = document.querySelector(".pd-shot[data-gallery]");
  const modal = document.getElementById("gallery-modal");

  if (!trigger || !modal) return;

  const image = modal.querySelector(".gallery-img");
  const count = modal.querySelector(".gallery-count");
  const previous = modal.querySelector(".prev");
  const next = modal.querySelector(".next");
  const closeButton = modal.querySelector(".pd-modal-close");

  if (!image || !count || !previous || !next || !closeButton) {
    return;
  }

  const pictures = trigger.dataset.gallery
    .split(",")
    .map(function (picture) {
      return picture.trim();
    })
    .filter(Boolean);

  if (pictures.length === 0) return;

  let currentIndex = 0;
  let lastTrigger = null;

  function showPicture(index) {
    currentIndex =
      (index + pictures.length) % pictures.length;

    image.src = pictures[currentIndex];
    image.alt =
      `Project picture ${currentIndex + 1} of ${pictures.length}`;

    count.textContent =
      `${currentIndex + 1} / ${pictures.length}`;
  }

  function openGallery() {
    lastTrigger = trigger;

    showPicture(0);

    const hasMultiplePictures = pictures.length > 1;

    previous.hidden = !hasMultiplePictures;
    next.hidden = !hasMultiplePictures;

    modal.showModal();
    document.body.style.overflow = "hidden";
  }

  trigger.addEventListener("click", openGallery);

  trigger.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openGallery();
    }
  });

  previous.addEventListener("click", function () {
    showPicture(currentIndex - 1);
  });

  next.addEventListener("click", function () {
    showPicture(currentIndex + 1);
  });

  modal.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      showPicture(currentIndex - 1);
    }

    if (event.key === "ArrowRight") {
      showPicture(currentIndex + 1);
    }
  });

  closeButton.addEventListener("click", function () {
    modal.close();
  });

  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", function () {
    document.body.style.overflow = "";

    if (lastTrigger) {
      lastTrigger.focus();
    }
  });
})();
