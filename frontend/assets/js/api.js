/* ─── API base URL — change to your backend address ─────── */
const API_BASE = 'http://localhost:5000/api';

/* ─── Auth helpers ──────────────────────────────────────── */
const getToken = () => localStorage.getItem('token');
const getUser  = () => JSON.parse(localStorage.getItem('user') || 'null');

function requireAuth() {
  if (!getToken()) { window.location.href = '/frontend/pages/login.html'; }
}
function requireAdmin() {
  const u = getUser();
  if (!u || u.role !== 'admin') { window.location.href = '/frontend/pages/dashboard.html'; }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/frontend/pages/login.html';
}

/* ─── Fetch wrapper ─────────────────────────────────────── */
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res  = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw { status: res.status, message: data.message || 'Request failed.' };
  return data;
}

/* Short-hand helpers */
const apiGet    = (p)       => apiFetch(p);
const apiPost   = (p, body) => apiFetch(p, { method: 'POST',   body: JSON.stringify(body) });
const apiPut    = (p, body) => apiFetch(p, { method: 'PUT',    body: JSON.stringify(body) });
const apiPatch  = (p, body) => apiFetch(p, { method: 'PATCH',  body: JSON.stringify(body) });
const apiDelete = (p)       => apiFetch(p, { method: 'DELETE' });

/* ─── Toast notifications ───────────────────────────────── */
function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast-msg toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

/* ─── Status badge helper ───────────────────────────────── */
function statusBadge(status) {
  if (!status) return '';
  return `<span class="badge badge-${status.toLowerCase()}">${capitalize(status)}</span>`;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

/* ─── Date formatter ────────────────────────────────────── */
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' });
}function fmtDateDDMMYYYY(d) {
  if (!d) return '—';
  const date = new Date(d);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-PH', { dateStyle:'medium', timeStyle:'short' });
}

/* ─── Currency formatter ────────────────────────────────── */
function fmtPeso(n) {
  if (n === null || n === undefined) return '—';
  return '₱' + parseFloat(n).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}

/* ─── Populate select with user's pets ─────────────────── */
async function populatePetSelect(selectId, allowAll = false) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  try {
    const pets = await apiGet('/pets/my');
    sel.innerHTML = `<option value="">-- Select Pet --</option>` +
      pets.map(p => `<option value="${p.id}">${p.name} (${p.species})</option>`).join('');
    if (allowAll) sel.insertAdjacentHTML('afterbegin', '<option value="">All Pets</option>');
  } catch {
    sel.innerHTML = '<option>Failed to load pets</option>';
  }
}

/* ─── Render active nav link ────────────────────────────── */
function setActiveNav(selector) {
  document.querySelectorAll(selector).forEach(a => {
    if (a.href === location.href) a.classList.add('active');
  });
}

/* ─── Confirm dialog ────────────────────────────────────── */
function confirmAction(msg = 'Are you sure?') {
  return confirm(msg);
}

/* ─── Species emoji helper ──────────────────────────────── */
function speciesEmoji(species) {
  const m = { dog:'🐶', cat:'🐱', bird:'🐦', rabbit:'🐰', fish:'🐟', hamster:'🐹', reptile:'🦎', turtle:'🐢' };
  return m[(species || '').toLowerCase()] || '🐾';
}
