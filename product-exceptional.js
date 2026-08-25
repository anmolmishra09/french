(function () {
  "use strict";

  document.querySelectorAll(".ff-product").forEach(initProduct);

  function initProduct(root) {
    initGallery(root);
    initAccordion(root);
    initQuantity(root);
    initMenuToggle(root);
    initStickyBar(root);
    initTimelineDates(root);
    initLightbox(root);
  }

  /* Gallery: thumbnail click + prev/next swap main image */
  function initGallery(root) {
    const mainImg = root.querySelector('[id^="ff-main-image-"]');
    const thumbs = Array.from(root.querySelectorAll("[data-ff-thumb]"));
    if (!mainImg || !thumbs.length) return;

    let activeIndex = 0;

    function setActive(index) {
      activeIndex = (index + thumbs.length) % thumbs.length;
      thumbs.forEach((t, i) => t.classList.toggle("is-active", i === activeIndex));
      const full = thumbs[activeIndex].getAttribute("data-full");
      if (full) mainImg.setAttribute("src", full);
    }

    thumbs.forEach((thumb, i) => {
      thumb.addEventListener("click", () => {
        setActive(i);
        openLightbox(i);
      });
    });

    const prevBtn = root.querySelector("[data-ff-thumb-prev]");
    const nextBtn = root.querySelector("[data-ff-thumb-next]");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      setActive(activeIndex - 1);
      openLightbox(activeIndex);
    });
    if (nextBtn) nextBtn.addEventListener("click", () => {
      setActive(activeIndex + 1);
      openLightbox(activeIndex);
    });

    // Clicking main image opens lightbox
    mainImg.addEventListener("click", () => {
      openLightbox(activeIndex);
    });
  }

  /* Lightbox */
  function initLightbox(root) {
    // Create lightbox elements if not exist
    let overlay = document.querySelector(".ff-lightbox-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "ff-lightbox-overlay";
      overlay.innerHTML = `
        <div class="ff-lightbox-content">
          <button class="ff-lightbox-close" aria-label="Close">&times;</button>
          <div class="ff-lightbox-nav">
            <button class="ff-lightbox-nav-prev" aria-label="Previous">&#8249;</button>
            <div class="ff-lightbox-img-wrapper"></div>
            <button class="ff-lightbox-nav-next" aria-label="Next">&#8250;</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    const imgWrapper = overlay.querySelector(".ff-lightbox-img-wrapper");
    const prevBtn = overlay.querySelector(".ff-lightbox-nav-prev");
    const nextBtn = overlay.querySelector(".ff-lightbox-nav-next");
    const closeBtn = overlay.querySelector(".ff-lightbox-close");

    let currentIndex = 0;
    let thumbs = [];

    function updateThumbnails() {
      thumbs = Array.from(root.querySelectorAll("[data-ff-thumb]"));
    }

    function showImage(index) {
      updateThumbnails();
      if (thumbs.length === 0) return;
      currentIndex = (index + thumbs.length) % thumbs.length;
      const fullUrl = thumbs[currentIndex].getAttribute("data-full");
      const title = thumbs[currentIndex].getAttribute("data-title");
      imgWrapper.innerHTML = `<img src="${fullUrl}" alt="${title || ""}">`;
    }

    function openLightbox(index) {
      updateThumbnails();
      if (thumbs.length === 0) return;
      showImage(index);
      overlay.classList.add("is-open");
      // Trap focus
      trapFocus(overlay);
    }

    function closeLightbox() {
      overlay.classList.remove("is-open");
      // Return focus to trigger? optional
    }

    prevBtn.addEventListener("click", () => {
      showImage(currentIndex - 1);
    });
    nextBtn.addEventListener("click", () => {
      showImage(currentIndex + 1);
    });
    closeBtn.addEventListener("click", closeLightbox);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showImage(currentIndex - 1);
      if (e.key === "ArrowRight") showImage(currentIndex + 1);
    });
  }

  function trapFocus(element) {
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const firstEl = element.querySelectorAll(focusableElements)[0];
    const lastEl = element.querySelectorAll(focusableElements)[element.querySelectorAll(focusableElements).length - 1];

    element.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        if (e.shiftKey) { // shift + tab
          if (document.activeElement === firstEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else { // tab
          if (document.activeElement === lastEl) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }
    });
  }

  /* Accordion: single-open expandable panels */
  function initAccordion(root) {
    root.querySelectorAll("[data-ff-accordion-trigger]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".ff-accordion__item");
        const panel = item.querySelector(".ff-accordion__panel");
        const isOpen = item.classList.contains("is-open");

        item.classList.toggle("is-open", !isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));
        panel.style.maxHeight = isOpen ? null : panel.scrollHeight + "px";
      });
    });
  }

  /* Quantity stepper, synced with number input (min 1) */
  function initQuantity(root) {
    const wrap = root.querySelector(".ff-qty");
    if (!wrap) return;
    const input = wrap.querySelector("input");
    const minus = wrap.querySelector("[data-ff-qty-minus]");
    const plus = wrap.querySelector("[data-ff-qty-plus]");

    minus.addEventListener("click", () => {
      const val = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
      input.value = val;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    plus.addEventListener("click", () => {
      const val = (parseInt(input.value, 10) || 1) + 1;
      input.value = val;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  /* Mobile nav drawer toggle (hook point for theme's existing drawer) */
  function initMenuToggle(root) {
    const btn = root.querySelector("[data-ff-menu-toggle]");
    if (!btn) return;
    btn.addEventListener("click", () => {
      document.dispatchEvent(new CustomEvent("ff:menu:toggle"));
    });
  }

  /* Mobile sticky add-to-cart bar mirrors the primary Add to Cart button */
  function initStickyBar(root) {
    const stickyBtn = root.querySelector("[data-ff-sticky-add]");
    const primaryBtn = root.querySelector('.ff-btn--primary[name="add"]');
    if (!stickyBtn || !primaryBtn) return;
    stickyBtn.addEventListener("click", () => primaryBtn.click());
  }

  /* Populate delivery timeline with rolling dates if no static labels were set */
  function initTimelineDates(root) {
    const dateEls = root.querySelectorAll(".ff-timeline__date");
    if (!dateEls.length) return;
    const first = dateEls[0];
    if (first.dataset.ffDate !== "0") return; // static labels provided via schema

    const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const today = new Date();
    const readyStart = new Date(today); readyStart.setDate(today.getDate() + 1);
    const readyEnd = new Date(today); readyEnd.setDate(today.getDate() + 3);
    const deliverStart = new Date(today); deliverStart.setDate(today.getDate() + 4);
    const deliverEnd = new Date(today); deliverEnd.setDate(today.getDate() + 6);

    dateEls[0].textContent = fmt(today);
    dateEls[1].textContent = `${fmt(readyStart)} - ${fmt(readyEnd)}`;
    dateEls[2].textContent = `${fmt(deliverStart)} - ${fmt(deliverEnd)}`;
  }
})();