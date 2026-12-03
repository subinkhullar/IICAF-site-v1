/**
 * ==========================================================================
 * IMMACULATE IDEAL Creative Arts FOUNDATION (IICAF) — MAIN JAVASCRIPT
 * Pure Vanilla JS • Zero External Dependencies • WCAG Accessible
 * ==========================================================================
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    initCurrentYear();
    initStickyHeader();
    initMobileMenu();
    initScrollReveal();
    initCounters();
    initParallax();
    initAccordions();
    initFiltersAndSearch();
    initModals();
    initAudioExclusivity();
    initSampleToasts();
    initDemoForms();
  });

  /* ------------------------------------------------------------------------
     1. FOOTER DYNAMIC YEAR
     ------------------------------------------------------------------------ */
  function initCurrentYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER SCROLL ELEVATION
     ------------------------------------------------------------------------ */
  function initStickyHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const updateHeader = () => {
      if (window.scrollY > 24) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. ACCESSIBLE MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-navigation");
    if (!toggle || !nav) return;

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    };

    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isExpanded));
      nav.classList.toggle("is-open", !isExpanded);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal-on-scroll");
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = parseInt(entry.target.dataset.delay || "0", 10);
          window.setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. COUNTER ANIMATIONS
     ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    if (!counters.length) return;

    const setFinalValue = (el) => {
      el.textContent = el.dataset.counter;
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach(setFinalValue);
      return;
    }

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.counter || "0", 10);
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  /* ------------------------------------------------------------------------
     6. SUBTLE HERO PARALLAX EFFECT
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion) return;
    const parallaxSections = document.querySelectorAll("[data-parallax]");
    if (!parallaxSections.length) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      parallaxSections.forEach((section) => {
        const backdrop = section.querySelector(".hero-backdrop");
        if (!backdrop) return;
        const rect = section.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          backdrop.style.transform = `translate3d(0, ${Math.min(scrollTop * 0.14, 70)}px, 0)`;
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     7. ACCESSIBLE FAQ ACCORDION
     ------------------------------------------------------------------------ */
  function initAccordions() {
    const accordions = document.querySelectorAll("[data-accordion]");
    if (!accordions.length) return;

    accordions.forEach((accordion) => {
      const triggers = accordion.querySelectorAll(".faq-trigger");
      triggers.forEach((trigger) => {
        trigger.addEventListener("click", () => {
          const isExpanded = trigger.getAttribute("aria-expanded") === "true";
          const panelId = trigger.getAttribute("aria-controls");
          const panel = panelId ? document.getElementById(panelId) : null;
          if (!panel) return;

          trigger.setAttribute("aria-expanded", String(!isExpanded));
          panel.hidden = isExpanded;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. CATEGORY FILTERING & LIVE SEARCH
     ------------------------------------------------------------------------ */
  function initFiltersAndSearch() {
    const filterGroups = document.querySelectorAll("[data-filter-group]");
    const searchInputs = document.querySelectorAll("[data-search-target]");

    const containerSelectorMap = {
      projects: "#projects-grid",
      music: "#music-tracks-grid",
      films: "#films-grid",
      episodes: "#episodes-grid",
      podcasts: "#podcast-episodes-list",
      articles: "#articles-grid"
    };

    const applyFilters = (container) => {
      if (!container) return;
      const activeCategory = container.dataset.activeFilter || "all";
      const searchQuery = (container.dataset.activeSearch || "").trim().toLowerCase();
      const items = container.querySelectorAll("[data-category]");

      items.forEach((item) => {
        const itemCategory = item.dataset.category || "";
        const searchableText = (
          (item.dataset.search || "") +
          " " +
          (item.textContent || "")
        ).toLowerCase();

        const matchesCategory = activeCategory === "all" || itemCategory === activeCategory;
        const matchesSearch = !searchQuery || searchableText.includes(searchQuery);

        item.classList.toggle("is-hidden", !(matchesCategory && matchesSearch));
      });
    };

    filterGroups.forEach((group) => {
      const groupName = group.dataset.filterGroup;
      const targetSelector = containerSelectorMap[groupName];
      const container = targetSelector ? document.querySelector(targetSelector) : null;
      const buttons = group.querySelectorAll(".filter-btn[data-filter]");

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          buttons.forEach((b) => {
            b.classList.remove("active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-selected", "true");

          if (container) {
            container.dataset.activeFilter = btn.dataset.filter || "all";
            applyFilters(container);
          }
        });
      });
    });

    searchInputs.forEach((input) => {
      const targetSelector = input.dataset.searchTarget;
      const container = targetSelector ? document.querySelector(targetSelector) : null;
      if (!container) return;

      input.addEventListener("input", () => {
        container.dataset.activeSearch = input.value;
        applyFilters(container);
      });
    });

    /* Sidebar quick-filter links on Blogs page */
    document.querySelectorAll("[data-trigger-filter]").forEach((link) => {
      link.addEventListener("click", () => {
        const filterVal = link.dataset.triggerFilter;
        const matchingBtn = document.querySelector(
          `[data-filter-group="articles"] .filter-btn[data-filter="${filterVal}"]`
        );
        if (matchingBtn) {
          matchingBtn.click();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. ACCESSIBLE MODALS (DETAILS, LYRICS, ARTICLES & VIDEO STREAM)
     ------------------------------------------------------------------------ */
  function initModals() {
    let lastFocusedElement = null;

    const openModal = (modalEl, triggerEl) => {
      if (!modalEl) return;
      lastFocusedElement = triggerEl || document.activeElement;
      modalEl.hidden = false;
      document.body.style.overflow = "hidden";
      const closeBtn = modalEl.querySelector(".modal-close");
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = (modalEl) => {
      if (!modalEl || modalEl.hidden) return;
      modalEl.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    };

    /* Standard Info / Lyrics / Article Modal */
    const sampleModal = document.getElementById("sample-modal");
    if (sampleModal) {
      const modalTitle = document.getElementById("modal-title");
      const modalStatus = document.getElementById("modal-status");
      const modalBody = document.getElementById("modal-body");

      document.querySelectorAll(".sample-modal-trigger").forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
          event.preventDefault();
          if (modalTitle) modalTitle.textContent = trigger.dataset.modalTitle || "Details";
          if (modalStatus) modalStatus.textContent = trigger.dataset.modalStatus || "Sample";
          if (modalBody) modalBody.textContent = trigger.dataset.modalBody || "";
          openModal(sampleModal, trigger);
        });
      });

      const closeControls = sampleModal.querySelectorAll("#modal-close, #modal-dismiss");
      closeControls.forEach((btn) => btn.addEventListener("click", () => closeModal(sampleModal)));

      sampleModal.addEventListener("click", (event) => {
        if (event.target === sampleModal) closeModal(sampleModal);
      });
    }

    /* Video Player Modal (Films & Web Series) */
    const videoModal = document.getElementById("video-modal");
    if (videoModal) {
      const vTitle = document.getElementById("video-modal-title");
      const vMeta = document.getElementById("video-modal-meta");

      document.querySelectorAll(".sample-video-trigger").forEach((trigger) => {
        trigger.addEventListener("click", () => {
          if (vTitle) vTitle.textContent = trigger.dataset.videoTitle || "Sample Video";
          if (vMeta) vMeta.textContent = trigger.dataset.videoMeta || "SAMPLE VIDEO";
          openModal(videoModal, trigger);
        });
      });

      const closeControls = videoModal.querySelectorAll("#video-modal-close, #video-modal-dismiss");
      closeControls.forEach((btn) => btn.addEventListener("click", () => closeModal(videoModal)));

      videoModal.addEventListener("click", (event) => {
        if (event.target === videoModal) closeModal(videoModal);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (sampleModal && !sampleModal.hidden) closeModal(sampleModal);
        if (videoModal && !videoModal.hidden) closeModal(videoModal);
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. PAUSE OTHER AUDIO PLAYERS WHEN ONE PLAYS
     ------------------------------------------------------------------------ */
  function initAudioExclusivity() {
    const audioElements = document.querySelectorAll("audio");
    if (audioElements.length < 2) return;

    audioElements.forEach((audio) => {
      audio.addEventListener("play", () => {
        audioElements.forEach((other) => {
          if (other !== audio && !other.paused) {
            other.pause();
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. TOAST NOTIFICATIONS FOR SAMPLE ACTION BUTTONS
     ------------------------------------------------------------------------ */
  let toastTimeout = null;

  function showToast(message) {
    let toast = document.getElementById("iicaf-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "iicaf-toast";
      toast.className = "toast-notification";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.hidden = false;

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  function initSampleToasts() {
    document.querySelectorAll(".sample-action-btn").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        if (btn.tagName === "A") {
          event.preventDefault();
        }
        const msg = btn.dataset.sampleMsg || "Sample placeholder action triggered.";
        showToast(msg);
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. ACCESSIBLE DEMO FORM VALIDATION & SUBMISSION
     ------------------------------------------------------------------------ */
  function initDemoForms() {
    const forms = document.querySelectorAll("form[data-demo-form]");
    if (!forms.length) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    forms.forEach((form) => {
      const feedback = form.querySelector(".form-feedback");

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!feedback) return;

        feedback.classList.remove("is-success", "is-error");
        const requiredFields = form.querySelectorAll("[required]");
        let firstInvalid = null;

        for (const field of requiredFields) {
          const value = field.value.trim();
          const isEmail = field.type === "email";
          if (!value || (isEmail && !emailRegex.test(value))) {
            firstInvalid = field;
            break;
          }
        }

        if (firstInvalid) {
          feedback.textContent = "Please complete all required fields with a valid email address.";
          feedback.classList.add("is-error");
          firstInvalid.focus();
          return;
        }

        feedback.textContent =
          "Thank you! Your sample submission has been recorded for demonstration purposes.";
        feedback.classList.add("is-success");
        form.reset();
      });
    });
  }
})();
