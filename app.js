const API_BASE_URL = "http://localhost:5000/api";

const state = {
  products: [],
  cart: [],
  currentProductId: null,
  currentUser: null,
  token: null,
};

const FALLBACK_PRODUCTS = [
  {
    id: "p1",
    name: "Organic Tomatoes",
    category: "Vegetables",
    price: 1500,
    unit: "kg",
    farmer: "Green Valley Farm",
    location: "Almaty region",
    description:
      "Sweet and juicy organic tomatoes, harvested this morning. Perfect for salads, sandwiches and sauces.",
    image:
      "https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Organic", "Greenhouse", "Same‑day harvest"],
  },
  {
    id: "p2",
    name: "Fresh Strawberries",
    category: "Fruits",
    price: 2600,
    unit: "kg",
    farmer: "Sunrise Berry Farm",
    location: "Kaskelen",
    description:
      "Aromatic field‑grown strawberries with intense natural sweetness. No artificial fertilizers.",
    image:
      "https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Seasonal", "Open‑field"],
  },
  {
    id: "p3",
    name: "Raw Mountain Honey",
    category: "Honey",
    price: 3200,
    unit: "500g jar",
    farmer: "Altai Bee Garden",
    location: "East Kazakhstan",
    description:
      "Unfiltered and unheated honey from mountain wildflowers. Rich in aroma and natural enzymes.",
    image:
      "https://images.pexels.com/photos/1665438/pexels-photo-1665438.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Raw", "Unfiltered"],
  },
  {
    id: "p4",
    name: "Farm Fresh Eggs",
    category: "Dairy",
    price: 1200,
    unit: "10 pcs",
    farmer: "Happy Hens Farm",
    location: "Talgar",
    description:
      "Free‑range chicken eggs with deep orange yolks. Hens are fed with natural grains and greens.",
    image:
      "https://images.pexels.com/photos/162712/egg-white-food-protein-162712.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Free‑range"],
  },
  {
    id: "p5",
    name: "Fresh Cow Milk",
    category: "Dairy",
    price: 900,
    unit: "1L bottle",
    farmer: "Steppe Dairy Co‑op",
    location: "Almaty region",
    description:
      "Whole cow milk with rich creamy taste. Gently pasteurized, no powdered milk or additives.",
    image:
      "https://images.pexels.com/photos/3738492/pexels-photo-3738492.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Pasture‑raised"],
  },
  {
    id: "p6",
    name: "Wholegrain Bread",
    category: "Bakery",
    price: 700,
    unit: "loaf",
    farmer: "Village Bakery",
    location: "Kapchagay",
    description:
      "Sourdough wholegrain bread baked with local wheat flour. Crispy crust, soft inside.",
    image:
      "https://images.pexels.com/photos/2631686/pexels-photo-2631686.jpeg?auto=compress&cs=tinysrgb&w=800",
    badges: ["Artisanal"],
  },
];

const currency = (value) => `₸${value.toLocaleString("ru-RU")}`;

async function apiRequest(path, options = {}) {
  const headers = options.headers || {};
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || "Request failed");
    }
    return data;
  } catch (err) {
    console.error("API error", err);
    throw err;
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("toast-visible");
  setTimeout(() => {
    toast.classList.remove("toast-visible");
  }, 2200);
}

function switchPage(page) {
  document.querySelectorAll(".page").forEach((section) => {
    section.classList.toggle("page-active", section.id === `page-${page}`);
  });
  if (page === "catalog") {
    renderCatalog();
  } else if (page === "cart") {
    renderCart();
  } else if (page === "checkout") {
    renderCheckoutSummary();
  } else if (page === "dashboard") {
    renderFarmerProductsTable();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initNavigation() {
  const nav = document.querySelector(".top-nav");
  const toggle = document.getElementById("nav-toggle");

  document.body.addEventListener("click", (e) => {
    const pageTarget = e.target.closest("[data-page]");
    if (pageTarget) {
      const page = pageTarget.getAttribute("data-page");
      if (page) switchPage(page);
    }
  });

  toggle?.addEventListener("click", () => {
    nav.classList.toggle("nav-open");
  });

  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && nav.classList.contains("nav-open")) {
      nav.classList.remove("nav-open");
    }
  });
}

function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  const featured = state.products.slice(0, 3);
  container.innerHTML = featured.map((p) => productCardTemplate(p)).join("");
}

function productCardTemplate(product) {
  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-card-image">
        <img src="${product.image}" alt="${product.name}" />
        <span class="product-badge">${product.category}</span>
      </div>
      <div class="product-card-body">
        <div class="product-card-title-row">
          <h3 class="product-card-title">${product.name}</h3>
        </div>
        <p class="product-card-farmer">${product.farmer} · ${product.location}</p>
        <div class="product-card-price-row">
          <span class="product-card-price">${currency(product.price)}</span>
          <span class="product-card-meta">per ${product.unit}</span>
        </div>
        <div class="product-card-actions">
          <button class="btn primary" data-action="add-to-cart" data-id="${product.id}">
            Add to Cart
          </button>
          <button class="btn-icon" data-action="view-details" data-id="${product.id}" title="Details">
            ⓘ
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderCatalog() {
  const search = document.getElementById("search-input").value.toLowerCase();
  const category = document.getElementById("category-filter").value;
  let products = [...state.products];
  if (search) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.farmer.toLowerCase().includes(search)
    );
  }
  if (category) {
    products = products.filter((p) => p.category === category);
  }
  const container = document.getElementById("catalog-products");
  if (!products.length) {
    container.innerHTML =
      '<div class="empty-state">No products match your search. Try changing filters.</div>';
    return;
  }
  container.innerHTML = products.map((p) => productCardTemplate(p)).join("");
}

function renderProductDetails(id) {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  state.currentProductId = id;
  const container = document.getElementById("product-details-container");
  container.innerHTML = `
    <div class="product-details-gallery">
      <img src="${product.image}" alt="${product.name}" />
    </div>
    <div class="product-details-info">
      <h2>${product.name}</h2>
      <div class="product-details-farmer">
        Sold by <strong>${product.farmer}</strong> · ${product.location}
      </div>
      <div class="product-details-description">
        ${product.description}
      </div>
      <div class="chip-row">
        <span class="chip">${product.category}</span>
        <span class="chip">Local farm</span>
        ${product.badges.map((b) => `<span class="chip">${b}</span>`).join("")}
      </div>
      <div class="product-details-price-row">
        <div>
          <div class="product-details-main-price">${currency(product.price)}</div>
          <div class="product-card-meta">per ${product.unit}</div>
        </div>
        <div class="product-details-quantity" data-qty>
          <button type="button" data-qty-decrease>-</button>
          <span data-qty-value>1</span>
          <button type="button" data-qty-increase>+</button>
        </div>
      </div>
      <div class="product-details-actions">
        <button class="btn primary" id="details-add-to-cart">Add to Cart</button>
        <button class="btn secondary" data-page="catalog">Back to catalog</button>
      </div>
    </div>
  `;
  const qtyWrapper = container.querySelector("[data-qty]");
  const valueEl = container.querySelector("[data-qty-value]");
  qtyWrapper.addEventListener("click", (e) => {
    if (e.target.matches("[data-qty-increase]")) {
      valueEl.textContent = String(Number(valueEl.textContent) + 1);
    } else if (e.target.matches("[data-qty-decrease]")) {
      const next = Math.max(1, Number(valueEl.textContent) - 1);
      valueEl.textContent = String(next);
    }
  });
  container.querySelector("#details-add-to-cart").addEventListener("click", () => {
    const qty = Number(valueEl.textContent) || 1;
    addToCart(product.id, qty);
    showToast("Added to cart");
  });
}

function addToCart(productId, quantity = 1) {
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({ productId, quantity });
  }
  if (state.token) {
    apiRequest("/cart/add", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    }).catch(() => {});
  }
  updateCartSummaryUI();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  updateCartSummaryUI();
  renderCart();
  if (state.token) {
    apiRequest("/cart/remove", {
      method: "DELETE",
      body: JSON.stringify({ productId }),
    }).catch(() => {});
  }
}

function updateCartQuantity(productId, delta) {
  const item = state.cart.find((i) => i.productId === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    updateCartSummaryUI();
    renderCart();
  }
  if (state.token) {
    apiRequest("/cart/update", {
      method: "PUT",
      body: JSON.stringify({ productId, quantity: item ? item.quantity : 0 }),
    }).catch(() => {});
  }
}

function calculateCartTotals() {
  let itemsCount = 0;
  let subtotal = 0;
  for (const item of state.cart) {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) continue;
    itemsCount += item.quantity;
    subtotal += product.price * item.quantity;
  }
  const delivery = subtotal > 0 ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal + delivery;
  return { itemsCount, subtotal, delivery, total };
}

function updateCartSummaryUI() {
  const { itemsCount, subtotal, delivery, total } = calculateCartTotals();
  const itemsCountEl = document.getElementById("cart-items-count");
  const subtotalEl = document.getElementById("cart-subtotal");
  const deliveryEl = document.getElementById("cart-delivery");
  const totalEl = document.getElementById("cart-total");
  const checkoutTotalEl = document.getElementById("checkout-total");
  if (itemsCountEl) itemsCountEl.textContent = String(itemsCount);
  if (subtotalEl) subtotalEl.textContent = currency(subtotal);
  if (deliveryEl) deliveryEl.textContent = currency(delivery);
  if (totalEl) totalEl.textContent = currency(total);
  if (checkoutTotalEl) checkoutTotalEl.textContent = currency(total);
}

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!state.cart.length) {
    container.innerHTML =
      '<div class="empty-state">Your cart is empty. Add fresh products from the catalog.</div>';
    updateCartSummaryUI();
    return;
  }
  container.innerHTML = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return "";
      const totalPrice = product.price * item.quantity;
      return `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <div class="cart-item-main">
          <div class="cart-item-title">${product.name}</div>
          <div class="cart-item-meta">
            ${product.farmer} · ${product.location} · ${currency(product.price)} / ${product.unit}
          </div>
        </div>
        <div class="cart-item-actions">
          <div class="cart-qty">
            <button type="button" data-cart-decrease="${product.id}">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-increase="${product.id}">+</button>
          </div>
          <span>${currency(totalPrice)}</span>
          <button class="btn-icon" type="button" title="Remove" data-cart-remove="${product.id}">
            ✕
          </button>
        </div>
      </div>
    `;
    })
    .join("");
  updateCartSummaryUI();
}

function renderCheckoutSummary() {
  const container = document.getElementById("checkout-items");
  if (!state.cart.length) {
    container.innerHTML =
      '<div class="empty-state">Your cart is empty. Go back to the catalog to add products.</div>';
    updateCartSummaryUI();
    return;
  }
  container.innerHTML = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return "";
      return `
        <div class="checkout-item">
          <span>${item.quantity} × ${product.name}</span>
          <span>${currency(product.price * item.quantity)}</span>
        </div>
      `;
    })
    .join("");
  updateCartSummaryUI();
}

function handleCatalogInteractions() {
  const catalogContainer = document.getElementById("app");
  catalogContainer.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-action='add-to-cart']");
    const detailsBtn = e.target.closest("[data-action='view-details']");
    if (addBtn) {
      const id = addBtn.getAttribute("data-id");
      addToCart(id, 1);
      showToast("Added to cart");
    }
    if (detailsBtn) {
      const id = detailsBtn.getAttribute("data-id");
      renderProductDetails(id);
      switchPage("product-details");
    }
  });

  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");
  searchInput.addEventListener("input", () => renderCatalog());
  categoryFilter.addEventListener("change", () => renderCatalog());
}

function initAuthForms() {
  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const phone = document.getElementById("register-phone").value.trim();
    const password = document.getElementById("register-password").value;
    const confirm = document.getElementById("register-confirm-password").value;
    const isFarmer = document.getElementById("register-farmer").checked;
    if (!name || !email || !phone || !password || !confirm) {
      showToast("Please fill in all fields");
      return;
    }
    if (password !== confirm) {
      showToast("Passwords do not match");
      return;
    }

    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        phone,
        password,
        confirmPassword: confirm,
        role: isFarmer ? "farmer" : "customer",
      }),
    })
      .then((data) => {
        state.currentUser = data.user;
        state.token = data.token;
        localStorage.setItem("localfarm_user", JSON.stringify(state.currentUser));
        localStorage.setItem("localfarm_token", state.token);
        showToast("Registration successful");
        switchPage("home");
      })
      .catch((err) => {
        showToast(err.message || "Registration failed");
      });
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-identifier").value.trim();
    const password = document.getElementById("login-password").value;
    if (!email || !password) {
      showToast("Enter email and password");
      return;
    }
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
      .then((data) => {
        state.currentUser = data.user;
        state.token = data.token;
        localStorage.setItem("localfarm_user", JSON.stringify(state.currentUser));
        localStorage.setItem("localfarm_token", state.token);
        showToast("Logged in");
        switchPage("home");
        fetchCartFromServer();
      })
      .catch((err) => {
        showToast(err.message || "Login failed");
      });
  });
}

function renderFarmerProductsTable() {
  const tbody = document.getElementById("farmer-products-table");
  if (!tbody) return;
  if (!state.products.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4">No products yet.</td>
      </tr>
    `;
    return;
  }
  tbody.innerHTML = state.products
    .map(
      (p) => `
      <tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${currency(p.price)}</td>
        <td>
          <div class="table-actions">
            <button class="link-inline" data-dashboard-edit="${p.id}">Edit</button>
            <button class="link-inline" data-dashboard-delete="${p.id}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

function initFarmerDashboard() {
  const form = document.getElementById("farmer-product-form");
  const tbody = document.getElementById("farmer-products-table");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const idField = document.getElementById("farmer-product-id");
    const name = document.getElementById("farmer-product-name").value.trim();
    const category = document.getElementById("farmer-product-category").value;
    const price = Number(document.getElementById("farmer-product-price").value) || 0;
    const image = document.getElementById("farmer-product-image").value.trim();
    const description = document.getElementById("farmer-product-description").value.trim();
    if (!name || !category || !price || !image) {
      showToast("Please fill in all required fields");
      return;
    }

    if (!state.currentUser || state.currentUser.role !== "farmer") {
      showToast("Only farmers can manage products");
      return;
    }

    const payload = {
      name,
      description:
        description ||
        "Fresh product from your local farm. Description can be edited in the dashboard.",
      price,
      image,
    };

    const isEdit = Boolean(idField.value);
    const method = isEdit ? "PUT" : "POST";
    const url = isEdit ? `/products/${idField.value}` : "/products";

    apiRequest(url, {
      method,
      body: JSON.stringify(payload),
    })
      .then((product) => {
        if (isEdit) {
          const idx = state.products.findIndex((p) => p.id === product.id);
          if (idx >= 0) state.products[idx] = product;
        } else {
          state.products.unshift(product);
        }
        showToast(isEdit ? "Product updated" : "Product added");
        form.reset();
        idField.value = "";
        renderFarmerProductsTable();
        renderCatalog();
        renderFeaturedProducts();
      })
      .catch((err) => {
        showToast(err.message || "Failed to save product");
      });
  });

  tbody.addEventListener("click", (e) => {
    const editId = e.target.getAttribute("data-dashboard-edit");
    const deleteId = e.target.getAttribute("data-dashboard-delete");
    if (editId) {
      const product = state.products.find((p) => p.id === editId);
      if (!product) return;
      document.getElementById("farmer-product-id").value = product.id;
      document.getElementById("farmer-product-name").value = product.name;
      document.getElementById("farmer-product-category").value = product.category;
      document.getElementById("farmer-product-price").value = product.price;
      document.getElementById("farmer-product-image").value = product.image;
      document.getElementById("farmer-product-description").value = product.description;
      showToast("Editing product");
    }
    if (deleteId) {
      if (!state.currentUser || state.currentUser.role !== "farmer") {
        showToast("Only farmers can delete products");
        return;
      }
      apiRequest(`/products/${deleteId}`, { method: "DELETE" })
        .then(() => {
          state.products = state.products.filter((p) => p.id !== deleteId);
          showToast("Product deleted");
          renderFarmerProductsTable();
          renderCatalog();
          renderFeaturedProducts();
        })
        .catch((err) => showToast(err.message || "Failed to delete"));
    }
  });
}

function initCheckout() {
  const form = document.getElementById("checkout-form");
  const cardDetails = document.getElementById("card-details");
  const orderIdEl = document.getElementById("order-id");
  const modal = document.getElementById("payment-success-modal");
  const closeModalBtn = document.getElementById("close-modal");

  form.addEventListener("change", (e) => {
    if (e.target.name === "payment-method") {
      const method = e.target.value;
      if (method === "card") {
        cardDetails.classList.remove("hidden");
      } else {
        cardDetails.classList.add("hidden");
      }
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.cart.length) {
      showToast("Cart is empty");
      return;
    }
    const selected = form.querySelector('input[name="payment-method"]:checked')?.value;
    if (selected === "card") {
      const cardNumber = document.getElementById("card-number").value.trim();
      const expiry = document.getElementById("card-expiry").value.trim();
      const cvv = document.getElementById("card-cvv").value.trim();
      if (!cardNumber || !expiry || !cvv) {
        showToast("Please enter card details");
        return;
      }
    }
    const itemsPayload = state.cart.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({
        items: itemsPayload,
        address: document.getElementById("checkout-address").value.trim(),
        phone: document.getElementById("checkout-phone").value.trim(),
        full_name: document.getElementById("checkout-name").value.trim(),
        payment_method: selected,
      }),
    })
      .then((order) => {
        const orderId = order.id || `LF-${Math.floor(100000 + Math.random() * 900000)}`;
        orderIdEl.textContent = orderId;
        modal.classList.add("modal-open");
        state.cart = [];
        updateCartSummaryUI();
        renderCart();
        form.reset();
        renderCheckoutSummary();
      })
      .catch((err) => {
        showToast(err.message || "Failed to place order");
      });
  });

  modal.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal-backdrop")) {
      modal.classList.remove("modal-open");
      switchPage("home");
    }
  });

  closeModalBtn.addEventListener("click", () => {
    modal.classList.remove("modal-open");
    switchPage("home");
  });

  document.getElementById("proceed-to-checkout").addEventListener("click", () => {
    if (!state.cart.length) {
      showToast("Cart is empty");
      return;
    }
    switchPage("checkout");
  });
}

function initCartInteractions() {
  const cartContainer = document.getElementById("cart-items");
  cartContainer.addEventListener("click", (e) => {
    const decId = e.target.getAttribute("data-cart-decrease");
    const incId = e.target.getAttribute("data-cart-increase");
    const removeId = e.target.getAttribute("data-cart-remove");
    if (decId) {
      updateCartQuantity(decId, -1);
    }
    if (incId) {
      updateCartQuantity(incId, 1);
    }
    if (removeId) {
      removeFromCart(removeId);
      showToast("Removed from cart");
    }
  });
}

function initMeta() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

async function fetchProductsFromServer() {
  try {
    const data = await apiRequest("/products");
    state.products = data.map((p) => ({
      ...p,
      unit: p.unit || "unit",
      location: "Local farm",
      badges: [],
    }));
  } catch (err) {
    console.warn("Falling back to static products", err.message);
    state.products = FALLBACK_PRODUCTS;
  }
  renderFeaturedProducts();
  renderCatalog();
  renderFarmerProductsTable();
}

async function fetchCartFromServer() {
  if (!state.token) return;
  try {
    const data = await apiRequest("/cart");
    state.cart = data.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
    updateCartSummaryUI();
  } catch (err) {
    console.warn("Failed to sync cart", err.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  const savedUser = localStorage.getItem("localfarm_user");
  const savedToken = localStorage.getItem("localfarm_token");
  if (savedUser && savedToken) {
    state.currentUser = JSON.parse(savedUser);
    state.token = savedToken;
    fetchCartFromServer();
  }
  fetchProductsFromServer();
  handleCatalogInteractions();
  initAuthForms();
  initFarmerDashboard();
  initMeta();
  initCartInteractions();
  initCheckout();
  updateCartSummaryUI();
});

