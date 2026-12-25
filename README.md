# Masar Studio — Software Studio Website

A 3-page bilingual (**English LTR / Arabic RTL**) software studio website built with **semantic HTML, modern CSS, and vanilla JavaScript** — no frameworks, no backend, no database, and strictly relative paths throughout.

## Live Demo & Repository

- **Live Site (GitHub Pages):** <https://mohammad2004-ai.github.io/studio-website/>
- **GitHub Repository:** <https://github.com/mohammad2004-ai/studio-website>

## Project Structure

```text
studio-website/
├── index.html              # Landing page (Hero, Services, Projects, Contact)
├── store.html              # E-Store powered by Fake Store API
├── legal.html              # Privacy Policy & Terms and Conditions tabs
├── css/
│   └── styles.css          # Shared stylesheet (CSS Logical Properties + Light/Dark themes)
├── js/
│   ├── common.js           # Theme toggle, EN/AR RTL toggle, headroom header
│   ├── landing.js          # IntersectionObserver scroll reveal & disabled card tooltips
│   ├── store.js            # API fetch, filter/search/sort/paginate, cart & <dialog> modals
│   └── legal.js            # Hash-synced accessible tabs with keyboard navigation
├── images/
│   ├── demo.webm
│   ├── landing-light-en.png
│   ├── landing-dark-ar.png
│   ├── store-products.png
│   ├── store-cart-modal.png
│   └── legal-tabs.png
└── README.md
```

## Features Implemented

### Shared Across All 3 Pages
- Identical header and footer linking to `index.html`, `store.html`, `legal.html#privacy`, and `legal.html#terms`.
- **Light & Dark Themes:** defaults to system preference (`prefers-color-scheme`), toggle persisted in `localStorage`, built with CSS custom properties.
- **English (LTR) & Arabic (RTL):** updates `<html dir lang>`, saves choice in `localStorage`, uses CSS Logical Properties (`margin-inline`, `padding-inline`, `inset-inline-start`, `text-align: start`) in a single stylesheet, and flips directional icons in RTL.
- **Headroom Header:** hides when scrolling down, reappears when scrolling up, always visible at the top.
- **Responsive Layout:** mobile-first design targeting `375px` (mobile), `768px` (tablet), and `1280px` (desktop).

### Landing Page (`index.html`)
- Semantic HTML sections: Hero, Services, Projects, Contact, Footer.
- **3D & Motion Polish:** spinning 3D isometric cube inside the hero showcase, interactive cursor-tracking 3D tilt & radial glare on cards, ambient floating gradient orbs, button sheen sweep, animated nav underlines, and staggered floating metric boxes — all disabled when `prefers-reduced-motion: reduce` is enabled.
- Scroll reveal animation triggered **once** per section via `IntersectionObserver` (disabled when `prefers-reduced-motion: reduce` is enabled).
- 3 Project cards: active `E-Store` linking to `store.html`, and 2 disabled cards (`aria-disabled="true"`, muted styling, `Coming soon` badge, and `Unavailable` tooltip on hover, focus, and tap).

### E-Store (`store.html`)
- Fetches `GET https://fakestoreapi.com/products` (20 items) and `GET https://fakestoreapi.com/products/categories` (4 categories) **once** on load (HTTP `200`).
- Client-side pipeline in exact order: **filter → search (debounced 300ms) → sort → paginate (8 per page)**.
- Changing search, category filter, or sort resets to page `1`.
- Grid / List view toggle updating `aria-pressed` and persisted in `localStorage`.
- Skeleton cards + skeleton category dropdown while loading, button feedback on `Add to cart`, empty state with `Clear filters`, and error state with `Try again`.
- Native `<dialog>` modals (`showModal()`) for Product Details and Shopping Cart (persisted in `localStorage`, increment/decrement/remove/clear, scroll lock, `Esc`/backdrop close, and focus return).
- Renders API strings safely via `document.createElement` and `textContent` (zero untrusted `innerHTML`).

### Legal Page (`legal.html`)
- Two accessible tabs (`Privacy Policy` / `Terms & Conditions`) synced with URL hash (`legal.html#privacy` / `legal.html#terms`).
- Works with mouse and keyboard (`ArrowLeft`/`ArrowRight`, `Home`, `End`) and respects the same RTL/LTR and light/dark toggles.

## Verification & API Check

Tested locally on `http://localhost:8765/`:
- **Console Errors:** `0` errors across `index.html`, `store.html`, `legal.html#privacy`, and `legal.html#terms`.
- **Network Requests (`store.html`):**
  - `GET https://fakestoreapi.com/products` → HTTP `200` (fetched **1** time)
  - `GET https://fakestoreapi.com/products/categories` → HTTP `200` (fetched **1** time)
- **Relative Paths:** All `href`/`src` attributes in HTML are strictly relative.

## Screenshots

### Landing Page — English (Light Mode)
![Landing page light English](images/landing-light-en.png)

### Landing Page — Arabic RTL (Dark Mode)
![Landing page dark Arabic RTL](images/landing-dark-ar.png)

### E-Store — Loaded Products
![E-Store loaded products](images/store-products.png)

### E-Store — Shopping Cart Modal (`<dialog>`)
![E-Store cart modal](images/store-cart-modal.png)

### Legal Page — Terms & Conditions Tab (`#terms`)
![Legal page tabs](images/legal-tabs.png)

### Demo Video
A 16-second 1280×720 walkthrough covering the 3D Hero showcase, scroll reveals, Arabic RTL / Dark Mode toggles, E-Store search/filter/view-toggle/cart `<dialog>`, and Legal tabs:

- [Watch demo video (`images/demo.webm`)](images/demo.webm)

<video src="images/demo.webm" controls width="100%"></video>

### DevTools Network Tab
> **TODO before final submission:** Open `store.html` in Chrome/Edge, press `F12` → **Network** tab (filter by `Fetch/XHR`), reload, take a screenshot showing `products` and `categories` fetched once with HTTP `200`, save it as `images/network-tab.png`, and uncomment the line below:
> `![DevTools Network tab](images/network-tab.png)`

## How to Run Locally

1. Clone or download this repository as a ZIP and extract it to any folder.
2. Open `index.html` directly in a browser, or run a local server (e.g. VS Code Live Server or `python -m http.server 8765`).
