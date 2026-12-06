/* ==========================================================================
   SPACETIME Energy Futures — Shared Frontend Interactions
   Zero-dependency vanilla JS; site remains readable if JS is disabled.
   ========================================================================== */

(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Light / Dark Theme Switcher ---------- */
  const THEME_KEY = "spacetime-theme";
  const themeToggle = qs("#themeToggle");
  const themeLabel = qs("#themeToggleLabel");
  const themeMeta = qs('meta[name="theme-color"]');

  const syncThemeAssets = (isDark) => {
    qsa("img[data-dark-src]").forEach((img) => {
      if (!img.dataset.lightSrc) {
        img.dataset.lightSrc = img.getAttribute("src") || "";
      }
      const nextSrc = isDark ? img.dataset.darkSrc : img.dataset.lightSrc;
      if (nextSrc && img.getAttribute("src") !== nextSrc) {
        img.setAttribute("src", nextSrc);
      }
    });
  };

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#0C1B2D" : "#17483B");
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light" : "Dark";
    }
    syncThemeAssets(isDark);
  };

  let savedTheme = "light";
  try {
    if (localStorage.getItem(THEME_KEY) === "dark") savedTheme = "dark";
  } catch (e) {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, nextTheme);
      } catch (e) {}
      applyTheme(nextTheme);
    });
  }

  /* ---------- Sticky Header Scroll State ---------- */
  const header = qs(".site-header");
  if (header) {
    const syncScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
  }

  /* ---------- Dynamic Year ---------- */
  const yearEl = qs("#currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Desktop Dropdown Toggle (Keyboard & Touch Friendly) ---------- */
  const dropdownItem = qs(".nav-item--dropdown");
  const dropdownBtn = qs(".nav-dropdown-btn");
  if (dropdownItem && dropdownBtn) {
    const setDropdown = (open) => {
      dropdownItem.classList.toggle("is-open", open);
      dropdownBtn.setAttribute("aria-expanded", String(open));
    };

    dropdownBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = dropdownItem.classList.contains("is-open");
      setDropdown(!isOpen);
    });

    document.addEventListener("click", (e) => {
      if (!dropdownItem.contains(e.target)) {
        setDropdown(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setDropdown(false);
      }
    });
  }

  /* ---------- Mobile Menu Drawer ---------- */
  const navToggle = qs("#navToggle");
  const mobileMenu = qs("#mobileMenu");
  if (navToggle && mobileMenu) {
    const setMenu = (open) => {
      mobileMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      document.body.style.overflow = open ? "hidden" : "";
    };

    navToggle.addEventListener("click", () => {
      const open = !mobileMenu.classList.contains("is-open");
      setMenu(open);
    });

    qsa(".mobile-sub-toggle", mobileMenu).forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("aria-controls");
        const sublist = targetId ? qs("#" + targetId) : null;
        if (!sublist) return;
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        sublist.classList.toggle("is-open", !expanded);
      });
    });

    qsa("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  /* ---------- Scroll Reveals ---------- */
  const revealEls = qsa(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Interactive 8-Stage Turnkey Lifecycle ---------- */
  const lifecycleRoot = qs("[data-lifecycle]");
  if (lifecycleRoot) {
    const buttons = qsa(".lifecycle-btn", lifecycleRoot);
    const numEl = qs("#lifecycleNum", lifecycleRoot);
    const titleEl = qs("#lifecycleTitle", lifecycleRoot);
    const descEl = qs("#lifecycleDesc", lifecycleRoot);
    const listEl = qs("#lifecycleList", lifecycleRoot);

    const activateStage = (btn) => {
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (numEl) numEl.textContent = btn.dataset.stageNum || "";
      if (titleEl) titleEl.textContent = btn.dataset.stageTitle || "";
      if (descEl) descEl.textContent = btn.dataset.stageDesc || "";
      if (listEl) {
        const items = (btn.dataset.stageItems || "").split("|").filter(Boolean);
        listEl.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activateStage(btn));
    });
  }

  /* ---------- Interactive 5-Stage Approach Explorer ---------- */
  const approachRoot = qs("[data-approach]");
  if (approachRoot) {
    const tabs = qsa(".stage-tab", approachRoot);
    const stageTitle = qs("#approachStageTitle", approachRoot);
    const stageBody = qs("#approachStageBody", approachRoot);
    const stageFocus = qs("#approachStageFocus", approachRoot);
    const svgNodes = qsa("[data-svg-stage]", approachRoot);

    const selectApproachStage = (tab) => {
      const key = tab.dataset.stage;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (stageTitle) stageTitle.textContent = tab.dataset.title || "";
      if (stageBody) stageBody.textContent = tab.dataset.body || "";
      if (stageFocus) stageFocus.textContent = tab.dataset.focus || "";
      svgNodes.forEach((node) => {
        const match = node.dataset.svgStage === key;
        node.setAttribute("data-active", match ? "true" : "false");
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectApproachStage(tab));
    });
  }

  /* ---------- Contact Form (WhatsApp Enquiry Composer) ---------- */
  const enquiryForm = qs("#enquiryForm");
  if (enquiryForm) {
    const statusBox = qs("#formStatus");
    const requiredFields = ["contactName", "contactEmail", "contactPhone", "contactCity", "contactInterest"];
    const whatsappNumber = "919425405494";

    const showStatus = (message, type, linkUrl) => {
      if (!statusBox) return;
      statusBox.textContent = "";
      const textNode = document.createTextNode(message);
      statusBox.appendChild(textNode);
      if (linkUrl) {
        statusBox.appendChild(document.createTextNode(" "));
        const anchor = document.createElement("a");
        anchor.href = linkUrl;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = "Open WhatsApp chat →";
        anchor.style.fontWeight = "700";
        anchor.style.textDecoration = "underline";
        statusBox.appendChild(anchor);
      }
      statusBox.className = `form-status is-visible ${type === "error" ? "is-error" : "is-info"}`;
    };

    enquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      requiredFields.forEach((id) => {
        const field = qs("#" + id, enquiryForm);
        if (!field) return;
        const ok = field.checkValidity() && field.value.trim() !== "";
        field.classList.toggle("is-invalid", !ok);
        if (!ok) isValid = false;
      });

      if (!isValid) {
        showStatus("Please complete all required fields with a valid email address before starting your WhatsApp enquiry.", "error");
        return;
      }

      const data = new FormData(enquiryForm);
      const name = String(data.get("name") || "").trim();
      const org = String(data.get("organisation") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const city = String(data.get("city") || "").trim();
      const interest = String(data.get("interest") || "").trim();
      const description = String(data.get("description") || "").trim();

      const messageLines = [
        "Hello SPACETIME team, I would like to discuss an EV charging requirement:",
        "",
        `Name: ${name}`,
        org ? `Business / Organisation: ${org}` : null,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Location / City: ${city}`,
        `Interested In: ${interest}`,
        description ? `Project Description: ${description}` : null
      ].filter((line) => line !== null);

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageLines.join("\n"))}`;

      showStatus(
        "Opening WhatsApp with your structured enquiry for +91 94254 05494. If it did not open automatically, use this link:",
        "info",
        whatsappUrl
      );

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  /* ---------- Floating WhatsApp Launcher -> Focus Name Field ---------- */
  const focusEnquiryName = () => {
    const formCard = qs("#enquiry-form");
    const nameInput = qs("#contactName");
    if (!formCard || !nameInput) return;

    formCard.classList.add("is-visible");
    formCard.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
    nameInput.focus({ preventScroll: true });
    window.setTimeout(() => {
      nameInput.focus({ preventScroll: true });
    }, 320);
  };

  if (window.location.hash === "#enquiry-form" || window.location.hash === "#enquiryForm") {
    focusEnquiryName();
  }

  const whatsappFab = qs(".whatsapp-fab");
  if (whatsappFab) {
    whatsappFab.addEventListener("click", (e) => {
      if (qs("#enquiry-form") && qs("#contactName")) {
        e.preventDefault();
        if (window.location.hash !== "#enquiry-form") {
          history.replaceState(null, "", "#enquiry-form");
        }
        focusEnquiryName();
      }
    });
  }
})();
