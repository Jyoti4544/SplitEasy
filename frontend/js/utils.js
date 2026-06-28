const API = 'http://localhost:5000/api';

// ===== GET TOKEN =====
function getToken() {
  return localStorage.getItem('token');
}

// ===== GET LOGGED IN USER =====
function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'landing.html';
}

// ===== PROTECT PAGE =====
// If no token → redirect to login
function requireAuth() {
  if (!getToken()) {
    window.location.href = 'login.html';
  }
}

// ===== LOAD SIDEBAR USER INFO =====
function loadSidebarUser() {
  const user = getUser();
  if (!user) return;
  const initials = (user.firstName[0] + user.lastName[0]).toUpperCase();
  const el      = document.getElementById('sidebarAvatar');
  const nameEl  = document.getElementById('sidebarName');
  const emailEl = document.getElementById('sidebarEmail');
  if (el)      el.textContent    = initials;
  if (nameEl)  nameEl.textContent  = user.firstName + ' ' + user.lastName;
  if (emailEl) emailEl.textContent = user.email;
}

// ===== API FETCH WITH AUTH =====
async function apiFetch(endpoint, options = {}) {
  try {
    const res = await fetch(`${API}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      ...options
    });

    if (res.status === 401) { logout(); return; }

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  } catch (err) {
    showToast(err.message, 'error');
    throw err;
  }
}

// ===== TOAST =====
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: 'check-circle', error: 'times-circle', warning: 'exclamation-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas fa-${icons[type]}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ===== FORMAT DATE =====
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

// ===== FORMAT CURRENCY =====
function formatRupee(amount) {
  return '₹' + Number(amount || 0).toFixed(2);
}

// ===== MODAL =====
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// ===== CATEGORY ICON =====
function categoryIcon(cat) {
  const icons = {
    trip: 'fa-plane', flat: 'fa-home',
    food: 'fa-utensils', office: 'fa-briefcase', other: 'fa-box'
  };
  return icons[cat] || 'fa-users';
}