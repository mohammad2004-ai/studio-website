/* ==========================================================================
   Masar Studio — Legal Page Logic (Hash-Synced Accessible Tabs + i18n)
   ========================================================================== */

window.PAGE_I18N = {
  en: {
    legalTitle: "Legal Information",
    legalSubtitle:
      "Clear policies explaining how Masar Studio handles data and demo store terms.",
    tabPrivacy: "Privacy Policy",
    tabTerms: "Terms & Conditions",
    privTitle: "Privacy Policy",
    privUpdated: "Last updated: December 2026",
    privH1: "1. Information We Store Locally",
    privP1:
      "This demo website does not require accounts or store personal information on a backend server. Preferences such as theme (light/dark), language (EN/AR), store view mode, and shopping cart items are saved locally in your browser via localStorage.",
    privH2: "2. Third-Party API Requests",
    privP2:
      "The E-Store page fetches sample catalog data from the public Fake Store API (fakestoreapi.com). No payment details or personal identifiers are transmitted.",
    privH3: "3. Clearing Your Data",
    privP3:
      "You can remove all locally stored preferences and cart items at any time by clearing your browser's site data for this page.",
    privH4: "4. Contact Regarding Privacy",
    privP4:
      "If you have any questions about this policy, contact our team at hello@masarstudio.example.",
    termsTitle: "Terms & Conditions",
    termsUpdated: "Last updated: December 2026",
    termsH1: "1. Demo Purpose",
    termsP1:
      "Masar Studio's website and E-Store are provided for demonstration and portfolio purposes only. No real orders are processed and no financial charges occur.",
    termsH2: "2. Product Data & Availability",
    termsP2:
      "Product names, images, descriptions, and prices displayed in the E-Store come directly from Fake Store API and may change without notice.",
    termsH3: "3. Intellectual Property",
    termsP3:
      "The layout, design system, and code structure of Masar Studio are original works created for this software studio showcase.",
    termsH4: "4. Updates to These Terms",
    termsP4:
      "We may revise these terms periodically to reflect new features or demo updates. Continued use of the site indicates acceptance of the latest version."
  },
  ar: {
    legalTitle: "المعلومات القانونية",
    legalSubtitle:
      "سياسات واضحة توضّح طريقة تعامل استوديو مسار مع البيانات وشروط استخدام المتجر التجريبي.",
    tabPrivacy: "سياسة الخصوصية",
    tabTerms: "الشروط والأحكام",
    privTitle: "سياسة الخصوصية",
    privUpdated: "آخر تحديث: ديسمبر 2026",
    privH1: "1. البيانات المخزّنة محلياً",
    privP1:
      "لا يتطلب هذا الموقع التجريبي إنشاء حسابات ولا يخزّن أي بيانات شخصية على خادم خارجي. يتم حفظ التفضيلات مثل المظهر (فاتح/داكن)، واللغة (العربية/الإنجليزية)، ووضع العرض، وعناصر السلة محلياً في متصفحك عبر localStorage.",
    privH2: "2. طلبات واجهات البرمجة الخارجية",
    privP2:
      "تجلب صفحة المتجر بيانات المنتجات التجريبية من Fake Store API (fakestoreapi.com). لا يتم إرسال أي بيانات دفع أو معلومات شخصية.",
    privH3: "3. مسح بياناتك",
    privP3:
      "يمكنك إزالة جميع التفضيلات وعناصر السلة المحفوظة محلياً في أي وقت من خلال مسح بيانات الموقع من إعدادات المتصفح.",
    privH4: "4. التواصل بخصوص الخصوصية",
    privP4:
      "إذا كان لديك أي استفسار حول هذه السياسة، يمكنك التواصل معنا عبر hello@masarstudio.example.",
    termsTitle: "الشروط والأحكام",
    termsUpdated: "آخر تحديث: ديسمبر 2026",
    termsH1: "1. الغرض التجريبي",
    termsP1:
      "تم إنشاء موقع استوديو مسار ومتجره الإلكتروني لأغراض العرض والتجربة فقط. لا يتم تنفيذ أي طلبات شراء حقيقية أو تحصيل أي مبالغ مالية.",
    termsH2: "2. بيانات المنتجات وتوافرها",
    termsP2:
      "أسماء المنتجات وصورها وأوصافها وأسعارها في المتجر تُجلب مباشرة من Fake Store API وقد تتغيّر دون إشعار مسبق.",
    termsH3: "3. الملكية الفكرية",
    termsP3:
      "التخطيط ونظام التصميم وبنية الشيفرة البرمجية لاستوديو مسار هي أعمال أصلية تم إعدادها لهذا العرض.",
    termsH4: "4. تحديث الشروط",
    termsP4:
      "قد نقوم بتحديث هذه الشروط من وقت لآخر لتواكب الميزات الجديدة، ويُعدّ استمرار استخدامك للموقع قبولاً بأحدث نسخة."
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(tabName, updateHash = false) {
    const target = tabName === "terms" ? "terms" : "privacy";

    tabs.forEach((tab) => {
      const isSelected = tab.dataset.tab === target;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
    });

    panels.forEach((panel) => {
      const isMatch = panel.id === `panel-${target}`;
      panel.hidden = !isMatch;
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }
    console.log(`[legal] active tab = ${target}`);
  }

  function syncFromHash() {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    activateTab(hash === "terms" ? "terms" : "privacy", false);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      activateTab(tab.dataset.tab, true);
    });

    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const isRtl = document.documentElement.getAttribute("dir") === "rtl";
        const moveNext = isRtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
        nextIndex = moveNext
          ? (index + 1) % tabs.length
          : (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex].dataset.tab, true);
      }
    });
  });

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
});
