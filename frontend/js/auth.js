const API = 'http://localhost:5000/api';

// ======================================================
// NOTE: Right now login uses FAKE data for UI testing.
// When backend is ready, remove the "FAKE LOGIN" block
// and uncomment the real API call block below.
// ======================================================

async function login() {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!email || !password) {
    showToast('Please fill in all fields', 'error'); return;
  }



  // ── REAL LOGIN (uncomment when backend is ready) ──
   try {
    const res  = await fetch(`${API}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password })
    });
     const data = await res.json();
     if (!res.ok) throw new Error(data.message || 'Login failed');
     localStorage.setItem('token', data.token);
     localStorage.setItem('user',  JSON.stringify(data.user));
     showToast('Login successful! Redirecting...');
     setTimeout(() => window.location.href = 'index.html', 1000);
   } catch (err) {
     showToast(err.message, 'error');
   }
}

async function register() {
  const firstName       = document.getElementById('firstName').value.trim();
  const lastName        = document.getElementById('lastName').value.trim();
  const email           = document.getElementById('email').value.trim();
  const password        = document.getElementById('password').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();

  if (!firstName || !lastName || !email || !password) {
    showToast('Please fill in all fields', 'error'); return;
  }
  if (password !== confirmPassword) {
    showToast('Passwords do not match', 'error'); return;
  }
  if (password.length < 6) {
    showToast('Password must be at least 6 characters', 'error'); return;
  }

  

  // ── REAL REGISTER (uncomment when backend is ready) ──
   try {
     const res  = await fetch(`${API}/auth/register`, {
       method:  'POST',
       headers: { 'Content-Type': 'application/json' },
       body:    JSON.stringify({ firstName, lastName, email, password })
     });
     const data = await res.json();
     if (!res.ok) throw new Error(data.message || 'Registration failed');
     showToast('Account created! Please login.');
     setTimeout(() => window.location.href = 'login.html', 1200);
   } catch (err) {
     showToast(err.message, 'error');
   }
}

// Toast for auth pages
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: 'check-circle', error: 'times-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas fa-${icons[type] || 'info-circle'}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Enter key support
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (document.getElementById('confirmPassword')) register();
    else login();
  }
});
