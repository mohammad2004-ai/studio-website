/* ==========================================================================
   Masar Studio — E-Store Logic
   Fake Store API fetch (once) -> filter -> search (debounced) -> sort -> paginate
   Uses createElement / textContent strictly (no untrusted innerHTML).
   ========================================================================== */

window.PAGE_I18N = {
  en: {
    storeTitle: "Masar E-Store",
    storeSubtitle:
      "Browse sample products from Fake Store API with search, filters, sorting, pagination, and a local cart.",
    searchLabel: "Search products",
    searchPlaceholder: "Search by product title...",
    categoryLabel: "Category",
    allCategories: "All categories",
    sortLabel: "Sort by",
    sortDefault: "Featured",
    sortLowHigh: "Price: Low to High",
    sortHighLow: "Price: High to Low",
    viewGrid: "Grid",
    viewList: "List",
    addToCart: "Add to cart",
    adding: "Adding...",
    added: "Added ✓",
    detailsBtn: "Details",
    detailsHeading: "Product Details",
    cartHeading: "Shopping Cart",
    cartEmpty: "Your cart is currently empty.",
    cartTotal: "Total",
    clearCart: "Clear cart",
    remove: "Remove",
    prev: "Previous",
    next: "Next",
    noResultsTitle: "No products match",
    clearFilters: "Clear filters",
    errorTitle: "Could not load products",
    errorDesc: "Please check your connection and try again.",
    tryAgain: "Try again",
    showingPrefix: "Showing",
    showingOf: "of"
  },
  ar: {
    storeTitle: "متجر مسار الإلكتروني",
    storeSubtitle:
      "تصفّح منتجات تجريبية من Fake Store API مع البحث والتصفية والترتيب والترقيم وسلة تسوق محلية.",
    searchLabel: "البحث عن منتج",
    searchPlaceholder: "ابحث باسم المنتج...",
    categoryLabel: "التصنيف",
    allCategories: "جميع التصنيفات",
    sortLabel: "الترتيب حسب",
    sortDefault: "المميّز",
    sortLowHigh: "السعر: من الأقل إلى الأعلى",
    sortHighLow: "السعر: من الأعلى إلى الأقل",
    viewGrid: "شبكة",
    viewList: "قائمة",
    addToCart: "أضف إلى السلة",
    adding: "جارٍ الإضافة...",
    added: "تمت الإضافة ✓",
    detailsBtn: "التفاصيل",
    detailsHeading: "تفاصيل المنتج",
    cartHeading: "سلة التسوق",
    cartEmpty: "سلة التسوق فارغة حالياً.",
    cartTotal: "الإجمالي",
    clearCart: "تفريغ السلة",
    remove: "حذف",
    prev: "السابق",
    next: "التالي",
    noResultsTitle: "لا توجد منتجات مطابقة لـ",
    clearFilters: "مسح الفلاتر",
    errorTitle: "تعذّر تحميل المنتجات",
    errorDesc: "يرجى التحقق من الاتصال والمحاولة مجدداً.",
    tryAgain: "حاول مرة أخرى",
    showingPrefix: "عرض",
    showingOf: "من"
  }
};

(function () {
  "use strict";

  const API_PRODUCTS = "https://fakestoreapi.com/products";
  const API_CATEGORIES = "https://fakestoreapi.com/products/categories";
  const CART_KEY = "masar_cart";
  const VIEW_KEY = "masar_view";
  const PAGE_SIZE = 8;

  const state = {
    allProducts: [],
    categories: [],
    category: "all",
    search: "",
    sort: "default",
    currentPage: 1,
    view: localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid",
    cart: loadCart(),
    loading: false,
    error: false
  };

  let lastTriggerEl = null;

  const t = (key) => window.StudioCommon.t(key);

  const els = {};

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  }

  function formatPrice(value) {
    return `$${Number(value).toFixed(2)}`;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function debounce(fn, delay) {
    let timerId;
    return function (...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ------------------------------------------------------------------------
  // Cart Operations
  // ------------------------------------------------------------------------

  function updateCartBadge(animate = false) {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    els.cartBadge.textContent = String(totalQty);
    if (animate) {
      els.cartBadge.classList.remove("cart-badge--pop");
      void els.cartBadge.offsetWidth;
      els.cartBadge.classList.add("cart-badge--pop");
    }
  }

  function addToCart(product, triggerBtn) {
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = t("adding");
    }

    setTimeout(() => {
      const existing = state.cart.find((item) => item.id === product.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          qty: 1
        });
      }
      saveCart();
      updateCartBadge(true);
      console.log(`[cart] added product ${product.id}`);

      if (triggerBtn) {
        triggerBtn.textContent = t("added");
        setTimeout(() => {
          triggerBtn.disabled = false;
          triggerBtn.textContent = t("addToCart");
        }, 700);
      }
    }, 180);
  }

  function changeCartQty(productId, delta) {
    const idx = state.cart.findIndex((item) => item.id === productId);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
      console.log(`[cart] removed product ${productId}`);
    } else {
      console.log(`[cart] updated product ${productId} qty = ${state.cart[idx].qty}`);
    }
    saveCart();
    updateCartBadge(false);
    renderCartModal();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((item) => item.id !== productId);
    saveCart();
    updateCartBadge(false);
    console.log(`[cart] removed product ${productId}`);
    renderCartModal();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    updateCartBadge(false);
    console.log("[cart] cleared");
    renderCartModal();
  }

  // ------------------------------------------------------------------------
  // Modals (<dialog> with showModal(), scroll lock, backdrop close, focus return)
  // ------------------------------------------------------------------------

  function openDialog(dialog, trigger) {
    lastTriggerEl = trigger || document.activeElement;
    document.body.classList.add("modal-open");
    dialog.showModal();
  }

  function closeDialog(dialog) {
    dialog.close();
  }

  function bindDialogEvents(dialog, closeBtn) {
    closeBtn.addEventListener("click", () => closeDialog(dialog));
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        closeDialog(dialog);
      }
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
    });
  }

  function openProductModal(product, trigger) {
    els.productModalBody.textContent = "";

    const grid = el("div", "modal-product-grid");

    const imgWrap = el("div", "modal-product-img");
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;
    imgWrap.appendChild(img);

    const info = el("div");
    info.appendChild(el("p", "product-category", product.category));
    info.appendChild(el("h3", "", product.title));
    info.appendChild(el("p", "product-price", formatPrice(product.price)));
    info.appendChild(el("p", "", product.description));

    const addBtn = el("button", "btn btn-primary", t("addToCart"));
    addBtn.type = "button";
    addBtn.addEventListener("click", () => addToCart(product, addBtn));
    info.appendChild(addBtn);

    grid.appendChild(imgWrap);
    grid.appendChild(info);
    els.productModalBody.appendChild(grid);

    openDialog(els.productModal, trigger);
    console.log(`[modal] opened product ${product.id}`);
  }

  function renderCartModal() {
    els.cartModalBody.textContent = "";
    els.cartModalFooter.textContent = "";

    if (state.cart.length === 0) {
      els.cartModalBody.appendChild(el("p", "", t("cartEmpty")));
      return;
    }

    const list = el("ul", "cart-list");
    state.cart.forEach((item) => {
      const li = el("li", "cart-item");

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;

      const meta = el("div");
      meta.appendChild(el("p", "cart-item-title", item.title));
      meta.appendChild(el("p", "cart-item-price", `${formatPrice(item.price)} × ${item.qty}`));

      const controls = el("div", "cart-item-controls");
      const minusBtn = el("button", "qty-btn", "−");
      minusBtn.type = "button";
      minusBtn.setAttribute("aria-label", `Decrease quantity of ${item.title}`);
      minusBtn.addEventListener("click", () => changeCartQty(item.id, -1));

      const qtyText = el("span", "", String(item.qty));
      qtyText.style.minWidth = "1.2rem";
      qtyText.style.textAlign = "center";

      const plusBtn = el("button", "qty-btn", "+");
      plusBtn.type = "button";
      plusBtn.setAttribute("aria-label", `Increase quantity of ${item.title}`);
      plusBtn.addEventListener("click", () => changeCartQty(item.id, 1));

      const removeBtn = el("button", "btn btn-danger", t("remove"));
      removeBtn.type = "button";
      removeBtn.style.padding = "0.35rem 0.6rem";
      removeBtn.style.fontSize = "0.78rem";
      removeBtn.addEventListener("click", () => removeFromCart(item.id));

      controls.append(minusBtn, qtyText, plusBtn, removeBtn);
      li.append(img, meta, controls);
      list.appendChild(li);
    });

    els.cartModalBody.appendChild(list);

    const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalEl = el("strong", "", `${t("cartTotal")}: ${formatPrice(total)}`);
    totalEl.style.fontSize = "1.1rem";

    const clearBtn = el("button", "btn btn-secondary", t("clearCart"));
    clearBtn.type = "button";
    clearBtn.addEventListener("click", clearCart);

    els.cartModalFooter.append(totalEl, clearBtn);
  }

  // ------------------------------------------------------------------------
  // Data Pipeline: filter -> search -> sort -> paginate
  // ------------------------------------------------------------------------

  function getProcessedProducts() {
    // 1. Filter by category
    let items =
      state.category === "all"
        ? state.allProducts.slice()
        : state.allProducts.filter((p) => p.category === state.category);

    // 2. Search by title
    const query = state.search.trim().toLowerCase();
    if (query) {
      items = items.filter((p) => p.title.toLowerCase().includes(query));
    }

    // 3. Sort by price
    if (state.sort === "price-asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      items.sort((a, b) => b.price - a.price);
    }

    return items;
  }

  // ------------------------------------------------------------------------
  // Rendering
  // ------------------------------------------------------------------------

  function applyViewMode() {
    const isList = state.view === "list";
    els.products.classList.toggle("products-grid--list", isList);
    els.viewGridBtn.setAttribute("aria-pressed", String(!isList));
    els.viewListBtn.setAttribute("aria-pressed", String(isList));
  }

  function renderSkeletons() {
    els.products.textContent = "";
    els.pagination.textContent = "";
    els.statusText.textContent = "";
    for (let i = 0; i < PAGE_SIZE; i += 1) {
      els.products.appendChild(el("div", "skeleton skeleton-card"));
    }
  }

  function renderCategories() {
    els.categorySelect.textContent = "";
    const allOpt = el("option", "", t("allCategories"));
    allOpt.value = "all";
    els.categorySelect.appendChild(allOpt);

    state.categories.forEach((cat) => {
      const opt = el("option", "", cat.charAt(0).toUpperCase() + cat.slice(1));
      opt.value = cat;
      els.categorySelect.appendChild(opt);
    });

    els.categorySelect.value = state.category;
    els.categorySkeleton.hidden = true;
    els.categorySelect.hidden = false;
  }

  function renderErrorState() {
    els.products.textContent = "";
    els.pagination.textContent = "";
    els.statusText.textContent = "";

    const panel = el("div", "state-panel state-panel--error");
    panel.appendChild(el("h2", "", t("errorTitle")));
    panel.appendChild(el("p", "", t("errorDesc")));

    const retryBtn = el("button", "btn btn-primary", t("tryAgain"));
    retryBtn.type = "button";
    retryBtn.addEventListener("click", fetchStoreData);
    panel.appendChild(retryBtn);

    els.products.appendChild(panel);
  }

  function renderEmptyState() {
    els.products.textContent = "";
    els.pagination.textContent = "";
    els.statusText.textContent = "";

    const panel = el("div", "state-panel");
    const msg = state.search.trim()
      ? `${t("noResultsTitle")} "${state.search.trim()}"`
      : `${t("noResultsTitle")} "${state.category}"`;
    panel.appendChild(el("h2", "", msg));

    const resetBtn = el("button", "btn btn-secondary", t("clearFilters"));
    resetBtn.type = "button";
    resetBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "all";
      state.sort = "default";
      state.currentPage = 1;
      els.searchInput.value = "";
      els.categorySelect.value = "all";
      els.sortSelect.value = "default";
      console.log("[filter] cleared all filters");
      render();
    });
    panel.appendChild(resetBtn);

    els.products.appendChild(panel);
  }

  function renderPagination(totalPages) {
    els.pagination.textContent = "";
    if (totalPages <= 1) return;

    const prevBtn = el("button", "page-btn", t("prev"));
    prevBtn.type = "button";
    prevBtn.disabled = state.currentPage === 1;
    prevBtn.addEventListener("click", () => {
      if (state.currentPage > 1) {
        state.currentPage -= 1;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    els.pagination.appendChild(prevBtn);

    for (let page = 1; page <= totalPages; page += 1) {
      const btn = el("button", "page-btn", String(page));
      btn.type = "button";
      if (page === state.currentPage) {
        btn.setAttribute("aria-current", "page");
      }
      btn.addEventListener("click", () => {
        state.currentPage = page;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      els.pagination.appendChild(btn);
    }

    const nextBtn = el("button", "page-btn", t("next"));
    nextBtn.type = "button";
    nextBtn.disabled = state.currentPage === totalPages;
    nextBtn.addEventListener("click", () => {
      if (state.currentPage < totalPages) {
        state.currentPage += 1;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    els.pagination.appendChild(nextBtn);
  }

  function render() {
    applyViewMode();

    if (state.loading) {
      renderSkeletons();
      return;
    }

    if (state.error) {
      renderErrorState();
      return;
    }

    const processed = getProcessedProducts();
    const total = processed.length;

    if (total === 0) {
      renderEmptyState();
      return;
    }

    const totalPages = Math.ceil(total / PAGE_SIZE);
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const start = (state.currentPage - 1) * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);
    const pageItems = processed.slice(start, start + PAGE_SIZE);

    els.statusText.textContent = `${t("showingPrefix")} ${start + 1}–${end} ${t("showingOf")} ${total}`;

    els.products.textContent = "";
    pageItems.forEach((product) => {
      const card = el("article", "product-card");

      const imgBtn = el("button", "product-image-btn");
      imgBtn.type = "button";
      imgBtn.setAttribute("aria-label", product.title);
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.title;
      img.loading = "lazy";
      imgBtn.appendChild(img);
      imgBtn.addEventListener("click", () => openProductModal(product, imgBtn));

      const body = el("div", "product-body");
      body.appendChild(el("span", "product-category", product.category));

      const heading = el("h2", "product-title");
      const titleBtn = el("button", "product-title-btn", product.title);
      titleBtn.type = "button";
      titleBtn.addEventListener("click", () => openProductModal(product, titleBtn));
      heading.appendChild(titleBtn);
      body.appendChild(heading);

      body.appendChild(el("p", "product-price", formatPrice(product.price)));

      const actions = el("div", "product-actions");
      const addBtn = el("button", "btn btn-primary", t("addToCart"));
      addBtn.type = "button";
      addBtn.addEventListener("click", () => addToCart(product, addBtn));

      const detailsBtn = el("button", "btn btn-secondary", t("detailsBtn"));
      detailsBtn.type = "button";
      detailsBtn.addEventListener("click", () => openProductModal(product, detailsBtn));

      actions.append(addBtn, detailsBtn);
      body.appendChild(actions);

      card.append(imgBtn, body);
      els.products.appendChild(card);
    });

    renderPagination(totalPages);
  }

  // ------------------------------------------------------------------------
  // Fetch Once from Fake Store API
  // ------------------------------------------------------------------------

  async function fetchStoreData() {
    state.loading = true;
    state.error = false;
    els.categorySkeleton.hidden = false;
    els.categorySelect.hidden = true;
    renderSkeletons();

    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(API_PRODUCTS),
        fetch(API_CATEGORIES)
      ]);

      if (!prodRes.ok || !catRes.ok) {
        throw new Error(`HTTP error (${prodRes.status}, ${catRes.status})`);
      }

      const [products, categories] = await Promise.all([
        prodRes.json(),
        catRes.json()
      ]);

      state.allProducts = Array.isArray(products) ? products : [];
      state.categories = Array.isArray(categories) ? categories : [];
      state.loading = false;

      console.log(
        `[api] loaded ${state.allProducts.length} products and ${state.categories.length} categories`
      );
      renderCategories();
      render();
    } catch (err) {
      state.loading = false;
      state.error = true;
      els.categorySkeleton.hidden = true;
      console.error("[api] failed to load store data:", err);
      renderErrorState();
    }
  }

  window.onLangChange = () => {
    if (els.categorySelect && state.categories.length > 0) {
      renderCategories();
    }
    if (els.products) {
      render();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    els.searchInput = document.getElementById("search-input");
    els.categorySelect = document.getElementById("category-select");
    els.categorySkeleton = document.getElementById("category-skeleton");
    els.sortSelect = document.getElementById("sort-select");
    els.statusText = document.getElementById("status-text");
    els.viewGridBtn = document.getElementById("view-grid-btn");
    els.viewListBtn = document.getElementById("view-list-btn");
    els.products = document.getElementById("products-container");
    els.pagination = document.getElementById("pagination");
    els.cartOpenBtn = document.getElementById("cart-open-btn");
    els.cartBadge = document.getElementById("cart-badge");
    els.productModal = document.getElementById("product-modal");
    els.productModalClose = document.getElementById("product-modal-close");
    els.productModalBody = document.getElementById("product-modal-body");
    els.cartModal = document.getElementById("cart-modal");
    els.cartModalClose = document.getElementById("cart-modal-close");
    els.cartModalBody = document.getElementById("cart-modal-body");
    els.cartModalFooter = document.getElementById("cart-modal-footer");

    bindDialogEvents(els.productModal, els.productModalClose);
    bindDialogEvents(els.cartModal, els.cartModalClose);

    els.cartOpenBtn.addEventListener("click", () => {
      renderCartModal();
      openDialog(els.cartModal, els.cartOpenBtn);
    });

    const handleSearch = debounce((value) => {
      state.search = value;
      state.currentPage = 1;
      console.log(`[search] running for "${value.trim()}"`);
      render();
    }, 300);

    els.searchInput.addEventListener("input", (event) => {
      handleSearch(event.target.value);
    });

    els.categorySelect.addEventListener("change", (event) => {
      state.category = event.target.value;
      state.currentPage = 1;
      console.log(`[filter] category = ${state.category}`);
      render();
    });

    els.sortSelect.addEventListener("change", (event) => {
      state.sort = event.target.value;
      state.currentPage = 1;
      console.log(`[sort] mode = ${state.sort}`);
      render();
    });

    els.viewGridBtn.addEventListener("click", () => {
      state.view = "grid";
      localStorage.setItem(VIEW_KEY, "grid");
      console.log("[view] switched to grid");
      applyViewMode();
    });

    els.viewListBtn.addEventListener("click", () => {
      state.view = "list";
      localStorage.setItem(VIEW_KEY, "list");
      console.log("[view] switched to list");
      applyViewMode();
    });

    updateCartBadge(false);
    applyViewMode();
    fetchStoreData();
  });
})();
