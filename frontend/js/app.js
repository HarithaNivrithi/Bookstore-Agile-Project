// ==================== CONFIG ====================
const API_BASE = 'http://localhost:5000/api';

// ==================== AUTH HELPERS ====================
const Auth = {
  getToken: () => localStorage.getItem('token'),
  getUser:  () => JSON.parse(localStorage.getItem('user') || 'null'),
  isLoggedIn: () => !!localStorage.getItem('token'),

  login(user, token) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    updateNavbar();
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateNavbar();
    window.location.href = '/pages/login.html';
  },
};

// ==================== API HELPER ====================
async function apiFetch(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (Auth.isLoggedIn()) headers['Authorization'] = `Bearer ${Auth.getToken()}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers: { ...headers, ...options.headers } });
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ==================== CART HELPERS ====================
const Cart = {
  get: () => JSON.parse(localStorage.getItem('cart') || '[]'),

  add(book, quantity = 1) {
    const cart = Cart.get();
    const existing = cart.find(i => i.bookId === book._id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ bookId: book._id, title: book.title, price: book.price, coverImage: book.coverImage, quantity });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    Cart.updateBadge();
  },

  remove(bookId) {
    const cart = Cart.get().filter(i => i.bookId !== bookId);
    localStorage.setItem('cart', JSON.stringify(cart));
    Cart.updateBadge();
  },

  updateQty(bookId, quantity) {
    const cart = Cart.get();
    const item = cart.find(i => i.bookId === bookId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      localStorage.setItem('cart', JSON.stringify(cart));
    }
    Cart.updateBadge();
  },

  clear() {
    localStorage.removeItem('cart');
    Cart.updateBadge();
  },

  total: () => Cart.get().reduce((sum, i) => sum + i.price * i.quantity, 0),
  count: () => Cart.get().reduce((sum, i) => sum + i.quantity, 0),

  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      const count = Cart.count();
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    }
  },
};

// ==================== TOAST ====================
function showToast(msg, type = '') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = type ? `show ${type}` : 'show';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { toast.className = ''; }, 3000);
}

// ==================== NAVBAR ====================
function renderNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const user = Auth.getUser();
  nav.innerHTML = `
    <a href="/index.html" class="navbar-brand">📚 BookStore</a>
    <div class="navbar-links">
      <a href="/pages/books.html">Browse</a>
      <a href="/pages/cart.html" class="cart-icon">🛒
        <span id="cart-badge" class="cart-badge hidden">0</span>
      </a>
      ${user
        ? `<span>Hi, ${user.name.split(' ')[0]}</span>
           <a href="/pages/orders.html">Orders</a>
           <button class="btn btn-outline btn-sm" onclick="Auth.logout()">Logout</button>`
        : `<a href="/pages/login.html" class="btn btn-outline btn-sm">Login</a>
           <a href="/pages/register.html" class="btn btn-primary btn-sm">Register</a>`
      }
    </div>`;
  Cart.updateBadge();
}

function updateNavbar() { renderNavbar(); }

// ==================== STARS ====================
function renderStars(avg) {
  const full  = Math.floor(avg);
  const half  = avg - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
});
