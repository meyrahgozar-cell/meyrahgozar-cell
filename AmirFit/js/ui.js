// ============================================================
// FitPath — UI helpers
// ============================================================

// ---- Persian digits ----
const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];

export function toFa(n) {
  return String(n).replace(/\d/g, d => FA_DIGITS[+d]);
}

export function fromFa(s) {
  return String(s).replace(/[۰-۹]/g, d => FA_DIGITS.indexOf(d));
}

export function faNum(n) {
  return toFa(n);
}

export function faSec(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toFa(m)}:${toFa(String(s).padStart(2, '0'))}`;
}

export function faDuration(sec) {
  if (sec < 60) return `${toFa(Math.round(sec))} ثانیه`;
  const m = Math.round(sec / 60);
  return `${toFa(m)} دقیقه`;
}

// ---- DOM helpers ----
export function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') node.className = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v === false || v == null) { /* skip */ }
    else node.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

export function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

// ---- Toast ----
let toastRoot = null;
export function toast(message, type = 'ok', duration = 2600) {
  if (!toastRoot) toastRoot = document.getElementById('toast-root');
  if (!toastRoot) return;
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = message;
  toastRoot.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .25s, transform .25s';
    t.style.opacity = '0';
    t.style.transform = 'translateY(8px)';
    setTimeout(() => t.remove(), 260);
  }, duration);
}

// ---- Modal ----
let modalRoot = null;
export function openModal(contentHTML, { onClose, width } = {}) {
  if (!modalRoot) modalRoot = document.getElementById('modal-root');
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      ${contentHTML}
    </div>
  `;
  if (width) overlay.querySelector('.modal').style.maxWidth = width;

  const close = () => {
    overlay.style.animation = 'fadeIn .2s reverse';
    setTimeout(() => overlay.remove(), 200);
    if (onClose) onClose();
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Close button
  overlay.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));

  // ESC
  const escHandler = (e) => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); } };
  document.addEventListener('keydown', escHandler);

  modalRoot.appendChild(overlay);
  return { close, overlay };
}

// ---- Avatar ----
export function avatar(name, tone = '') {
  const initial = (name || '?').trim().charAt(0);
  return `<span class="av ${tone}" aria-hidden="true">${escapeHTML(initial)}</span>`;
}

// ---- SVG icon set (minimal) ----
export const ICONS = {
  home:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
  plan:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v16"/></svg>',
  dash:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 3 5-8 4 5"/></svg>',
  trophy:  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v6a4 4 0 01-8 0V4z"/><path d="M8 6H5a3 3 0 003 3M16 6h3a3 3 0 01-3 3M12 14v6M8 20h8"/></svg>',
  coach:   '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  user:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  back:    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  close:   '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  play:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4v16l14-8z"/></svg>',
  check:   '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>',
  camera:  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6l2-2h4l2 2"/></svg>',
  search:  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>',
  bell:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 004 0"/></svg>',
  logo:    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14M5 12h10M5 18h6"/></svg>',
};

// ---- Skeleton ----
export function skeleton(lines = 3) {
  return `<div>${Array.from({ length: lines }).map(() => `<div class="skeleton" style="height:14px;margin-bottom:8px"></div>`).join('')}</div>`;
}

// ---- Debounce ----
export function debounce(fn, ms = 200) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

// ---- Rest timer (global singleton) ----
let restTimerEl = null;
let restTimerInterval = null;
let restTimerOnDone = null;

export function startRestTimer(seconds, label, onDone) {
  stopRestTimer();
  restTimerOnDone = onDone;
  restTimerEl = document.createElement('div');
  restTimerEl.className = 'rest-timer';
  restTimerEl.innerHTML = `
    <div class="row">
      <div class="num">${faSec(seconds)}</div>
      <div class="lbl"><b>استراحت</b>${escapeHTML(label || '')}</div>
      <button class="skip" type="button">رد کردن</button>
    </div>
    <div class="track"><i style="width:100%"></i></div>
  `;
  document.body.appendChild(restTimerEl);

  const numEl = restTimerEl.querySelector('.num');
  const trackEl = restTimerEl.querySelector('.track i');
  const total = seconds;
  let remaining = seconds;

  const finish = () => {
    stopRestTimer();
    if (restTimerOnDone) restTimerOnDone();
  };

  restTimerEl.querySelector('.skip').addEventListener('click', finish);

  restTimerInterval = setInterval(() => {
    remaining--;
    if (remaining <= 0) { finish(); return; }
    numEl.textContent = faSec(remaining);
    trackEl.style.width = (remaining / total * 100) + '%';
  }, 1000);
}

export function stopRestTimer() {
  if (restTimerInterval) { clearInterval(restTimerInterval); restTimerInterval = null; }
  if (restTimerEl) { restTimerEl.remove(); restTimerEl = null; }
}

// ---- Confirm dialog ----
export function confirmDialog({ title, body, confirmLabel = 'تأیید', cancelLabel = 'انصراف', danger = false }) {
  return new Promise(resolve => {
    const { close } = openModal(`
      <div class="modal-h">
        <h3>${escapeHTML(title)}</h3>
        <button class="close" data-close type="button">${ICONS.close}</button>
      </div>
      <p style="color:var(--muted);font-size:12.5px;line-height:1.85;margin-bottom:14px">${body}</p>
      <div style="display:flex;gap:8px">
        <button class="btn ghost" data-close type="button" style="flex:1">${cancelLabel}</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" data-confirm type="button" style="flex:1">${confirmLabel}</button>
      </div>
    `, { onClose: () => resolve(false) });
    const ov = document.querySelector('.modal-overlay:last-child');
    ov.querySelector('[data-confirm]').addEventListener('click', () => {
      close();
      resolve(true);
    });
  });
}

// ---- Offline indicator ----
export function isOnline() { return navigator.onLine; }

export function onOnlineChange(cb) {
  window.addEventListener('online', () => cb(true));
  window.addEventListener('offline', () => cb(false));
}
