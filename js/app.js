document.addEventListener("DOMContentLoaded", () => {
  const mobileBreakpoint = window.matchMedia("(max-width: 760px)");

  document.querySelectorAll(".main-nav").forEach((navigation) => {
    const toggle = navigation.querySelector(".menu-toggle");
    const menu = navigation.querySelector(".nav-links");

    if (!toggle || !menu) {
      return;
    }

    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
    };

    const openMenu = () => {
      menu.classList.add("is-open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Cerrar menú de navegación");
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";

      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    mobileBreakpoint.addEventListener("change", (event) => {
      if (!event.matches) {
        closeMenu();
      }
    });
  });

  document.querySelectorAll(".category-filters").forEach((filters) => {
    const section = filters.closest(".achievements-section");
    const buttons = filters.querySelectorAll("button[data-filter]");
    const publications = section?.querySelectorAll(".achievement-publication[data-category]");

    if (!publications || buttons.length === 0) {
      return;
    }

    const applyFilter = (filter) => {
      publications.forEach((publication) => {
        publication.hidden = filter !== "all" && publication.dataset.category !== filter;
      });
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const { filter } = button.dataset;

        buttons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle("is-selected", isActive);
          filterButton.setAttribute("aria-pressed", String(isActive));
        });

        applyFilter(filter);
      });
    });

    applyFilter("all");
  });

  document.querySelectorAll(".recent-gallery-section").forEach((section) => {
    const batches = Array.from(section.querySelectorAll(".recent-gallery-batch"));
    const moreButton = section.querySelector("[data-gallery-more]");
    const status = section.querySelector(".recent-gallery-status");

    if (!moreButton || !status || batches.length < 2) {
      return;
    }

    const total = section.querySelectorAll(".recent-photo").length;
    let nextBatch = 1;
    let visible = batches[0].querySelectorAll(".recent-photo").length;

    batches.slice(nextBatch).forEach((batch) => {
      batch.hidden = true;
    });

    const updateControls = () => {
      status.textContent = `${visible} de ${total} fotografías visibles`;
      moreButton.hidden = nextBatch === batches.length;
    };

    moreButton.addEventListener("click", () => {
      const batch = batches[nextBatch];
      const photos = batch.querySelectorAll(".recent-photo");

      batch.hidden = false;
      nextBatch += 1;
      visible += photos.length;
      updateControls();
      photos[0].focus();
    });

    updateControls();
  });

  const lightbox = document.querySelector(".gallery-lightbox");

  if (lightbox) {
    const image = lightbox.querySelector(".gallery-lightbox-image");
    const closeButton = lightbox.querySelector(".gallery-lightbox-close");
    const previousButton = lightbox.querySelector(".gallery-lightbox-previous");
    const nextButton = lightbox.querySelector(".gallery-lightbox-next");
    let activePhotos = [];
    let currentIndex = 0;
    let lastFocusedPhoto = null;

    lightbox.classList.remove("is-open");
    lightbox.hidden = true;
    document.body.classList.remove("has-gallery-lightbox");

    const showPhoto = (index) => {
      if (activePhotos.length === 0) {
        return;
      }

      currentIndex = (index + activePhotos.length) % activePhotos.length;
      const photoImage = activePhotos[currentIndex].querySelector("img");
      image.src = photoImage.currentSrc || photoImage.src;
      image.alt = photoImage.alt;
    };

    const openLightbox = (photos, index) => {
      activePhotos = photos;
      lastFocusedPhoto = photos[index];
      showPhoto(index);
      lightbox.hidden = false;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("has-gallery-lightbox");
      closeButton.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
      image.removeAttribute("src");
      image.alt = "";
      activePhotos = [];
      document.body.classList.remove("has-gallery-lightbox");
      lastFocusedPhoto?.focus();
    };

    const makeGalleryInteractive = (selector, label) => {
      const photos = Array.from(document.querySelectorAll(selector));

      photos.forEach((photo, index) => {
        if (photo.tagName !== "BUTTON") {
          photo.tabIndex = 0;
          photo.setAttribute("role", "button");
          photo.setAttribute("aria-label", `Abrir ${label} ${index + 1}`);
          photo.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openLightbox(photos, index);
            }
          });
        }

        photo.addEventListener("click", () => openLightbox(photos, index));
      });
    };

    makeGalleryInteractive(".memory-gallery .memory-photo", "fotografía histórica");
    makeGalleryInteractive(".recent-gallery .recent-photo", "fotografía");

    closeButton.addEventListener("click", closeLightbox);
    previousButton.addEventListener("click", () => showPhoto(currentIndex - 1));
    nextButton.addEventListener("click", () => showPhoto(currentIndex + 1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) {
        return;
      }

      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPhoto(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showPhoto(currentIndex + 1);
      }
    });
  }

  document.querySelectorAll(".suggestions-form").forEach((form) => {
    const status = form.querySelector(".form-status");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      status.textContent = "El formulario está listo para ser conectado a un servicio de envío.";
      status.hidden = false;
    });

    form.addEventListener("input", () => {
      status.hidden = true;
    });
  });
});
