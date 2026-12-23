/* ==========================================================================
   Masar Studio — Shared Utilities (Theme, Language/RTL, Headroom Header)
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "masar_theme";
  const LANG_KEY = "masar_lang";

  const SHARED_I18N = {
    en: {
      brand: "Masar Studio",
      navHome: "Home",
      navServices: "Services",
      navProjects: "Projects",
      navStore: "E-Store",
      navContact: "Contact",
      footerHome: "Home",
      footerStore: "E-Store",
      footerPrivacy: "Privacy Policy",
      footerTerms: "Terms & Conditions",
      footerCopy: "© 2026 Masar Studio. All rights reserved.",
      langBtn: "العربية",
      langAria: "Switch language to Arabic",
      themeLightAria: "Switch to light mode",
      themeDarkAria: "Switch to dark mode",
      skipLink: "Skip to main content",
      cartAria: "Open shopping cart"
    },
    ar: {
      brand: "استوديو مسار",
      navHome: "الرئيسية",
      navServices: "الخدمات",
      navProjects: "المشاريع",
      navStore: "المتجر",
      navContact: "تواصل معنا",
      footerHome: "الرئيسية",
      footerStore: "المتجر",
      footerPrivacy: "سياسة الخصوصية",
      footerTerms: "الشروط والأحكام",
      footerCopy: "© 2026 استوديو مسار. جميع الحقوق محفوظة.",
      langBtn: "EN",
      langAria: "Switch language to English",
      themeLightAria: "التبديل إلى الوضع الفاتح",
      themeDarkAria: "التبديل إلى الوضع الداكن",
      skipLink: "انتقل إلى المحتوى الرئيسي",
      cartAria: "فتح سلة التسوق"
    }
  };

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function getActiveTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return getSystemTheme();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const lang = getActiveLang();
      btn.textContent = theme === "dark" ? "☀️" : "🌙";
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? SHARED_I18N[lang].themeLightAria : SHARED_I18N[lang].themeDarkAria
      );
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }

  function toggleTheme() {
    const next = getActiveTheme() === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    console.log(`[theme] switched to ${next}`);
  }

  function getActiveLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "ar" ? "ar" : "en";
  }

  function applyTranslations(lang) {
    const pageDict = window.PAGE_I18N && window.PAGE_I18N[lang] ? window.PAGE_I18N[lang] : {};
    const dict = Object.assign({}, SHARED_I18N[lang], pageDict);

    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key] !== undefined) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = dict.langBtn;
      langBtn.setAttribute("aria-label", dict.langAria);
    }

    applyTheme(getActiveTheme());

    if (typeof window.onLangChange === "function") {
      window.onLangChange(lang);
    }
  }

  function toggleLang() {
    const next = getActiveLang() === "ar" ? "en" : "ar";
    localStorage.setItem(LANG_KEY, next);
    applyTranslations(next);
    console.log(`[lang] switched to ${next} (dir=${next === "ar" ? "rtl" : "ltr"})`);
  }

  function initHeadroomHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    let lastY = window.scrollY;
    const threshold = 10;

    window.addEventListener(
      "scroll",
      () => {
        const currentY = window.scrollY;
        if (currentY <= 20) {
          header.classList.remove("site-header--hidden");
        } else if (currentY > lastY + threshold) {
          header.classList.add("site-header--hidden");
        } else if (currentY < lastY - threshold) {
          header.classList.remove("site-header--hidden");
        }
        lastY = currentY;
      },
      { passive: true }
    );
  }

  function initAmbientOrbs() {
    if (document.querySelector(".ambient-bg")) return;
    const bg = document.createElement("div");
    bg.className = "ambient-bg";
    bg.setAttribute("aria-hidden", "true");
    ["orb orb-1", "orb orb-2", "orb orb-3"].forEach((cls) => {
      const orb = document.createElement("span");
      orb.className = cls;
      bg.appendChild(orb);
    });
    document.body.prepend(bg);
  }

  function init3DTilt() {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !isFinePointer) return;

    const SELECTOR = ".card:not(.card--disabled), .product-card, .hero-visual";
    let activeCard = null;

    function resetCard(card) {
      if (!card) return;
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    }

    document.addEventListener("pointermove", (event) => {
      const target = event.target.closest(SELECTOR);
      if (target !== activeCard) {
        resetCard(activeCard);
        activeCard = target;
      }
      if (!activeCard) return;

      const rect = activeCard.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const maxTilt = activeCard.classList.contains("hero-visual") ? 6 : 8;
      const ry = (px - 0.5) * maxTilt * 2;
      const rx = (0.5 - py) * maxTilt * 2;

      activeCard.classList.add("is-tilting");
      activeCard.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      activeCard.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      activeCard.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      activeCard.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });

    document.addEventListener("pointerleave", () => {
      resetCard(activeCard);
      activeCard = null;
    });
  }

  window.StudioCommon = {
    getActiveLang,
    getActiveTheme,
    applyTranslations,
    t(key) {
      const lang = getActiveLang();
      const pageDict = window.PAGE_I18N && window.PAGE_I18N[lang] ? window.PAGE_I18N[lang] : {};
      return pageDict[key] !== undefined ? pageDict[key] : SHARED_I18N[lang][key] || key;
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) langBtn.addEventListener("click", toggleLang);

    applyTranslations(getActiveLang());
    initHeadroomHeader();
    initAmbientOrbs();
    init3DTilt();
  });
})();
