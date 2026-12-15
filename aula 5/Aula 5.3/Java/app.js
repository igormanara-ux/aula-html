"use strict";

/* ================= Configuração ================= */
const ALL = "todos";

const CATEGORIES = [
  { id: "principais", label: "Pratos Principais", short: "Principais", icon: "🍔" },
  { id: "entradas", label: "Entradas", short: "Entradas", icon: "🍟" },
  { id: "bebidas", label: "Bebidas", short: "Bebidas", icon: "🥤" },
  { id: "sobremesas", label: "Sobremesas", short: "Sobremesas", icon: "🍰" }
];

// Tamanhos só para pratos principais (acréscimo sobre o preço base)
const SIZES = [
  { id: "regular", label: "Regular", add: 0 },
  { id: "grande", label: "Grande", add: 6 },
  { id: "familia", label: "Família", add: 12 }
];

const DELIVERY_FEE = 5;
const FREE_DELIVERY_FROM = 80;
const MAX_QTY = 20;
const WHATSAPP_NUMBER = ""; // ex.: "5511999999999" — vazio deixa o usuário escolher o contato
const STORAGE_KEYS = { cart: "goodfood:cart", favorites: "goodfood:favorites" };

/* ================= Persistência ================= */
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado / sem espaço: segue sem salvar */
  }
}

/* ================= Estado ================= */
const state = {
  screen: "home",
  category: ALL,
  search: "",
  onlySpicy: false,
  favoritesOnly: false,
  currentProduct: null,
  size: null,
  addons: new Set(), // índices do array product.addons
  qty: 1,
  cart: [],
  favorites: new Set(),
  cartOpen: false,
  lastFocus: null
};

/* ================= Referências do DOM ================= */
const $ = (selector) => document.querySelector(selector);

const els = {
  home: $("#home-screen"),
  detail: $("#detail-screen"),
  search: $("#search-input"),
  categoryList: $("#category-list"),
  catPrev: $("#cat-prev"),
  catNext: $("#cat-next"),
  spicyFilter: $("#spicy-filter"),
  promo: $("#promo"),
  sections: $("#menu-sections"),
  navItems: document.querySelectorAll("[data-nav]"),
  cartBadge: $("#cart-badge"),

  backBtn: $("#back-btn"),
  detailFav: $("#detail-fav"),
  detailMedia: $("#detail-media"),
  detailImg: $("#detail-img"),
  detailCategory: $("#detail-category"),
  detailSpicy: $("#detail-spicy"),
  detailName: $("#detail-name"),
  detailPrice: $("#detail-price"),
  detailRatingValue: $("#detail-rating-value"),
  detailRatingCount: $("#detail-rating-count"),
  detailDesc: $("#detail-desc"),
  sizeGroup: $("#size-group"),
  sizeOptions: $("#size-options"),
  addonGroup: $("#addon-group"),
  addonOptions: $("#addon-options"),
  notes: $("#detail-notes"),
  qtyMinus: $("#qty-minus"),
  qtyPlus: $("#qty-plus"),
  qtyValue: $("#qty-value"),
  detailTotal: $("#detail-total"),
  addToCartBtn: $("#add-to-cart"),

  cartModal: $("#cart-modal"),
  cartClose: $("#cart-close"),
  cartEmpty: $("#cart-empty"),
  cartList: $("#cart-list"),
  cartSummary: $("#cart-summary"),
  cartSubtotal: $("#cart-subtotal"),
  cartFee: $("#cart-fee"),
  cartTotal: $("#cart-total"),
  deliveryHint: $("#delivery-hint"),
  deliveryBar: $("#delivery-bar"),
  checkoutBtn: $("#checkout-btn"),
  clearCartBtn: $("#clear-cart"),

  toast: $("#toast")
};

/* ================= Utilitários ================= */
const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const normalize = (text) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const pluralize = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`;

const getCategory = (id) => CATEGORIES.find((c) => c.id === id);
const getProduct = (id) => MENU_PRODUCTS.find((p) => p.id === id);
const getSize = (id) => SIZES.find((s) => s.id === id);
const hasSizes = (product) => product.category === "principais";
const iconFor = (categoryId) => (getCategory(categoryId) || {}).icon || "🍽️";

/* ================= Regras de preço ================= */
function unitPrice(product, sizeId, addonIndexes) {
  const sizeAdd = sizeId ? getSize(sizeId).add : 0;
  const addonsAdd = addonIndexes.reduce((sum, i) => sum + product.addons[i].price, 0);
  return product.price + sizeAdd + addonsAdd;
}

function detailTotal() {
  return unitPrice(state.currentProduct, state.size, [...state.addons]) * state.qty;
}

function cartTotals() {
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const fee = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { count, subtotal, fee, total: subtotal + fee };
}

/* ================= Filtros ================= */
function matchesFilters(product) {
  const term = normalize(state.search.trim());
  const matchSpicy = !state.onlySpicy || product.spicy;
  const matchSearch = !term || normalize(`${product.name} ${product.desc}`).includes(term);
  return matchSpicy && matchSearch;
}

function productsOf(categoryId) {
  return MENU_PRODUCTS.filter((p) => p.category === categoryId && matchesFilters(p));
}

/* ================= Renderização: categorias ================= */
function renderCategories() {
  const chips = [{ id: ALL, short: "Todos", icon: "🍽️" }, ...CATEGORIES];

  els.categoryList.innerHTML = chips
    .map((c) => {
      const active = !state.favoritesOnly && c.id === state.category;
      return `
        <button type="button" class="chip${active ? " is-active" : ""}" data-category="${c.id}" aria-pressed="${active}">
          <span class="chip__icon" aria-hidden="true">${c.icon}</span>
          <span>${c.short}</span>
        </button>`;
    })
    .join("");

  updateCategoryArrows();
}

function updateCategoryArrows() {
  const { scrollLeft, scrollWidth, clientWidth } = els.categoryList;
  els.catPrev.disabled = scrollLeft <= 2;
  els.catNext.disabled = scrollLeft + clientWidth >= scrollWidth - 2;
}

/* ================= Renderização: cardápio ================= */
function productCardTemplate(p) {
  const fav = state.favorites.has(p.id);
  return `
    <article class="product-card">
      <div class="product-card__media" data-emoji="${iconFor(p.category)}">
        <img src="${p.img}" alt="" loading="lazy" draggable="false">
        ${p.spicy ? '<span class="tag-spicy">🌶️ Picante</span>' : ""}
        <button type="button" class="fav-btn${fav ? " is-active" : ""}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav ? "Remover dos" : "Adicionar aos"} favoritos: ${escapeHTML(p.name)}">♥</button>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__name">
          <button type="button" class="product-card__link" data-open="${p.id}">${escapeHTML(p.name)}</button>
        </h3>
        <p class="product-card__rating"><span aria-hidden="true">⭐</span> <strong>${p.rating.toFixed(1)}</strong> (${p.reviews})</p>
        <div class="product-card__footer">
          <span class="product-card__price price">${formatBRL(p.price)}</span>
          <button type="button" class="add-btn" data-quick="${p.id}" aria-label="Adicionar ${escapeHTML(p.name)} ao pedido">+</button>
        </div>
      </div>
    </article>`;
}

function sectionTemplate({ id, title, icon, products, layout }) {
  const isCarousel = layout === "carousel";
  const actions = isCarousel
    ? `<div class="menu-section__actions">
         <div class="row-arrows">
           <button type="button" class="carousel__btn" data-row-scroll="-1" aria-label="Anteriores em ${title}">‹</button>
           <button type="button" class="carousel__btn" data-row-scroll="1" aria-label="Próximos em ${title}">›</button>
         </div>
         <button type="button" class="link-btn" data-category="${id}">Ver todos</button>
       </div>`
    : "";

  return `
    <section class="menu-section" id="section-${id}" aria-labelledby="title-${id}">
      <div class="menu-section__head">
        <h2 class="menu-section__title" id="title-${id}">
          <span aria-hidden="true">${icon}</span> ${title}
          <span class="menu-section__count">${products.length}</span>
        </h2>
        ${actions}
      </div>
      <div class="product-row product-row--${layout}" ${isCarousel ? "data-drag-scroll" : ""}>
        ${products.map(productCardTemplate).join("")}
      </div>
    </section>`;
}

function emptyTemplate(message) {
  return `
    <div class="empty-state">
      <span class="empty-state__icon" aria-hidden="true">🔎</span>
      <p>${message}</p>
      <button type="button" class="btn-secondary" data-action="reset-filters">Limpar filtros</button>
    </div>`;
}

function renderMenu() {
  let html = "";

  if (state.favoritesOnly) {
    const favs = MENU_PRODUCTS.filter((p) => state.favorites.has(p.id) && matchesFilters(p));
    html = favs.length
      ? sectionTemplate({ id: "favoritos", title: "Seus favoritos", icon: "❤️", products: favs, layout: "grid" })
      : emptyTemplate(state.favorites.size
          ? "Nenhum favorito com esses filtros."
          : "Você ainda não tem favoritos. Toque no ♥ de um prato para salvar aqui.");
  } else if (state.category === ALL) {
    html = CATEGORIES.map((c) => ({ ...c, products: productsOf(c.id) }))
      .filter((c) => c.products.length)
      .map((c) => sectionTemplate({ id: c.id, title: c.label, icon: c.icon, products: c.products, layout: "carousel" }))
      .join("");
    if (!html) html = emptyTemplate("Nenhum prato encontrado. Tente outro termo.");
  } else {
    const c = getCategory(state.category);
    const products = productsOf(c.id);
    html = products.length
      ? sectionTemplate({ id: c.id, title: c.label, icon: c.icon, products, layout: "grid" })
      : emptyTemplate(`Nenhum item em ${c.label} com esses filtros.`);
  }

  els.sections.innerHTML = html;
}

function selectCategory(categoryId) {
  state.category = categoryId;
  state.favoritesOnly = false;
  renderCategories();
  renderMenu();
  setActiveNav("home");
  if (categoryId !== ALL) els.sections.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetFilters() {
  state.search = "";
  state.onlySpicy = false;
  els.search.value = "";
  els.spicyFilter.checked = false;
  renderMenu();
}

/* ================= Favoritos ================= */
function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  save(STORAGE_KEYS.favorites, [...state.favorites]);

  const fav = state.favorites.has(id);
  const name = getProduct(id).name;
  showToast(fav ? `❤️ ${name} salvo nos favoritos` : `${name} removido dos favoritos`);

  if (state.screen === "detail") renderDetailFav();

  // Na lista de favoritos o item precisa sumir/aparecer; nas outras, só atualiza os botões (mantém a rolagem)
  if (state.favoritesOnly) return renderMenu();
  document.querySelectorAll(`[data-fav="${id}"]`).forEach((btn) => {
    btn.classList.toggle("is-active", fav);
    btn.setAttribute("aria-pressed", fav);
    btn.setAttribute("aria-label", `${fav ? "Remover dos" : "Adicionar aos"} favoritos: ${name}`);
  });
}

function renderDetailFav() {
  const fav = state.favorites.has(state.currentProduct.id);
  els.detailFav.classList.toggle("is-active", fav);
  els.detailFav.setAttribute("aria-pressed", fav);
  els.detailFav.setAttribute("aria-label", fav ? "Remover dos favoritos" : "Adicionar aos favoritos");
}

/* ================= Detalhes ================= */
function renderSizeOptions() {
  const p = state.currentProduct;
  els.sizeOptions.innerHTML = SIZES.map(
    (s) => `
      <label class="size-option">
        <input type="radio" name="size" value="${s.id}" ${s.id === state.size ? "checked" : ""}>
        <span class="size-option__box">
          <span class="size-option__label">${s.label}</span>
          <span class="size-option__price">${formatBRL(p.price + s.add)}</span>
        </span>
      </label>`
  ).join("");
}

function renderAddonOptions() {
  const addons = state.currentProduct.addons || [];
  els.addonOptions.innerHTML = addons
    .map(
      (a, i) => `
      <label class="extra-option">
        <input type="checkbox" value="${i}" ${state.addons.has(i) ? "checked" : ""}>
        <span class="extra-option__switch" aria-hidden="true"></span>
        <span class="extra-option__name">${escapeHTML(a.name)}</span>
        <span class="extra-option__price">+ ${formatBRL(a.price)}</span>
      </label>`
    )
    .join("");
}

function renderDetailTotal() {
  els.qtyValue.textContent = state.qty;
  els.qtyMinus.disabled = state.qty <= 1;
  els.qtyPlus.disabled = state.qty >= MAX_QTY;
  els.detailTotal.textContent = formatBRL(detailTotal());
}

function renderDetail() {
  const p = state.currentProduct;
  const category = getCategory(p.category);

  els.detailMedia.classList.remove("is-fallback");
  els.detailMedia.dataset.emoji = category.icon;
  els.detailImg.hidden = false;
  els.detailImg.src = p.img;
  els.detailImg.alt = p.name;

  els.detailCategory.textContent = `${category.icon} ${category.short}`;
  els.detailSpicy.hidden = !p.spicy;
  els.detailName.textContent = p.name;
  els.detailPrice.textContent = formatBRL(p.price);
  els.detailRatingValue.textContent = p.rating.toFixed(1);
  els.detailRatingCount.textContent = `(${p.reviews} avaliações)`;
  els.detailDesc.textContent = p.desc;
  els.notes.value = "";

  els.sizeGroup.hidden = !hasSizes(p);
  els.addonGroup.hidden = !(p.addons && p.addons.length);

  renderDetailFav();
  renderSizeOptions();
  renderAddonOptions();
  renderDetailTotal();
}

function openDetails(id) {
  const product = getProduct(id);
  if (!product) return;

  state.lastFocus = document.activeElement;
  state.currentProduct = product;
  state.size = hasSizes(product) ? "regular" : null;
  state.addons = new Set();
  state.qty = 1;

  renderDetail();
  showScreen("detail");
  els.detailName.focus({ preventScroll: true });
}

function closeDetails() {
  showScreen("home");
  if (state.lastFocus && document.contains(state.lastFocus)) {
    state.lastFocus.focus({ preventScroll: true });
  }
}

/* ================= Navegação ================= */
let homeScroll = 0;

function showScreen(name) {
  if (name === "detail") homeScroll = window.scrollY;

  state.screen = name;
  document.body.dataset.screen = name;
  els.home.hidden = name !== "home";
  els.detail.hidden = name !== "detail";

  window.scrollTo({ top: name === "home" ? homeScroll : 0, behavior: "instant" });
}

function setActiveNav(name) {
  els.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.nav === name));
}

function handleNav(name) {
  if (state.screen !== "home") showScreen("home");

  switch (name) {
    case "home":
      state.favoritesOnly = false;
      state.category = ALL;
      renderCategories();
      renderMenu();
      setActiveNav("home");
      window.scrollTo({ top: 0, behavior: "smooth" });
      break;
    case "offers":
      setActiveNav("offers");
      els.promo.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    case "cart":
      openCart();
      break;
    case "favorites":
      state.favoritesOnly = true;
      renderCategories();
      renderMenu();
      setActiveNav("favorites");
      els.sections.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
  }
}

/* ================= Carrinho ================= */
function cartKey(item) {
  return [item.id, item.size || "", item.addons.map((a) => a.name).sort().join("+"), item.notes.toLowerCase()].join("|");
}

function addItem({ product, size, addonIndexes, notes, qty }) {
  const indexes = [...addonIndexes].sort((a, b) => a - b);
  const item = {
    uid: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    id: product.id,
    size,
    addons: indexes.map((i) => product.addons[i]),
    notes,
    qty,
    unitPrice: unitPrice(product, size, indexes)
  };
  item.key = cartKey(item);

  const existing = state.cart.find((i) => i.key === item.key);
  if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
  else state.cart.push(item);

  commitCart();
  bumpBadge();
}

function quickAdd(id) {
  const product = getProduct(id);
  if (!product) return;
  addItem({ product, size: hasSizes(product) ? "regular" : null, addonIndexes: [], notes: "", qty: 1 });
  showToast(`✓ ${product.name} adicionado`);
}

function addToCart() {
  const p = state.currentProduct;
  addItem({ product: p, size: state.size, addonIndexes: state.addons, notes: els.notes.value.trim(), qty: state.qty });
  showToast(`✓ ${state.qty}× ${p.name} adicionado ao pedido`);
  closeDetails();
}

function changeQty(uid, delta) {
  const item = state.cart.find((i) => i.uid === uid);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeItem(uid);
  else {
    item.qty = Math.min(MAX_QTY, item.qty);
    commitCart();
  }
}

function removeItem(uid) {
  const item = state.cart.find((i) => i.uid === uid);
  state.cart = state.cart.filter((i) => i.uid !== uid);
  commitCart();
  if (item) showToast(`${getProduct(item.id).name} removido`);
}

function clearCart() {
  if (!state.cart.length) return;
  if (!window.confirm("Esvaziar todo o carrinho?")) return;
  state.cart = [];
  commitCart();
}

function commitCart() {
  save(STORAGE_KEYS.cart, state.cart);
  renderBadge();
  if (state.cartOpen) renderCart();
}

function renderBadge() {
  const { count } = cartTotals();
  els.cartBadge.textContent = count > 99 ? "99+" : count;
  els.cartBadge.hidden = count === 0;
}

function bumpBadge() {
  els.cartBadge.classList.remove("is-bump");
  void els.cartBadge.offsetWidth; // reinicia a animação
  els.cartBadge.classList.add("is-bump");
}

function itemDetailsText(item) {
  const parts = [];
  if (item.size) parts.push(getSize(item.size).label);
  item.addons.forEach((a) => parts.push(`+ ${a.name}`));
  return parts.join(" · ");
}

function cartItemTemplate(item) {
  const p = getProduct(item.id);
  const details = itemDetailsText(item);
  const name = escapeHTML(p.name);
  return `
    <li class="cart-item" data-uid="${item.uid}">
      <div class="cart-item__media" data-emoji="${iconFor(p.category)}">
        <img src="${p.img}" alt="" loading="lazy" draggable="false">
      </div>
      <div class="cart-item__info">
        <h3 class="cart-item__name">${name}</h3>
        ${details ? `<p class="cart-item__details">${escapeHTML(details)}</p>` : ""}
        ${item.notes ? `<p class="cart-item__notes">“${escapeHTML(item.notes)}”</p>` : ""}
        <div class="cart-item__bottom">
          <div class="qty qty--sm" role="group" aria-label="Quantidade de ${name}">
            <button type="button" class="qty__btn" data-cart-action="dec" aria-label="Diminuir ${name}">−</button>
            <span class="qty__value">${item.qty}</span>
            <button type="button" class="qty__btn" data-cart-action="inc" aria-label="Aumentar ${name}" ${item.qty >= MAX_QTY ? "disabled" : ""}>+</button>
          </div>
          <strong class="cart-item__price">${formatBRL(item.unitPrice * item.qty)}</strong>
        </div>
      </div>
      <button type="button" class="cart-item__remove" data-cart-action="remove" aria-label="Remover ${name}">🗑</button>
    </li>`;
}

function renderCart() {
  const { count, subtotal, fee, total } = cartTotals();
  const empty = count === 0;

  els.cartEmpty.hidden = !empty;
  els.cartList.hidden = empty;
  els.cartSummary.hidden = empty;
  if (empty) return;

  els.cartList.innerHTML = state.cart.map(cartItemTemplate).join("");

  els.cartSubtotal.textContent = formatBRL(subtotal);
  els.cartFee.textContent = fee === 0 ? "Grátis" : formatBRL(fee);
  els.cartFee.classList.toggle("is-free", fee === 0);
  els.cartTotal.textContent = formatBRL(total);

  const missing = FREE_DELIVERY_FROM - subtotal;
  els.deliveryHint.innerHTML = missing > 0
    ? `Faltam <strong>${formatBRL(missing)}</strong> para entrega grátis`
    : "<strong>🎉 Você ganhou entrega grátis!</strong>";
  els.deliveryBar.style.width = `${Math.min(100, (subtotal / FREE_DELIVERY_FROM) * 100)}%`;
  els.deliveryBar.classList.toggle("is-complete", missing <= 0);
}

/* ================= Modal do carrinho ================= */
function openCart() {
  state.lastFocus = document.activeElement;
  state.cartOpen = true;
  renderCart();
  els.cartModal.hidden = false;
  document.body.classList.add("no-scroll");
  setActiveNav("cart");
  els.cartClose.focus();
}

function closeCart() {
  if (!state.cartOpen) return;
  state.cartOpen = false;
  els.cartModal.hidden = true;
  document.body.classList.remove("no-scroll");
  setActiveNav(state.favoritesOnly ? "favorites" : "home");
  if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus({ preventScroll: true });
}

function trapFocus(e) {
  const focusables = [...els.cartModal.querySelectorAll("button:not([disabled]), [href], input, textarea")]
    .filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function checkout() {
  const { subtotal, fee, total } = cartTotals();
  if (!state.cart.length) return;

  const lines = state.cart.map((item) => {
    const p = getProduct(item.id);
    const details = itemDetailsText(item);
    let line = `• ${item.qty}x ${p.name}${details ? ` (${details})` : ""} — ${formatBRL(item.unitPrice * item.qty)}`;
    if (item.notes) line += `\n   Obs.: ${item.notes}`;
    return line;
  });

  const message = [
    "Olá! Quero fazer um pedido no *Good Food* 🍔",
    "",
    ...lines,
    "",
    `Subtotal: ${formatBRL(subtotal)}`,
    `Entrega: ${fee === 0 ? "Grátis" : formatBRL(fee)}`,
    `*Total: ${formatBRL(total)}*`
  ].join("\n");

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const win = window.open(url, "_blank", "noopener");

  if (!win) window.alert(`Resumo do pedido:\n\n${message.replace(/\*/g, "")}`);
  showToast("💬 Abrindo o WhatsApp com seu pedido…");
}

/* ================= Toast ================= */
let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
}

/* ================= Arrastar para rolar (mouse) ================= */
const drag = { el: null, startX: 0, startScroll: 0, moved: false, suppressClick: false };

function onDragStart(e) {
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  const el = e.target.closest("[data-drag-scroll]");
  if (!el) return;
  Object.assign(drag, { el, startX: e.clientX, startScroll: el.scrollLeft, moved: false });
}

function onDragMove(e) {
  if (!drag.el) return;
  const dx = e.clientX - drag.startX;
  if (!drag.moved && Math.abs(dx) > 6) {
    drag.moved = true;
    drag.el.classList.add("is-dragging");
  }
  if (drag.moved) drag.el.scrollLeft = drag.startScroll - dx;
}

function onDragEnd() {
  if (!drag.el) return;
  if (drag.moved) {
    drag.suppressClick = true;
    setTimeout(() => (drag.suppressClick = false), 0);
  }
  drag.el.classList.remove("is-dragging");
  drag.el = null;
}

/* ================= Eventos ================= */
function bindEvents() {
  // Busca e filtros
  els.search.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderMenu();
  });

  els.spicyFilter.addEventListener("change", (e) => {
    state.onlySpicy = e.target.checked;
    renderMenu();
  });

  els.categoryList.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-category]");
    if (chip) selectCategory(chip.dataset.category);
  });

  els.catPrev.addEventListener("click", () => els.categoryList.scrollBy({ left: -els.categoryList.clientWidth * 0.8 }));
  els.catNext.addEventListener("click", () => els.categoryList.scrollBy({ left: els.categoryList.clientWidth * 0.8 }));
  els.categoryList.addEventListener("scroll", updateCategoryArrows, { passive: true });
  window.addEventListener("resize", updateCategoryArrows);

  // Roda do mouse rola o carrossel de categorias na horizontal
  els.categoryList.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const { scrollLeft, scrollWidth, clientWidth } = els.categoryList;
      const atEdge = (e.deltaY < 0 && scrollLeft <= 0) || (e.deltaY > 0 && scrollLeft + clientWidth >= scrollWidth - 1);
      if (atEdge) return;
      e.preventDefault();
      els.categoryList.scrollBy({ left: e.deltaY, behavior: "instant" });
    },
    { passive: false }
  );

  // Home: cards, favoritos, adição rápida, "ver todos", setas das linhas
  els.home.addEventListener("click", (e) => {
    const t = e.target;
    const fav = t.closest("[data-fav]");
    const quick = t.closest("[data-quick]");
    const open = t.closest("[data-open]");
    const goto = t.closest(".menu-section [data-category]");
    const rowScroll = t.closest("[data-row-scroll]");
    const reset = t.closest('[data-action="reset-filters"]');

    if (fav) return toggleFavorite(Number(fav.dataset.fav));
    if (quick) return quickAdd(Number(quick.dataset.quick));
    if (goto) return selectCategory(goto.dataset.category);
    if (reset) return resetFilters();
    if (rowScroll) {
      const row = rowScroll.closest(".menu-section").querySelector(".product-row");
      return row.scrollBy({ left: Number(rowScroll.dataset.rowScroll) * row.clientWidth * 0.85 });
    }
    if (open) return openDetails(Number(open.dataset.open));
  });

  // Detalhes
  els.backBtn.addEventListener("click", closeDetails);
  els.detailFav.addEventListener("click", () => toggleFavorite(state.currentProduct.id));

  els.sizeOptions.addEventListener("change", (e) => {
    state.size = e.target.value;
    renderDetailTotal();
  });

  els.addonOptions.addEventListener("change", (e) => {
    const index = Number(e.target.value);
    if (e.target.checked) state.addons.add(index);
    else state.addons.delete(index);
    renderDetailTotal();
  });

  els.qtyMinus.addEventListener("click", () => {
    state.qty = Math.max(1, state.qty - 1);
    renderDetailTotal();
  });

  els.qtyPlus.addEventListener("click", () => {
    state.qty = Math.min(MAX_QTY, state.qty + 1);
    renderDetailTotal();
  });

  els.addToCartBtn.addEventListener("click", addToCart);

  // Navegação inferior
  els.navItems.forEach((item) => item.addEventListener("click", () => handleNav(item.dataset.nav)));

  // Carrinho
  els.cartModal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-cart]")) return closeCart();

    const actionBtn = e.target.closest("[data-cart-action]");
    if (!actionBtn) return;
    const uid = actionBtn.closest("[data-uid]").dataset.uid;
    const action = actionBtn.dataset.cartAction;

    if (action === "inc") changeQty(uid, 1);
    else if (action === "dec") changeQty(uid, -1);
    else if (action === "remove") removeItem(uid);

    // mantém o foco no mesmo controle depois de re-renderizar
    const sameBtn = els.cartList.querySelector(`[data-uid="${uid}"] [data-cart-action="${action}"]`);
    if (sameBtn && !sameBtn.disabled) sameBtn.focus();
    else if (!state.cart.length) els.cartClose.focus();
  });

  els.checkoutBtn.addEventListener("click", checkout);
  els.clearCartBtn.addEventListener("click", clearCart);

  // Teclado
  document.addEventListener("keydown", (e) => {
    if (state.cartOpen) {
      if (e.key === "Escape") closeCart();
      if (e.key === "Tab") trapFocus(e);
      return;
    }
    if (e.key === "Escape" && state.screen === "detail") closeDetails();
  });

  // Arrastar carrosséis com o mouse
  document.addEventListener("pointerdown", onDragStart);
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onDragEnd);
  window.addEventListener("pointercancel", onDragEnd);
  document.addEventListener(
    "click",
    (e) => {
      if (!drag.suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
      drag.suppressClick = false;
    },
    true
  );

  // Imagem que não carrega: mostra o emoji da categoria
  document.addEventListener(
    "error",
    (e) => {
      if (e.target.tagName !== "IMG") return;
      e.target.hidden = true;
      e.target.parentElement.classList.add("is-fallback");
    },
    true
  );
}

/* ================= Inicialização ================= */
function restoreState() {
  const savedCart = load(STORAGE_KEYS.cart, []);
  state.cart = Array.isArray(savedCart)
    ? savedCart.filter((i) => i && getProduct(i.id) && i.qty > 0 && typeof i.unitPrice === "number")
    : [];

  const savedFavs = load(STORAGE_KEYS.favorites, []);
  state.favorites = new Set(Array.isArray(savedFavs) ? savedFavs.filter((id) => getProduct(id)) : []);
}

function init() {
  restoreState();
  renderCategories();
  renderMenu();
  renderBadge();
  bindEvents();
}

init();
