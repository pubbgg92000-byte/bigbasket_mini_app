import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);
const liveApiOrigin = process.env.LIVE_API_ORIGIN || "";
const liveAccessKey = process.env.LIVE_ACCESS_KEY || "";
let liveCookie = "";

const categories = [
  "Vegetables", "Fruits", "Dairy", "Bakery", "Meat", "Beverages", "Staples",
  "Snacks", "Beauty", "Cleaning", "Cooking", "Frozen", "Pet Care", "Baby"
];

const categoryColors = {
  Vegetables: ["e8f6ec", "1f7a4d"],
  Fruits: ["fff2df", "cc5f18"],
  Dairy: ["edf6ff", "2463a6"],
  Bakery: ["fff1d8", "8a5a17"],
  Meat: ["fff0f0", "b03236"],
  Beverages: ["e9f7fb", "12748a"],
  Staples: ["f6f1df", "7a6117"],
  Snacks: ["fff5e6", "b76016"],
  Beauty: ["f7efff", "7140a4"],
  Cleaning: ["eef8f5", "147560"],
  Cooking: ["f7f0e9", "7b5030"],
  Frozen: ["eef7ff", "2d6f9f"],
  "Pet Care": ["f3f0ff", "5a4ca0"],
  Baby: ["fff0f8", "b33f7a"],
  Custom: ["eef3f0", "1f7a4d"]
};

function productImage(name, category) {
  const [bg, fg] = categoryColors[category] || categoryColors.Custom;
  return `https://placehold.co/520x390/${bg}/${fg}.png?text=${encodeURIComponent(name)}`;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (value || row.length) rows.push([...row, value]);
      row = [];
      value = "";
      if (char === "\r" && next === "\n") index += 1;
    } else {
      value += char;
    }
  }
  if (value || row.length) rows.push([...row, value]);
  return rows;
}

function normalizeProduct(raw, index) {
  const category = raw.category || "Custom";
  const name = raw.name || `Product ${index + 1}`;
  const price = Number(raw.price || 1);
  const mrp = Number(raw.mrp || price);
  const discount = Number(raw.discount || Math.max(0, Math.round((1 - price / Math.max(mrp, price)) * 100)));
  return {
    id: raw.id || `sku_${String(index + 1).padStart(4, "0")}`,
    brand: raw.brand || "S2Dee",
    name,
    size: raw.size || "1 pc",
    price,
    mrp,
    discount,
    category,
    image: raw.image || productImage(name, category),
    rating: Number(raw.rating || 4.2),
    stock: Number(raw.stock || 0),
    tags: Array.isArray(raw.tags) ? raw.tags : String(raw.tags || "Daily,Pantry").split(",").map((tag) => tag.trim()).filter(Boolean),
    eta: raw.eta || "Today"
  };
}

async function loadProductsFromDatabase() {
  try {
    if (process.env.GOOGLE_SHEET_CSV_URL) {
      const response = await fetch(process.env.GOOGLE_SHEET_CSV_URL, { signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const rows = parseCsv(await response.text());
        const headers = rows.shift().map((item) => item.trim());
        return rows.map((row, index) => normalizeProduct(Object.fromEntries(headers.map((header, cell) => [header, row[cell] || ""])), index));
      }
    }
    const file = await readFile(join(root, "data", "products.json"), "utf8");
    const parsed = JSON.parse(file);
    return Array.isArray(parsed) ? parsed.map(normalizeProduct) : [];
  } catch {
    return [];
  }
}

const products = [
  ["p_mixveg", "PRECIA", "5 Mix Vegetable", "1 kg", 148.1, 200, 26, "Vegetables", "", 3.9],
  ["p_tomato", "FRESHO!", "Local Tomato", "500 g", 23.5, 44, 47, "Vegetables", "", 4.2],
  ["p_coriander", "FRESHO!", "Coriander Leaves Without Roots", "100 g", 15, 29, 48, "Vegetables", "", 4.1],
  ["p_ladies", "FRESHO!", "Ladies' Fingers", "250 g", 15, 21, 29, "Vegetables", "", 4.0],
  ["p_potato", "FRESHO!", "Potato", "1 kg", 22, 43, 49, "Vegetables", "", 4.4],
  ["p_gourd", "FRESHO!", "Baby Bottle Gourd", "1 pc", 23, 42, 45, "Vegetables", "", 3.8],
  ["p_methi", "FRESHO!", "Methi/Venthaya Keerai - Cleaned", "100 g", 24.8, 31, 20, "Vegetables", "", 4.0],
  ["p_cauliflower", "FRESHO!", "Cauliflower - Small", "1 pc", 35.2, 44, 20, "Vegetables", "", 3.7],
  ["p_beetroot", "FRESHO!", "Beetroot", "500 g", 29, 44, 34, "Vegetables", "", 4.1],
  ["p_onion", "FRESHO!", "Onion", "1 kg", 33, 58, 43, "Vegetables", "", 4.2],
  ["p_cabbage", "FRESHO!", "Cabbage", "1 pc", 28, 39, 28, "Vegetables", "", 3.9],
  ["p_palak", "FRESHO!", "Palak", "250 g", 22, 34, 35, "Vegetables", "", 4.0],
  ["p_cucumber", "FRESHO!", "Cucumber", "500 g", 31, 48, 35, "Vegetables", "", 4.1],
  ["p_curry", "FRESHO!", "Curry Leaves", "100 g", 18, 32, 44, "Vegetables", "", 4.3],
  ["p_brinjal", "FRESHO!", "Purple Brinjal", "500 g", 41, 62, 34, "Vegetables", "", 3.8],
  ["p_coccinia", "FRESHO!", "Coccinia", "500 g", 34, 49, 31, "Vegetables", "", 3.9],
  ["p_broadbeans", "FRESHO!", "Broad Beans", "500 g", 39, 62, 37, "Vegetables", "", 4.0],
  ["p_ridge", "FRESHO!", "Ridge Gourd", "500 g", 35, 54, 35, "Vegetables", "", 4.0],
  ["p_apple", "FRESHO!", "Apple Royal Gala", "4 pcs", 139, 189, 26, "Fruits", "", 4.5],
  ["p_banana", "FRESHO!", "Banana Robusta", "1 kg", 52, 68, 24, "Fruits", "", 4.4],
  ["p_milk", "HERITAGE", "Toned Milk", "500 ml", 29, 31, 6, "Dairy", "", 4.6],
  ["p_bread", "BB BAKERY", "Sandwich Bread", "400 g", 45, 55, 18, "Bakery", "", 4.2],
  ["p_cola", "THUMS UP", "Soft Drink Bottle", "750 ml", 40, 45, 11, "Beverages", "", 4.3],
  ["p_noodles", "MAGGI", "Masala Noodles", "560 g", 114, 126, 10, "Snacks", "", 4.7],
  ["p_oil", "FORTUNE", "Sunflower Oil", "1 L", 147, 175, 16, "Staples", "", 4.5]
].map(([id, brand, name, size, price, mrp, discount, category, image, rating]) => ({
  id,
  brand,
  name,
  size,
  price,
  mrp,
  discount,
  category,
  image: productImage(name, category),
  rating,
  stock: Math.max(0, Math.floor((rating * 13 + price) % 42)),
  tags: [
    discount >= 35 ? "Deal" : "Daily",
    price <= 40 ? "Budget" : "Premium",
    ["Vegetables", "Fruits", "Dairy"].includes(category) ? "Fresh" : "Pantry"
  ],
  eta: category === "Frozen" ? "Today evening" : "10-20 mins"
}));

const moreProducts = {
  Vegetables: ["Carrot", "Green Peas", "French Beans", "Green Capsicum", "Red Capsicum", "Green Chilli", "Ginger", "Garlic", "Drumstick", "Raw Banana", "Sweet Corn", "Mushroom Button"],
  Fruits: ["Orange", "Pomegranate", "Watermelon", "Papaya", "Mango", "Kiwi", "Pear", "Muskmelon", "Dragon Fruit", "Guava", "Grapes", "Pineapple"],
  Dairy: ["Curd", "Paneer", "Butter", "Cheese Slices", "Ghee", "Lassi", "Flavoured Milk", "Greek Yogurt", "Cream", "Buttermilk", "Cheese Cubes", "Milkshake"],
  Bakery: ["Brown Bread", "Pav Buns", "Burger Buns", "Fruit Cake", "Croissant", "Garlic Bread", "Rusk", "Muffins", "Pizza Base", "Cookies", "Tea Cake", "Multigrain Bread"],
  Meat: ["Chicken Curry Cut", "Chicken Breast", "Eggs 12 Pack", "Fish Fillet", "Prawns", "Mutton Curry Cut", "Chicken Sausage", "Fish Steak", "Country Eggs", "Chicken Wings"],
  Beverages: ["Mineral Water", "Orange Juice", "Tender Coconut Water", "Soda", "Lemon Drink", "Cold Coffee", "Green Tea", "Energy Drink", "Apple Juice", "Iced Tea", "Mango Drink", "Tonic Water"],
  Staples: ["Sona Masoori Rice", "Basmati Rice", "Wheat Atta", "Toor Dal", "Moong Dal", "Sugar", "Salt", "Besan", "Poha", "Sooji", "Ragi Flour", "Jaggery"],
  Snacks: ["Potato Chips", "Nachos", "Khakhra", "Mixture", "Popcorn", "Protein Bar", "Cream Biscuits", "Dark Chocolate", "Namkeen", "Wafers", "Cup Noodles", "Trail Mix"],
  Beauty: ["Hand Wash", "Body Lotion", "Face Wash", "Shampoo", "Conditioner", "Toothpaste", "Soap Bar", "Deodorant", "Hair Oil", "Sunscreen"],
  Cleaning: ["Dishwash Liquid", "Floor Cleaner", "Laundry Detergent", "Toilet Cleaner", "Glass Cleaner", "Garbage Bags", "Scrub Pads", "Fabric Softener", "Room Freshener", "Disinfectant Spray"],
  Cooking: ["Olive Oil", "Mustard Oil", "Garam Masala", "Turmeric Powder", "Chilli Powder", "Coriander Powder", "Pasta", "Tomato Ketchup", "Vinegar", "Soy Sauce", "Coconut Milk", "Baking Powder"],
  Frozen: ["Frozen Green Peas", "French Fries", "Veg Nuggets", "Chicken Nuggets", "Frozen Paratha", "Ice Cream Tub", "Frozen Corn", "Spring Rolls", "Cheese Sticks", "Frozen Berries"],
  "Pet Care": ["Dog Food", "Cat Food", "Pet Shampoo", "Dog Treats", "Cat Litter", "Pet Bowl", "Puppy Food", "Chew Sticks"],
  Baby: ["Baby Wipes", "Diapers", "Baby Lotion", "Baby Shampoo", "Baby Cereal", "Feeding Bottle", "Baby Soap", "Baby Oil"]
};

Object.entries(moreProducts).forEach(([category, names]) => {
  names.forEach((name, index) => {
    const sizeOptions = ["250 g", "500 g", "1 kg", "1 pc", "500 ml", "1 L", "Pack of 2"];
    const price = Math.round(18 + ((name.length * 11 + index * 17) % 280));
    const discount = 5 + ((name.length + index * 3) % 45);
    const mrp = Math.round(price / (1 - discount / 100));
    products.push({
      id: `p_${category.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${index}`,
      brand: ["S2DEE", "FRESHY", "DAILY GOOD", "URBAN HARVEST"][index % 4],
      name,
      size: sizeOptions[(name.length + index) % sizeOptions.length],
      price,
      mrp,
      discount,
      category,
      image: productImage(name, category),
      rating: Number((3.7 + ((name.length + index) % 13) / 10).toFixed(1)),
      stock: 3 + ((name.length * 7 + index * 5) % 70),
      tags: [
        discount >= 35 ? "Deal" : "Daily",
        price <= 60 ? "Budget" : "Premium",
        ["Vegetables", "Fruits", "Dairy"].includes(category) ? "Fresh" : "Pantry"
      ],
      eta: ["10-20 mins", "Today", "Tomorrow"][index % 3]
    });
  });
});

const databaseProducts = await loadProductsFromDatabase();
if (databaseProducts.length) products.splice(0, products.length, ...databaseProducts);

const state = {
  isAuthenticated: false,
  pendingMobile: "",
  otp: "",
  user: {
    id: "u_demo_1001",
    firstName: "Fast",
    lastName: "Customer",
    mobile: "",
    email: ""
  },
  theme: "fresh",
  sort: "recommended",
  stockOnly: false,
  activeView: "home",
  deliveryMode: "express",
  activeAddress: "addr_home",
  cart: [],
  addresses: [
    {
      id: "addr_home",
      type: "Home",
      label: "DLR Enclave, Sainikpuri",
      city: "Hyderabad",
      pincode: "500087",
      isDefault: true,
      lat: "17.5062",
      lng: "78.5491"
    }
  ],
  orders: [
    {
      id: "BNN-100428-20260506",
      date: "06 May 2026, 04:25 PM",
      status: "Cancelled",
      total: 361,
      payment: "Cash On Delivery",
      items: ["p_oil", "p_noodles"]
    },
    {
      id: "BNN-100427-20260506",
      date: "06 May 2026, 04:24 PM",
      status: "Cancelled",
      total: 440,
      payment: "Cash On Delivery",
      items: ["p_oil", "p_cola", "p_milk"]
    }
  ]
};

function json(res, data, status = 200) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function redirect(res, location = "/home.php") {
  res.writeHead(302, { Location: location });
  res.end();
}

function parseSetCookie(setCookieHeaders = []) {
  const nextCookies = setCookieHeaders
    .map((cookie) => cookie.split(";")[0])
    .filter(Boolean);
  if (!nextCookies.length) return;
  const cookieMap = new Map(liveCookie.split(";").map((item) => item.trim()).filter(Boolean).map((item) => {
    const [key, ...value] = item.split("=");
    return [key, value.join("=")];
  }));
  nextCookies.forEach((item) => {
    const [key, ...value] = item.split("=");
    cookieMap.set(key, value.join("="));
  });
  liveCookie = [...cookieMap.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

async function proxyLiveLegacy(req, res, url, params) {
  const remoteUrl = new URL(url.pathname + (req.method === "GET" ? url.search : ""), liveApiOrigin);
  const action = params.get("action") || "";
  if (action === "send_otp" && liveAccessKey && !params.get("access_key")) {
    params.set("access_key", liveAccessKey);
  }
  const body = req.method === "POST" ? params.toString() : undefined;
  let upstream;
  try {
    upstream = await fetch(remoteUrl, {
      method: req.method,
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
      headers: {
        "Accept": "application/json, text/html, */*",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": req.headers["user-agent"] || "Mozilla/5.0",
        ...(liveCookie ? { "Cookie": liveCookie } : {})
      },
      body
    });
  } catch (error) {
    return json(res, {
      ok: false,
      live: true,
      action,
      message: "Live backend did not respond to this request.",
      error: error.name
    }, 504);
  }

  const setCookie = upstream.headers.getSetCookie ? upstream.headers.getSetCookie() : [];
  parseSetCookie(setCookie);

  const contentType = upstream.headers.get("content-type") || "";
  const location = upstream.headers.get("location") || "";
  const text = await upstream.text();
  const redirectedHome = upstream.status >= 300 && upstream.status < 400 && location.includes("home.php");

  if (contentType.includes("application/json")) {
    try {
      return json(res, JSON.parse(text), upstream.status);
    } catch {
      return json(res, { ok: upstream.ok, live: true, status: upstream.status });
    }
  }

  if (action === "verify_otp" || action === "verify_password") {
    if (redirectedHome) {
      state.isAuthenticated = true;
      state.user.mobile = state.pendingMobile || state.user.mobile;
      state.activeView = "home";
      return json(res, { ok: true, live: true, status: upstream.status, location, session: snapshot() });
    }
    const errorText = text.match(/<div class="alert alert-err">[\s\S]*?<svg[\s\S]*?<\/svg>\s*([^<]+)\s*<\/div>/)?.[1]?.trim();
    return json(res, {
      ok: false,
      live: true,
      status: upstream.status,
      message: errorText || "OTP galat hai ya session expire ho gaya."
    }, 401);
  }

  if (action === "send_otp") {
    state.pendingMobile = params.get("mobile") || state.pendingMobile;
    const errorText = text.match(/<div class="alert alert-err">[\s\S]*?<svg[\s\S]*?<\/svg>\s*([^<]+)\s*<\/div>/)?.[1]?.trim();
    if (errorText) {
      return json(res, {
        ok: false,
        live: true,
        status: upstream.status,
        next: "mobile",
        message: "OTP was not sent by the backend for this number."
      }, 422);
    }
    return json(res, { ok: upstream.ok, live: true, status: upstream.status, next: "verify_otp" }, upstream.ok ? 200 : upstream.status);
  }

  if (action === "check_exist") {
    return json(res, { exists: upstream.ok, live: true, status: upstream.status, next: "send_otp" }, upstream.ok ? 200 : upstream.status);
  }

  return json(res, {
    ok: upstream.ok || redirectedHome,
    live: true,
    status: upstream.status,
    location,
    session: snapshot()
  }, upstream.status >= 400 ? upstream.status : 200);
}

async function readParams(req) {
  const body = await readBody(req);
  const type = req.headers["content-type"] || "";
  if (type.includes("application/json")) {
    return new URLSearchParams(JSON.parse(body || "{}"));
  }
  return new URLSearchParams(body);
}

function maskMobile(mobile = "") {
  return mobile.replace(/^(\d{2})\d+(\d{2})$/, "$1******$2");
}

function cartLineItems() {
  return state.cart.map((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product ? { ...line, product, subtotal: Number((product.price * line.qty).toFixed(2)) } : null;
  }).filter(Boolean);
}

function totals() {
  const items = cartLineItems();
  const subtotal = items.reduce((sum, line) => sum + line.subtotal, 0);
  const delivery = subtotal > 0 && subtotal < 199 ? 25 : 0;
  return {
    count: state.cart.reduce((sum, line) => sum + line.qty, 0),
    subtotal: Number(subtotal.toFixed(2)),
    delivery,
    total: Number((subtotal + delivery).toFixed(2))
  };
}

function snapshot() {
  return {
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    activeView: state.activeView,
    deliveryMode: state.deliveryMode,
    theme: state.theme,
    sort: state.sort,
    stockOnly: state.stockOnly,
    activeAddress: state.activeAddress,
    categories,
    products,
    cart: cartLineItems(),
    cartRaw: state.cart,
    totals: totals(),
    addresses: state.addresses,
    orders: state.orders
  };
}

function filterProducts({ q = "", category = "", tag = "", sort = state.sort, stockOnly = state.stockOnly } = {}) {
  const query = q.trim().toLowerCase();
  const filtered = products.filter((item) => {
    const matchesCategory = !category || item.category === category;
    const matchesTag = !tag || item.tags.includes(tag);
    const matchesStock = !stockOnly || item.stock > 0;
    const matchesQuery = !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.brand.toLowerCase().includes(query);
    return matchesCategory && matchesTag && matchesStock && matchesQuery;
  });
  return filtered.sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "discount") return b.discount - a.discount;
    if (sort === "rating") return b.rating - a.rating;
    return b.stock - a.stock;
  });
}

function addToCart(productId, qty = 1) {
  const product = products.find((item) => item.id === productId);
  if (!product || product.stock <= 0) return false;
  const existing = state.cart.find((line) => line.productId === productId);
  const nextQty = existing ? existing.qty + Math.max(1, qty) : Math.max(1, qty);
  if (nextQty > product.stock) return false;
  if (existing) existing.qty = nextQty;
  else state.cart.push({ productId, qty: nextQty });
  return true;
}

function updateQty(productId, qty) {
  const safeQty = Number(qty || 0);
  state.cart = safeQty <= 0
    ? state.cart.filter((line) => line.productId !== productId)
    : state.cart.map((line) => line.productId === productId ? { ...line, qty: safeQty } : line);
}

function addProductUrl(params) {
  const sourceUrl = params.get("product_url") || params.get("url") || "";
  const urlName = sourceUrl
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/[-_]+/g, " ")
    .replace(/\.[a-z0-9]+$/i, "")
    .trim();
  const id = `url_${Date.now()}`;
  products.unshift({
    id,
    brand: "S2DEE",
    name: urlName ? urlName.slice(0, 48) : "S2Dee URL Item",
    size: "As listed",
    price: 1,
    mrp: 1,
    discount: 0,
    category: "Custom",
    image: productImage(urlName || "S2Dee URL Item", "Custom"),
    rating: 4.0,
    sourceUrl
  });
  addToCart(id, Number(params.get("qty") || 1));
  return products[0];
}

function sendOtp(mobile) {
  state.pendingMobile = String(mobile || "").replace(/\D/g, "").slice(0, 10);
  state.otp = "123456";
  return Boolean(state.pendingMobile.length === 10);
}

function verifyOtp(otp) {
  if (String(otp || "") !== state.otp || !state.pendingMobile) return false;
  state.user.mobile = state.pendingMobile;
  state.user.firstName = "Fast";
  state.user.lastName = "Customer";
  state.isAuthenticated = true;
  state.activeView = "home";
  state.cart = [
    { productId: "p_oil", qty: 1 },
    { productId: "p_cola", qty: 1 }
  ];
  return true;
}

function saveAddress(params) {
  const address = {
    id: `addr_${Date.now()}`,
    type: params.get("type") || params.get("address_type") || "Home",
    label: params.get("label") || params.get("house") || params.get("area") || "New delivery spot",
    city: params.get("city") || "Hyderabad",
    pincode: params.get("pincode") || "500087",
    isDefault: false,
    lat: params.get("lat") || params.get("latitude") || "",
    lng: params.get("lng") || params.get("longitude") || "",
    firstName: params.get("first_name") || "",
    lastName: params.get("last_name") || "",
    mobile: params.get("mobile") || ""
  };
  state.addresses.push(address);
  state.activeAddress = address.id;
  return address;
}

function placeOrder() {
  if (!state.cart.length) return null;
  const order = {
    id: `BNN-${Math.floor(100000 + Math.random() * 900000)}-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}`,
    date: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    status: "Placed",
    total: totals().total,
    payment: "Cash On Delivery",
    items: state.cart.map((line) => {
      const product = products.find((item) => item.id === line.productId);
      return {
        productId: line.productId,
        qty: line.qty,
        price: product?.price || 0
      };
    })
  };
  state.cart.forEach((line) => {
    const product = products.find((item) => item.id === line.productId);
    if (product) product.stock = Math.max(0, product.stock - line.qty);
  });
  state.orders.unshift(order);
  state.cart = [];
  state.activeView = "orders";
  return order;
}

function handleLegacyAction(res, params, fromHome) {
  const action = params.get("action") || "";

  if (action === "check_exist") {
    const mobile = params.get("mobile") || "";
    return json(res, { exists: mobile.length >= 10, mobile: maskMobile(mobile), next: "send_otp" });
  }

  if (action === "send_otp") {
    const ok = sendOtp(params.get("mobile"));
    return json(res, { ok, next: ok ? "verify_otp" : "mobile", message: ok ? "OTP sent" : "Enter a valid mobile number", demoOtp: ok ? state.otp : undefined }, ok ? 200 : 422);
  }

  if (action === "verify_otp") {
    const ok = verifyOtp(params.get("otp"));
    if (ok && params.get("redirect") === "1") return redirect(res, "/home.php");
    return json(res, { ok, next: ok ? "home" : "verify_otp", session: snapshot() }, ok ? 200 : 401);
  }

  if (action === "change_mobile") {
    state.pendingMobile = "";
    state.otp = "";
    state.isAuthenticated = false;
    return json(res, { ok: true, next: "mobile" });
  }

  if (action === "verify_password") {
    const ok = verifyOtp(params.get("otp") || params.get("password"));
    return ok ? redirect(res, "/home.php") : json(res, { ok: false, error: "Invalid OTP" }, 401);
  }

  if (action.startsWith("nav_")) {
    state.activeView = action.replace("nav_", "");
    return fromHome ? redirect(res, "/home.php") : json(res, snapshot());
  }

  if (action === "set_delivery_mode") state.deliveryMode = params.get("mode") || "express";
  if (action === "search") return json(res, { products: filterProducts({ q: params.get("q") || "", category: params.get("category") || "" }) });
  if (action === "add_to_cart") addToCart(params.get("product_id") || params.get("productId"), Number(params.get("qty") || 1));
  if (action === "update_qty") updateQty(params.get("product_id") || params.get("productId"), Number(params.get("qty") || 0));
  if (action === "remove_item") updateQty(params.get("product_id") || params.get("productId"), 0);
  if (action === "add_product_url") return json(res, { ok: true, product: addProductUrl(params), session: snapshot() });
  if (action === "save_address") return json(res, { ok: true, address: saveAddress(params), session: snapshot() });
  if (action === "check_bbnow") return json(res, { ok: true, available: true, pincode: params.get("pincode") || "500087", eta: "10-20 mins" });
  if (action === "bind_email") {
    state.user.email = params.get("email") || state.user.email;
    return json(res, { ok: true, user: state.user });
  }
  if (action === "place_order") return json(res, { ok: true, order: placeOrder(), session: snapshot() });
  if (action === "logout") {
    state.isAuthenticated = false;
    return fromHome ? redirect(res, "/index.php") : json(res, { ok: true });
  }

  return json(res, { ok: true, action, session: snapshot() });
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && ["/api/bootstrap", "/api/session"].includes(url.pathname)) return json(res, snapshot());
  if (req.method === "GET" && url.pathname === "/api/products") {
    return json(res, {
      products: filterProducts({
        q: url.searchParams.get("q") || "",
        category: url.searchParams.get("category") || "",
        tag: url.searchParams.get("tag") || "",
        sort: url.searchParams.get("sort") || state.sort,
        stockOnly: url.searchParams.get("stockOnly") === "1"
      })
    });
  }

  if (req.method !== "POST") return json(res, { error: "Not found" }, 404);
  const params = await readParams(req);

  if (url.pathname === "/api/auth/check") return json(res, { exists: true, mobile: maskMobile(params.get("mobile") || ""), next: "send_otp" });
  if (url.pathname === "/api/auth/send-otp") {
    const ok = sendOtp(params.get("mobile"));
    return json(res, { ok, next: "verify_otp", demoOtp: ok ? state.otp : undefined }, ok ? 200 : 422);
  }
  if (url.pathname === "/api/auth/verify-otp") {
    const ok = verifyOtp(params.get("otp"));
    return json(res, { ok, session: snapshot() }, ok ? 200 : 401);
  }
  if (url.pathname === "/api/cart/add") addToCart(params.get("productId"), Number(params.get("qty") || 1));
  if (url.pathname === "/api/cart/update") updateQty(params.get("productId"), Number(params.get("qty") || 0));
  if (url.pathname === "/api/cart/clear") state.cart = [];
  if (url.pathname === "/api/address/save") return json(res, { ok: true, address: saveAddress(params), session: snapshot() });
  if (url.pathname === "/api/address/delete") state.addresses = state.addresses.filter((item) => item.id !== params.get("id"));
  if (url.pathname === "/api/order/place") return json(res, { ok: true, order: placeOrder(), session: snapshot() });
  if (url.pathname === "/api/bbnow/check") return json(res, { ok: true, available: true, eta: "10-20 mins" });
  if (url.pathname === "/api/user/bind-email") state.user.email = params.get("email") || "";
  if (url.pathname === "/api/session/view") state.activeView = params.get("view") || "home";
  if (url.pathname === "/api/session/delivery") state.deliveryMode = params.get("mode") || "express";
  if (url.pathname === "/api/session/theme") state.theme = params.get("theme") || "fresh";
  if (url.pathname === "/api/session/filters") {
    state.sort = params.get("sort") || state.sort;
    state.stockOnly = params.get("stockOnly") === "1";
  }
  if (url.pathname === "/api/auth/logout") state.isAuthenticated = false;

  return json(res, snapshot());
}

async function serveStatic(res, pathname) {
  const cleanPath = pathname === "/" || pathname === "/index.php" || pathname === "/home.php"
    ? "index.html"
    : pathname.slice(1);
  const safePath = normalize(cleanPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(root, "public", safePath);
  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml"
  };
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": types[extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    const data = await readFile(join(root, "public", "index.html"));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(data);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (url.pathname === "/fast_orderrr/index.php" || url.pathname === "/fast_orderrr/home.php") {
      const params = req.method === "POST" ? await readParams(req) : url.searchParams;
      if (liveApiOrigin) return await proxyLiveLegacy(req, res, url, params);
      return handleLegacyAction(res, params, url.pathname.endsWith("home.php"));
    }
    return await serveStatic(res, url.pathname);
  } catch (error) {
    return json(res, { error: error.message }, 500);
  }
});

server.listen(port, () => {
  console.log(`S2Dee local app running at http://localhost:${port}`);
});
