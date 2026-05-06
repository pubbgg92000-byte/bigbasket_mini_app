const app = document.querySelector("#app");

const icons = {
  menu: `<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  cart: `<svg viewBox="0 0 24 24"><path d="M6 7h15l-2 9H8L6 4H3"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>`,
  search: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>`,
  home: `<svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></svg>`,
  shop: `<svg viewBox="0 0 24 24"><path d="M6 2h12l2 7H4l2-7Z"/><path d="M5 9v11h14V9"/></svg>`,
  orders: `<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  user: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.7-4 14.3-4 16 0"/></svg>`,
  address: `<svg viewBox="0 0 24 24"><path d="M12 21s7-5.3 7-12a7 7 0 1 0-14 0c0 6.7 7 12 7 12Z"/><circle cx="12" cy="9" r="2"/></svg>`,
  plus: `<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`,
  back: `<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>`,
  heart: `<svg viewBox="0 0 24 24"><path d="M20.8 5.6c-1.7-1.8-4.5-1.8-6.2 0L12 8.2 9.4 5.6a4.4 4.4 0 0 0-6.2 6.2L12 20l8.8-8.2a4.4 4.4 0 0 0 0-6.2Z"/></svg>`
};

const iconFor = {
  Vegetables: "🥦",
  Fruits: "🍎",
  Dairy: "🥛",
  Bakery: "🍞",
  Meat: "🍗",
  Beverages: "🧃",
  Staples: "🌾",
  Snacks: "🍿",
  Beauty: "🧴",
  Cleaning: "✨",
  Cooking: "🍳",
  Frozen: "❄",
  "Pet Care": "🐾",
  Baby: "🍼"
};

const categoryColor = {
  Fruits: "#fff2e3",
  Vegetables: "#e9f8ef",
  Dairy: "#eaf5ff",
  Bakery: "#fff3df",
  Meat: "#fff0f0",
  Beverages: "#edf7ff",
  Staples: "#fff9df",
  Snacks: "#fff1e8",
  Beauty: "#fff0f8",
  Cleaning: "#edf7f0",
  Cooking: "#fff5e7",
  Frozen: "#eef7ff",
  "Pet Care": "#f1f0ff",
  Baby: "#fff0f8"
};

const themes = [
  ["system", "System"],
  ["light", "Light"],
  ["dark", "Dark"],
  ["fresh", "Fresh"],
  ["sunset", "Sunset"],
  ["ocean", "Ocean"]
];

const categoryGroups = [
  ["Fresh", ["Fruits", "Vegetables", "Dairy", "Meat", "Bakery"]],
  ["Grocery & kitchen", ["Staples", "Cooking", "Cleaning"]],
  ["Snacks & drinks", ["Beverages", "Snacks", "Frozen"]],
  ["Beauty & household", ["Beauty", "Baby", "Pet Care"]]
];

const promoBanners = [
  ["Game On", "Fresh picks, snack combos, and daily deals ready for your basket.", "Play now"],
  ["Reorder & Save", "Your regular pantry products, rebuilt as quick picks.", "Order again"],
  ["Big Grocery Sale", "Budget staples, beverages, and cleaning essentials.", "Shop deals"]
];

let data = null;
let view = "home";
let drawerOpen = false;
let search = "";
let category = "";
let tag = "";
let sort = "recommended";
let stockOnly = false;
let selectedOrderId = "";
let searchRenderTimer = 0;
let authStep = "mobile";
let authMobile = "";
let toast = "";

async function request(path, body = null) {
  const options = body
    ? { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body) }
    : {};
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || result.error || "Request failed");
  return result;
}

async function load() {
  data = await request("/api/bootstrap");
  view = data.activeView || "home";
  render();
}

function money(value) {
  return `₹${Number(value).toFixed(Number(value) % 1 ? 1 : 0)}`;
}

function productById(productId) {
  return data.products.find((item) => item.id === productId);
}

function section(title, body, action = "") {
  return `<section class="app-section"><div class="section-head"><h2>${title}</h2>${action}</div>${body}</section>`;
}

function escapeAttr(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function normalizeSearch(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ies\b/g, "y")
    .replace(/s\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function productMatchesSearch(item, query) {
  const words = normalizeSearch(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const haystack = normalizeSearch([
    item.name,
    item.brand,
    item.category,
    ...(item.tags || [])
  ].join(" "));
  return words.every((word) => haystack.includes(word));
}

function show(message) {
  toast = message;
  render();
  window.setTimeout(() => {
    toast = "";
    render();
  }, 1900);
}

function logoMark() {
  return `<img class="brand-logo" src="/assets/s2dee-logo.svg" alt="S2Dee" />`;
}

async function action(path, body, message) {
  const result = await request(path, body);
  data = result.session || result;
  if (message) show(message);
  render();
}

async function legacyHome(actionName, fields = {}) {
  const result = await request("/fast_orderrr/home.php", { action: actionName, ...fields });
  data = result.session || result;
  render();
}

function go(next) {
  view = next;
  drawerOpen = false;
  request("/api/session/view", { view: next }).then((result) => {
    data = result;
    render();
  });
  render();
}

function loginScreen() {
  return `
    <main class="login-shell">
      <section class="login-panel">
        <div class="login-brand">
          <div class="brand-mark">${logoMark()}</div>
          <div>
            <strong>S2Dee</strong>
            <span>STORE TO DOOR</span>
          </div>
        </div>
        <div class="login-art">
          <img src="https://placehold.co/320x320/e8f6ec/1f7a4d.png?text=Fresh" alt="" />
          <img src="https://placehold.co/320x320/fff2df/cc5f18.png?text=Fast" alt="" />
          <img src="https://placehold.co/320x320/edf6ff/2463a6.png?text=S2Dee" alt="" />
        </div>
        <h1>${authStep === "mobile" ? "Enter Mobile Number" : "Enter OTP"}</h1>
        <form id="authForm" class="auth-form">
          ${authStep === "mobile" ? `
            <label class="field">
              <span>Mobile Number</span>
              <input name="mobile" inputmode="numeric" maxlength="10" placeholder="10 digit mobile" value="${authMobile}" required />
            </label>
            <button class="primary" type="submit">Send OTP</button>
          ` : `
            <p class="subtle">OTP sent to ${authMobile.replace(/^(\d{2})\d+(\d{2})$/, "$1******$2")}</p>
            <label class="field">
              <span>OTP</span>
              <input name="otp" inputmode="numeric" maxlength="6" placeholder="123456" required />
            </label>
            <button class="primary" type="submit">Verify OTP</button>
            <button class="outline full" type="button" data-change-mobile>Change Mobile</button>
          `}
        </form>
      </section>
      ${toast ? `<div class="toast">${toast}</div>` : ""}
    </main>
  `;
}

function topbar() {
  return `
    <header class="topbar">
      <div class="top-row">
        <button class="icon-btn" title="Menu" data-drawer>${icons.menu}</button>
        <div class="brand-mark">${logoMark()}</div>
        <div class="brand"><strong>S2Dee</strong><span>STORE TO DOOR</span></div>
        <select class="delivery-select" data-delivery-select aria-label="Delivery mode">
          <option value="express" ${data.deliveryMode === "express" ? "selected" : ""}>Express</option>
          <option value="schedule" ${data.deliveryMode === "schedule" ? "selected" : ""}>Schedule</option>
        </select>
        <button class="deliver" data-view="addresses"><span>Deliver to</span><strong>${activeAddress().pincode}</strong></button>
        <button class="icon-btn cart-icon" title="Cart" data-view="cart">${icons.cart}<span class="badge">${data.totals.count}</span></button>
      </div>
      <div class="search-row">
        <label class="searchbox"><input data-search placeholder="Search products" value="${escapeAttr(search)}" />${icons.search}</label>
      </div>
    </header>
  `;
}

function activeAddress() {
  return data.addresses.find((item) => item.id === data.activeAddress) || data.addresses[0];
}

function shell(content) {
  const showTopbar = view === "home";
  const showNav = view !== "cart";
  return `
    <main class="shell theme-${data.theme || "fresh"} view-${view}">
      ${showTopbar ? topbar() : ""}
      <section class="content">${content}</section>
      ${drawerOpen ? drawer() : ""}
      ${showNav ? bottomNav() : ""}
      ${toast ? `<div class="toast">${toast}</div>` : ""}
    </main>
  `;
}

function homeView() {
  return browseView("home");
}

function browseView(sourceView = "shop") {
  const list = filteredProducts();
  const isSearching = Boolean(search.trim());
  return shell(`
    <div class="address-strip"><span>${icons.address}<strong>${activeAddress().type}</strong> · ${activeAddress().label}</span><button class="outline" data-view="addresses">Change</button></div>
    ${isSearching ? "" : promoCarousel()}
    ${isSearching ? "" : section("Categories", categories())}
    ${filters()}
    <div class="section-row">
      <div>
        <h2 class="section-title tight">${isSearching ? `Results for "${escapeAttr(search.trim())}"` : category || "All Products"}</h2>
        <div class="inventory-summary">${list.length} products · ${data.products.reduce((sum, item) => sum + Number(item.stock || 0), 0)} units in inventory</div>
      </div>
    </div>
    <div class="product-grid">${list.map(productCard).join("") || emptyInline("No products found")}</div>
  `);
}

function promoCarousel() {
  return `<div class="promo-scroll">${promoBanners.map(([title, copy, cta], index) => `
    <article class="promo-card promo-${index + 1}">
      <div><span>S2Dee</span><h2>${title}</h2><p>${copy}</p><button>${cta}</button></div>
    </article>
  `).join("")}</div>`;
}

function emptyInline(title) {
  return `<div class="panel empty inline-empty"><div><h2>${title}</h2><button class="primary" data-clear-filters>Clear Search</button></div></div>`;
}

function categories() {
  return `<div class="category-groups">${categoryGroups.map(([group, names]) => `
    <div class="category-group">
      <h3>${group}</h3>
      <div class="category-grid">${names.filter((item) => data.categories.includes(item)).map(categoryCard).join("")}</div>
    </div>
  `).join("")}</div>`;
}

function categoryCard(item) {
  return `<button class="category-card ${category === item ? "active" : ""}" data-category="${item}">
    <span class="category-icon"><img src="${categoryImage(item)}" alt="" loading="lazy" /></span>
    <strong>${item}</strong>
  </button>`;
}

function categoryImage(item) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="18" fill="${categoryColor[item] || "#eef8e8"}"/>
      <circle cx="122" cy="34" r="24" fill="rgba(255,255,255,.65)"/>
      <text x="80" y="96" text-anchor="middle" dominant-baseline="middle" font-size="56">${iconFor[item] || "•"}</text>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function themePicker() {
  return `<div class="theme-grid">${themes.map(([keyName, label]) => `<button class="${(data.theme || "fresh") === keyName ? "active" : ""}" data-theme="${keyName}"><span></span>${label}</button>`).join("")}</div>`;
}

function filteredProducts() {
  return data.products.filter((item) => {
    const q = search.trim();
    const categoryOk = !category || item.category === category;
    const tagOk = !tag || item.tags?.includes(tag);
    const stockOk = !stockOnly || item.stock > 0;
    const searchOk = productMatchesSearch(item, q);
    return categoryOk && tagOk && stockOk && searchOk;
  }).sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "discount") return b.discount - a.discount;
    if (sort === "rating") return b.rating - a.rating;
    return b.stock - a.stock;
  });
}

function filters() {
  return `
    <div class="filter-bar">
      <select data-sort>
        <option value="recommended" ${sort === "recommended" ? "selected" : ""}>Recommended</option>
        <option value="price-low" ${sort === "price-low" ? "selected" : ""}>Price: Low to High</option>
        <option value="price-high" ${sort === "price-high" ? "selected" : ""}>Price: High to Low</option>
        <option value="discount" ${sort === "discount" ? "selected" : ""}>Best Discount</option>
        <option value="rating" ${sort === "rating" ? "selected" : ""}>Top Rated</option>
      </select>
      <button class="${stockOnly ? "active" : ""}" data-stock-toggle>In Stock</button>
      ${["Fresh", "Deal", "Budget", "Premium"].map((item) => `<button class="${tag === item ? "active" : ""}" data-tag="${item}">${item}</button>`).join("")}
      <button data-clear-filters>Clear</button>
    </div>
  `;
}

function shopView() {
  return shell(`
    <div class="page-head categories-head"><button class="icon-btn" data-view="home">${icons.back}</button><h1>Categories</h1><button class="icon-btn" data-view="home">${icons.search}</button></div>
    ${categories()}
  `);
}

function addUrlView() {
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="home">${icons.back}</button><h1>Add Product URL</h1></div>
    <form class="url-box" id="productUrlForm">
      <strong>Add Product URL</strong>
      <div class="row">
        <input name="product_url" placeholder="Paste product URL" />
        <select name="qty"><option>1</option><option>2</option><option>3</option><option>4</option></select>
        <button class="green-pill" type="submit">+ Add</button>
      </div>
    </form>
  `);
}

function productCard(item) {
  const line = data.cart.find((cartItem) => cartItem.productId === item.id);
  return `
    <article class="product">
      <span class="discount">${item.discount}% OFF</span>
      <button class="wishlist" title="Wishlist">${icons.heart}</button>
      <img src="${item.image}" alt="${item.name}" loading="lazy" />
      <div class="product-body">
        <div class="brand-small">${item.brand}</div>
        <h3>${item.name}</h3>
        <div class="subtle">${item.size} · ${item.eta || "Today"}</div>
        <div class="price">${money(item.price)} <del>${money(item.mrp)}</del></div>
        <div class="stock ${item.stock <= 0 ? "out" : item.stock < 8 ? "low" : ""}">${item.stock <= 0 ? "Out of stock" : `${item.stock} in stock`}</div>
        <div class="tag-row">${(item.tags || []).slice(0, 3).map((itemTag) => `<span>${itemTag}</span>`).join("")}</div>
        <div class="row between"><span class="rating">★ ${item.rating}</span>${item.stock <= 0 ? `<button class="outline add-btn" disabled>OUT</button>` : line ? qtyControl(item.id, line.qty) : `<button class="outline add-btn" data-add="${item.id}">ADD</button>`}</div>
      </div>
    </article>
  `;
}

function qtyControl(productId, qty) {
  return `<span class="qty small-qty"><button data-qty="${productId}" data-next="${qty - 1}">−</button><b>${qty}</b><button data-qty="${productId}" data-next="${qty + 1}">+</button></span>`;
}

function cartView() {
  const items = data.cart;
  return shell(`
    <div class="page-head basket-head"><button class="icon-btn" data-view="home">${icons.back}</button><div><h1>Basket</h1><div class="subtle">${activeAddress().type} · ${activeAddress().label}</div></div></div>
    ${items.length ? `
      <div class="saving-strip">Congrats! You're saving ${money(items.reduce((sum, line) => sum + Math.max(0, line.product.mrp - line.product.price) * line.qty, 0))}</div>
      <div class="delivery-tabs"><button class="active">Now · 32 mins</button><button>Later · 7 hrs</button></div>
      <button class="voucher-row">Apply Voucher <span>›</span></button>
      <section class="panel cart-items-panel">
        <div class="section-head"><h2>Delivery in 32 mins</h2><span>${items.length} Products</span></div>
        ${items.map(cartLine).join("")}
      </section>
      <section class="panel bill">
        <h2 class="compact-title">Bill Summary</h2>
        <div><span>Subtotal</span><strong>${money(data.totals.subtotal)}</strong></div>
        <div><span>Delivery</span><strong>${money(data.totals.delivery)}</strong></div>
        <div><span>Total</span><strong>${money(data.totals.total)}</strong></div>
      </section>
      <div class="cart-total"><div><span>Total</span><strong>${money(data.totals.total)}</strong></div><button data-place-order>Proceed to Pay</button></div>
    ` : empty("🛒", "Your basket is empty", "home", "Start Shopping")}
  `);
}

function cartLine(line) {
  return `
    <article class="cart-item">
      <img src="${line.product.image}" alt="${line.product.name}" />
      <div class="grow">
        <strong>${line.product.name}</strong>
        <div class="subtle">${line.product.size}</div>
        <div class="price">${money(line.product.price)} ${line.product.mrp > line.product.price ? `<del>${money(line.product.mrp)}</del>` : ""}</div>
      </div>
      ${qtyControl(line.productId, line.qty)}
    </article>
  `;
}

function ordersView() {
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="home">${icons.back}</button><h1>My Orders</h1></div>
    ${data.orders.length ? data.orders.map((order) => {
      const first = orderProducts(order)[0] || data.products[0];
      return `<button class="order-card order-button" data-order="${order.id}">
        <img src="${first.image}" alt="" />
        <span class="grow"><strong>${order.id}</strong><span class="subtle">${order.date}</span><span class="price">${money(order.total)}</span><span class="status ${order.status.toLowerCase()}">${order.status}</span></span>
      </button>`;
    }).join("") : empty("📦", "No orders yet", "shop", "Shop Now")}
  `);
}

function orderProducts(order) {
  return (order.items || []).map((item) => {
    const productId = typeof item === "string" ? item : item.productId;
    const product = data.products.find((entry) => entry.id === productId);
    return product ? { ...product, qty: typeof item === "string" ? 1 : Number(item.qty || 1), linePrice: Number(item.price || product.price) } : null;
  }).filter(Boolean);
}

function orderDetailsView() {
  const order = data.orders.find((item) => item.id === selectedOrderId) || data.orders[0];
  if (!order) return ordersView();
  const items = orderProducts(order);
  const active = activeAddress();
  const subtotal = items.reduce((sum, item) => sum + item.linePrice * item.qty, 0);
  const delivery = Math.max(0, Number(order.total || 0) - subtotal);
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="orders">${icons.back}</button><h1>Order Details</h1></div>
    <section class="panel order-detail-head">
      <div>
        <strong>${order.id}</strong>
        <div class="subtle">${order.date}</div>
      </div>
      <span class="status ${order.status.toLowerCase()}">${order.status}</span>
    </section>
    <section class="panel">
      <h2 class="compact-title">Items</h2>
      ${items.map((item) => `
        <div class="detail-line">
          <img src="${item.image}" alt="${item.name}" />
          <div class="grow">
            <strong>${item.name}</strong>
            <div class="subtle">${item.brand} · ${item.size}</div>
            <div class="subtle">Qty ${item.qty}</div>
          </div>
          <strong>${money(item.linePrice * item.qty)}</strong>
        </div>
      `).join("")}
    </section>
    <section class="panel bill">
      <h2 class="compact-title">Bill Summary</h2>
      <div><span>Item total</span><strong>${money(subtotal || order.total)}</strong></div>
      <div><span>Delivery</span><strong>${money(delivery)}</strong></div>
      <div><span>Total paid</span><strong>${money(order.total)}</strong></div>
      <div><span>Payment</span><strong>${order.payment || "Cash On Delivery"}</strong></div>
    </section>
    <section class="panel">
      <h2 class="compact-title">Delivery Address</h2>
      <strong>${active.type} · ${active.label}</strong>
      <div class="subtle">${active.city} ${active.pincode}</div>
    </section>
  `);
}

function accountView() {
  return shell(`
    <section class="panel account-card">
      <div class="avatar">${(data.user.firstName || "F")[0]}</div>
      <div><h2>${data.user.firstName} ${data.user.lastName}</h2><div class="subtle">${data.user.mobile}</div><div class="subtle">${data.user.email || "Email not bound"}</div></div>
    </section>
    ${accountRow("My Orders", "orders", icons.orders)}
    ${accountRow("Add New Address", "addAddress", icons.plus)}
    ${accountRow("Bind Email", "bindEmail", icons.user)}
    <section class="panel">
      <h2 class="compact-title">App Theme</h2>
      ${themePicker()}
    </section>
    <button class="account-row danger-row" data-logout>${icons.back}<strong>Logout</strong></button>
    <section class="panel coverage">
      <div class="coverage-head">${icons.address}<strong>Delivery Coverage Check</strong></div>
      <form class="coverage-body" id="bbnowForm">
        <div class="form-grid two no-pad">
          <label class="field"><span>Latitude</span><input name="lat" value="${activeAddress().lat}" /></label>
          <label class="field"><span>Longitude</span><input name="lng" value="${activeAddress().lng}" /></label>
        </div>
        <button class="primary" type="submit">Check Now</button>
      </form>
    </section>
    <h2 class="section-title">Saved Addresses</h2>
    ${addressesList()}
  `);
}

function accountRow(label, target, icon) {
  return `<button class="account-row" data-view="${target}"><span class="soft-icon">${icon}</span><strong>${label}</strong></button>`;
}

function addressesView() {
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="home">${icons.back}</button><h1>My Addresses</h1></div>
    ${addressesList()}
    <button class="primary full" data-view="addAddress">+ Add Address</button>
  `);
}

function addressesList() {
  return data.addresses.map((address) => `
    <article class="panel address-card">
      <div><strong>${address.type}${address.isDefault ? " · Default" : ""}</strong><div class="subtle">${address.label}, ${address.city}, ${address.pincode}</div></div>
      ${address.isDefault ? "" : `<button class="outline" data-delete-address="${address.id}">Delete</button>`}
    </article>
  `).join("");
}

function addAddressView() {
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="account">${icons.back}</button><h1>Add Address</h1></div>
    <form id="addressForm" class="panel form-grid">
      <label class="field"><span>Address Type</span><select name="type"><option>Home</option><option>Work</option><option>Other</option></select></label>
      <button class="outline full" type="button" data-detect-gps>Detect via GPS</button>
      <div class="form-grid two no-pad">
        <label class="field"><span>Latitude</span><input name="lat" value="17.5062" /></label>
        <label class="field"><span>Longitude</span><input name="lng" value="78.5491" /></label>
      </div>
      <div class="form-grid two no-pad">
        <label class="field"><span>First Name</span><input name="first_name" value="${data.user.firstName}" /></label>
        <label class="field"><span>Last Name</span><input name="last_name" value="${data.user.lastName}" /></label>
      </div>
      <label class="field"><span>Mobile</span><input name="mobile" value="${data.user.mobile}" /></label>
      <label class="field"><span>House / Flat</span><input name="house" required /></label>
      <label class="field"><span>Apartment</span><input name="apartment" /></label>
      <label class="field"><span>Landmark</span><input name="landmark" /></label>
      <label class="field"><span>Area / Locality</span><input name="area" required /></label>
      <label class="field"><span>Pincode</span><input name="pincode" value="500087" required /></label>
      <button class="primary" type="submit">Save Address</button>
    </form>
  `);
}

function bindEmailView() {
  return shell(`
    <div class="page-head"><button class="icon-btn" data-view="account">${icons.back}</button><h1>Bind Email</h1></div>
    <form id="emailForm" class="panel form-grid">
      <label class="field"><span>Email</span><input type="email" name="email" value="${data.user.email}" placeholder="you@example.com" required /></label>
      <button class="primary" type="submit">Save Email</button>
    </form>
  `);
}

function empty(icon, title, target, label) {
  return `<div class="panel empty"><div><div class="empty-art">${icon}</div><h2>${title}</h2><button class="primary" data-view="${target}">${label}</button></div></div>`;
}

function drawer() {
  const nav = [
    ["home", "Home", icons.home],
    ["cart", "My Cart", icons.cart],
    ["orders", "My Orders", icons.orders],
    ["addresses", "My Addresses", icons.address],
    ["addAddress", "Add Address", icons.plus],
    ["bindEmail", "Bind Email", icons.user],
    ["account", "Settings", icons.user]
  ];
  return `
    <div class="drawer-scrim" data-close-drawer>
      <aside class="drawer" data-drawer-panel>
        <div class="drawer-head"><div class="avatar">${(data.user.firstName || "F")[0]}</div><h2>${data.user.firstName} ${data.user.lastName}</h2><span>${data.user.mobile}</span></div>
        <nav class="drawer-nav">${nav.map(([key, label, icon]) => `<button class="${view === key ? "active" : ""}" data-view="${key}">${icon}${label}</button>`).join("")}<a class="telegram" href="https://t.me/" target="_blank" rel="noreferrer">Join Telegram Channel</a></nav>
        <button class="logout" data-logout>Logout</button>
      </aside>
    </div>
  `;
}

function bottomNav() {
  return `
    <nav class="nav">
      <button class="${view === "home" ? "active" : ""}" data-view="home">${icons.home}<span>Home</span></button>
      <button class="${view === "shop" ? "active" : ""}" data-view="shop">${icons.shop}<span>Categories</span></button>
      <button class="${view === "orders" ? "active" : ""}" data-view="orders">${icons.orders}<span>Order again</span></button>
      <button class="${view === "cart" ? "active" : ""}" data-view="cart">${icons.cart}<span class="badge">${data.totals.count}</span><span>Basket</span></button>
    </nav>
  `;
}

function render() {
  if (!data) return;
  if (!data.isAuthenticated) {
    app.innerHTML = loginScreen();
    bind();
    return;
  }
  const views = {
    home: homeView,
    shop: shopView,
    cart: cartView,
    orders: ordersView,
    orderDetails: orderDetailsView,
    account: accountView,
    addresses: addressesView,
    addAddress: addAddressView,
    bindEmail: bindEmailView
  };
  app.innerHTML = (views[view] || views.home)();
  bind();
}

function bind() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => go(button.dataset.view));
  });
  document.querySelector("[data-drawer]")?.addEventListener("click", () => {
    drawerOpen = true;
    render();
  });
  document.querySelector("[data-close-drawer]")?.addEventListener("click", () => {
    drawerOpen = false;
    render();
  });
  document.querySelector("[data-drawer-panel]")?.addEventListener("click", (event) => event.stopPropagation());
  document.querySelector("[data-search]")?.addEventListener("input", (event) => {
    search = event.target.value;
    if (search.trim()) {
      category = "";
      tag = "";
    }
    window.clearTimeout(searchRenderTimer);
    searchRenderTimer = window.setTimeout(() => {
      view = "home";
      render();
      window.requestAnimationFrame(() => {
        const input = document.querySelector("[data-search]");
        input?.focus();
        input?.setSelectionRange(search.length, search.length);
      });
    }, 350);
  });
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.category;
      search = "";
      view = "home";
      render();
    });
  });
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => action("/api/session/delivery", { mode: button.dataset.mode }));
  });
  document.querySelector("[data-delivery-select]")?.addEventListener("change", (event) => {
    action("/api/session/delivery", { mode: event.target.value });
  });
  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => action("/api/session/theme", { theme: button.dataset.theme }));
  });
  document.querySelector("[data-sort]")?.addEventListener("change", (event) => {
    sort = event.target.value;
    action("/api/session/filters", { sort, stockOnly: stockOnly ? "1" : "0" });
  });
  document.querySelector("[data-stock-toggle]")?.addEventListener("click", () => {
    stockOnly = !stockOnly;
    action("/api/session/filters", { sort, stockOnly: stockOnly ? "1" : "0" });
  });
  document.querySelectorAll("[data-tag]").forEach((button) => {
    button.addEventListener("click", () => {
      tag = tag === button.dataset.tag ? "" : button.dataset.tag;
      view = "home";
      render();
    });
  });
  document.querySelector("[data-clear-filters]")?.addEventListener("click", () => {
    search = "";
    category = "";
    tag = "";
    stockOnly = false;
    sort = "recommended";
    action("/api/session/filters", { sort, stockOnly: "0" });
  });
  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => action("/api/cart/add", { productId: button.dataset.add, qty: 1 }, "Added to cart"));
  });
  document.querySelectorAll("[data-qty]").forEach((button) => {
    button.addEventListener("click", () => action("/api/cart/update", { productId: button.dataset.qty, qty: button.dataset.next }));
  });
  document.querySelectorAll("[data-order]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedOrderId = button.dataset.order;
      view = "orderDetails";
      render();
    });
  });
  document.querySelector("[data-place-order]")?.addEventListener("click", () => action("/api/order/place", {}, "Order placed"));
  document.querySelectorAll("[data-delete-address]").forEach((button) => {
    button.addEventListener("click", () => action("/api/address/delete", { id: button.dataset.deleteAddress }, "Address deleted"));
  });
  document.querySelector("[data-logout]")?.addEventListener("click", () => action("/api/auth/logout", {}, "Logged out"));
  document.querySelector("[data-change-mobile]")?.addEventListener("click", async () => {
    await request("/fast_orderrr/index.php", { action: "change_mobile" });
    authStep = "mobile";
    authMobile = "";
    render();
  });
  document.querySelector("[data-detect-gps]")?.addEventListener("click", () => show("GPS set to Hyderabad service area"));

  document.querySelector("#authForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      if (authStep === "mobile") {
        authMobile = form.get("mobile");
        await request("/fast_orderrr/index.php", { action: "check_exist", mobile: authMobile });
        const result = await request("/fast_orderrr/index.php", {
          action: "send_otp",
          mobile: authMobile
        });
        authStep = "otp";
        show(result.live ? "OTP request sent" : `OTP sent. Demo OTP: ${result.demoOtp}`);
      } else {
        const result = await request("/fast_orderrr/index.php", { action: "verify_otp", otp: form.get("otp") });
        data = result.session;
        view = "home";
        show("Welcome");
      }
    } catch (error) {
      show(error.message);
    }
  });

  document.querySelector("#productUrlForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    await legacyHome("add_product_url", form);
    show("Product URL added");
  });
  document.querySelector("#addressForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    await request("/fast_orderrr/home.php", { action: "save_address", ...Object.fromEntries(new FormData(event.currentTarget)) }).then((result) => {
      data = result.session;
      view = "addresses";
      show("Address saved");
    });
  });
  document.querySelector("#emailForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const result = await request("/fast_orderrr/home.php", { action: "bind_email", ...Object.fromEntries(new FormData(event.currentTarget)) });
    data.user = result.user;
    view = "account";
    show("Email saved");
  });
  document.querySelector("#bbnowForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const result = await request("/fast_orderrr/home.php", { action: "check_bbnow", ...Object.fromEntries(new FormData(event.currentTarget)) });
    show(result.available ? `Available in ${result.eta}` : "Not available");
  });
}

load();
