/* ==========================================================================
   Masar Studio — Landing Page Logic (i18n, Scroll Reveal, Disabled Tooltips)
   ========================================================================== */

window.PAGE_I18N = {
  en: {
    heroEyebrow: "Software Engineering Studio",
    heroTitle: "We design & build reliable web products.",
    heroLead:
      "From responsive frontends to scalable APIs, Masar Studio partners with teams to ship clean, accessible software faster.",
    heroPrimaryCta: "Explore E-Store Demo",
    heroSecondaryCta: "Our Services",
    metricProjects: "Shipped Projects",
    metricUptime: "Avg. Uptime",
    metricAccess: "Accessibility Focus",
    metricSpeed: "Faster Delivery",
    cubeCaption: "Interactive 3D · RTL/LTR · Dark/Light",
    servicesEyebrow: "What We Do",
    servicesTitle: "Core Services",
    servicesDesc:
      "Focused engineering services tailored for modern startups and growing businesses.",
    svc1Title: "Web Applications",
    svc1Desc:
      "Fast, responsive, bilingual (RTL/LTR) interfaces built with semantic HTML, modern CSS, and clean JavaScript.",
    svc2Title: "UI Systems & Design",
    svc2Desc:
      "Consistent component libraries with light/dark theming, accessible contrast, and smooth micro-interactions.",
    svc3Title: "API & Integrations",
    svc3Desc:
      "Clean client-side integrations with REST APIs, smart caching, loading states, and resilient error handling.",
    projectsEyebrow: "Showcase",
    projectsTitle: "Featured Projects",
    projectsDesc:
      "Explore our live interactive demos and see what is coming next from the studio.",
    proj1Title: "E-Store",
    proj1Desc:
      "Interactive online storefront powered by Fake Store API with debounced search, filters, sorting, pagination, and a persistent cart.",
    badgeLive: "Live",
    proj1Cta: "Open Store",
    proj2Title: "TaskFlow Board",
    proj2Desc:
      "Lightweight sprint and kanban workspace built for remote product teams with offline support.",
    proj3Title: "Pulse Analytics",
    proj3Desc:
      "Privacy-first website metrics dashboard with crisp real-time visualizations and zero cookies.",
    badgeComingSoon: "Coming soon",
    tooltipUnavailable: "Unavailable",
    contactTitle: "Ready to build something great?",
    contactDesc:
      "Send us a note about your next web product or explore our E-Store demo."
  },
  ar: {
    heroEyebrow: "استوديو هندسة برمجيات",
    heroTitle: "نصمّم ونبني منتجات ويب موثوقة.",
    heroLead:
      "من الواجهات المتجاوبة إلى ربط واجهات البرمجة (APIs)، نساعد الفرق على إطلاق برمجيات نظيفة وسريعة وسهلة الوصول.",
    heroPrimaryCta: "تصفّح المتجر التجريبي",
    heroSecondaryCta: "خدماتنا",
    metricProjects: "مشروعاً منجزاً",
    metricUptime: "متوسط الجاهزية",
    metricAccess: "تركيز على الوصول",
    metricSpeed: "سرعة في التسليم",
    cubeCaption: "تفاعل ثلاثي الأبعاد · RTL/LTR · داكن/فاتح",
    servicesEyebrow: "ماذا نقدّم",
    servicesTitle: "الخدمات الأساسية",
    servicesDesc:
      "خدمات هندسية مركّزة مصممة للشركات الناشئة والأعمال المتنامية.",
    svc1Title: "تطبيقات الويب",
    svc1Desc:
      "واجهات سريعة ومتجاوبة ثنائية اللغة (RTL/LTR) مبنية بـ HTML دلالي وCSS حديث وJavaScript نظيف.",
    svc2Title: "أنظمة الواجهات والتصميم",
    svc2Desc:
      "مكتبات مكونات متناسقة تدعم الوضع الفاتح والداكن وتباين ألوان مريح وحركات تفاعلية سلسة.",
    svc3Title: "واجهات البرمجة والتكامل",
    svc3Desc:
      "تكامل متين مع خدمات REST APIs مع حالات تحميل واضحة وتصفية وترقيم صفحات ومعالجة أخطاء مرنة.",
    projectsEyebrow: "أعمالنا",
    projectsTitle: "المشاريع المميّزة",
    projectsDesc:
      "استكشف عروضنا التفاعلية المباشرة وتعرّف على المشاريع القادمة في الاستوديو.",
    proj1Title: "المتجر الإلكتروني (E-Store)",
    proj1Desc:
      "متجر تفاعلي يعمل عبر Fake Store API مع بحث مؤجّل (Debounce)، وتصفية، وترتيب، وترقيم صفحات، وسلة تسوق محفوظة.",
    badgeLive: "متاح الآن",
    proj1Cta: "افتح المتجر",
    proj2Title: "لوحة TaskFlow",
    proj2Desc:
      "مساحة عمل خفيفة لإدارة المهام واللوحات لفرق المنتجات عن بُعد مع دعم العمل دون اتصال.",
    proj3Title: "تحليلات Pulse",
    proj3Desc:
      "لوحة إحصائيات ويب تحترم الخصوصية برسوم بيانية واضحة دون ملفات تتبع.",
    badgeComingSoon: "قريباً",
    tooltipUnavailable: "غير متاح حالياً",
    contactTitle: "هل أنت مستعد لبناء مشروعك القادم؟",
    contactDesc:
      "راسلنا بتفاصيل فكرتك أو جرّب عرض المتجر الإلكتروني التفاعلي."
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll reveal ONCE per section via IntersectionObserver
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("reveal--visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal--visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  // 2. Disabled project cards: tap toggles tooltip, prevent accidental navigation
  document.querySelectorAll(".card--disabled").forEach((card) => {
    card.addEventListener("click", (event) => {
      event.preventDefault();
      card.classList.toggle("is-tooltip-open");
      console.log("[projects] clicked disabled card (unavailable)");
    });
    card.addEventListener("blur", () => {
      card.classList.remove("is-tooltip-open");
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        card.classList.toggle("is-tooltip-open");
      }
    });
  });
});
