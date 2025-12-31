// Mini motor de estado inspirado en Owl: separamos state y render para facilitar migración a Odoo.
const state = {
  products: [],
  cart: [],
  filters: {
    search: '',
    category: 'all',
    sort: 'name-asc',
  },
};

const productsSeed = [
  { id: 1, name: 'Café Orgánico', price: 12.5, category: 'Gourmet', description: 'Grano tostado medio, 500g', badge: 'Nuevo' },
  { id: 2, name: 'Taza Cerámica', price: 8.9, category: 'Hogar', description: 'Hecha a mano, apta para lavavajillas' },
  { id: 3, name: 'Mochila Urbana', price: 39.0, category: 'Accesorios', description: 'Impermeable, 20L', badge: 'Top' },
  { id: 4, name: 'Lámpara LED', price: 24.9, category: 'Hogar', description: 'Luz cálida, regulable' },
  { id: 5, name: 'Mouse Inalámbrico', price: 15.75, category: 'Tecnología', description: 'Silencioso, 1600 DPI' },
  { id: 6, name: 'Teclado Mecánico', price: 59.99, category: 'Tecnología', description: 'Switches táctiles, retroiluminado' },
  { id: 7, name: 'Cuaderno A5', price: 5.5, category: 'Papelería', description: 'Papel de 100g, 160 páginas' },
  { id: 8, name: 'Bolígrafo Premium', price: 3.25, category: 'Papelería', description: 'Tinta negra, punta 0.5' },
  { id: 9, name: 'Termo Acero', price: 18.0, category: 'Gourmet', description: 'Mantiene 12h caliente' },
  { id: 10, name: 'Camiseta Básica', price: 14.0, category: 'Moda', description: 'Algodón orgánico, varias tallas' },
  { id: 11, name: 'Gorra Bordada', price: 11.5, category: 'Moda', description: 'Algodón 100%, ajuste trasero' },
  { id: 12, name: 'Auriculares In-Ear', price: 22.0, category: 'Tecnología', description: 'Micrófono y estuche' },
];

const els = {
  products: document.getElementById('products'),
  search: document.getElementById('search'),
  category: document.getElementById('category'),
  sort: document.getElementById('sort'),
  cart: document.getElementById('cart'),
  cartToggle: document.getElementById('cart-toggle'),
  cartClose: document.getElementById('cart-close'),
  cartCount: document.getElementById('cart-count'),
  cartItems: document.getElementById('cart-items'),
  cartTotal: document.getElementById('cart-total'),
  checkout: document.getElementById('checkout'),
  toast: document.getElementById('toast'),
};

function init() {
  state.products = productsSeed;
  hydrateCategories();
  bindEvents();
  renderProducts();
  renderCart();
}

function bindEvents() {
  els.search.addEventListener('input', (e) => {
    state.filters.search = e.target.value.toLowerCase();
    renderProducts();
  });
  els.category.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderProducts();
  });
  els.sort.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderProducts();
  });
  els.cartToggle.addEventListener('click', () => toggleCart(true));
  els.cartClose.addEventListener('click', () => toggleCart(false));
  els.checkout.addEventListener('click', () => {
    alert('Simulación de checkout: aquí se llamaría a sale.order en Odoo.');
  });
}

function hydrateCategories() {
  const cats = Array.from(new Set(state.products.map((p) => p.category))).sort();
  cats.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    els.category.appendChild(opt);
  });
}

function filteredProducts() {
  let list = [...state.products];
  const { search, category, sort } = state.filters;
  if (search) {
    list = list.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(search));
  }
  if (category !== 'all') {
    list = list.filter((p) => p.category === category);
  }
  list.sort((a, b) => {
    switch (sort) {
      case 'name-desc': return b.name.localeCompare(a.name);
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      default: return a.name.localeCompare(b.name);
    }
  });
  return list;
}

function renderProducts() {
  const list = filteredProducts();
  els.products.innerHTML = '';
  if (!list.length) {
    els.products.innerHTML = '<p class="text-muted">No hay productos con estos filtros.</p>';
    return;
  }
  list.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-card__image">${product.name[0]}</div>
      <div class="d-flex justify-content-between align-items-start">
        <div>
          <h3 class="h6 mb-1">${product.name}</h3>
          <p class="text-muted small mb-1">${product.description}</p>
          <span class="fw-bold">$${product.price.toFixed(2)}</span>
        </div>
        ${product.badge ? `<span class="badge text-bg-primary">${product.badge}</span>` : ''}
      </div>
      <button class="btn btn-sm btn-primary mt-2" data-id="${product.id}">Añadir</button>
    `;
    card.querySelector('button').addEventListener('click', () => addToCart(product.id));
    els.products.appendChild(card);
  });
}

function addToCart(productId) {
  const item = state.cart.find((c) => c.id === productId);
  if (item) {
    item.qty += 1;
  } else {
    const product = state.products.find((p) => p.id === productId);
    state.cart.push({ ...product, qty: 1 });
  }
  renderCart();
  showToast('Producto añadido');
}

function renderCart() {
  els.cartItems.innerHTML = '';
  if (!state.cart.length) {
    els.cartItems.innerHTML = '<p class="text-muted">Tu carrito está vacío.</p>';
  } else {
    state.cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item__top">
          <strong>${item.name}</strong>
          <button class="btn btn-sm btn-outline-danger">Quitar</button>
        </div>
        <div class="d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-light" aria-label="decrease">-</button>
            <span>${item.qty}</span>
            <button class="btn btn-sm btn-light" aria-label="increase">+</button>
          </div>
          <span class="fw-semibold">$${(item.price * item.qty).toFixed(2)}</span>
        </div>
      `;
      const [decreaseBtn, increaseBtn] = row.querySelectorAll('button.btn-light');
      const removeBtn = row.querySelector('.btn-outline-danger');
      decreaseBtn.addEventListener('click', () => updateQty(item.id, -1));
      increaseBtn.addEventListener('click', () => updateQty(item.id, 1));
      removeBtn.addEventListener('click', () => removeFromCart(item.id));
      els.cartItems.appendChild(row);
    });
  }
  const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  els.cartTotal.textContent = `$${total.toFixed(2)}`;
  els.cartCount.textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateQty(id, delta) {
  const item = state.cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((c) => c.id !== id);
  }
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((c) => c.id !== id);
  renderCart();
}

function toggleCart(open) {
  els.cart.classList.toggle('open', open);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  setTimeout(() => els.toast.classList.remove('show'), 1600);
}

// Punto para integrar con Odoo: cambiar esta función para traer productos via RPC/JSON.
// Ejemplo (cuando sirvas desde un módulo website): fetch('/shop/product').then(...)
function fetchProducts() {
  state.products = productsSeed;
  renderProducts();
}

document.addEventListener('DOMContentLoaded', init);
