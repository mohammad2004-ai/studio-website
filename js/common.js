/* ==========================================================================
   Masar Studio — Shared Utilities (Theme, Language/RTL, Headroom Header)
   Clean, production-grade interactions — crisp SVG icons, no gimmicks.
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "masar_theme";
  const LANG_KEY = "masar_lang";

  const SUN_SVG =
    '<svg class="svg-icon svg-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  const MOON_SVG =
    '<svg class="svg-icon svg-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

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
      btn.innerHTML = theme === "dark" ? SUN_SVG : MOON_SVG;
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
  });
})();
