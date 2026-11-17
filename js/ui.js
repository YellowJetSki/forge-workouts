// Shared UI helpers: escaping, icons, toasts, sheets, confetti, sound, charts.
import { state } from './store.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const P = {
  today: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  plan: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  progress: '<path d="M4 4v16h16"/><path d="M7.5 14.5l3.5-4 3 3 5-6.5"/>',
  history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  profile: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0V4z"/><path d="M8 6.5H5.5a2.5 2.5 0 0 0 2.6 4M16 6.5h2.5a2.5 2.5 0 0 1-2.6 4M12 13.5V17M8.5 20h7M10 17h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  swap: '<path d="M7 7.5h12.5L16 4M17 16.5H4.5L8 20"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.2 1.6M9.5 3h5"/>',
  flame: '<path d="M12 3c.8 3.7 5.5 5.6 5.5 10.3a5.5 5.5 0 0 1-11 0c0-2.6 1.4-3.9 2.1-5.6.9 1.4 1.6 2 2.3 2.1-.2-2.7.2-4.9 1.1-6.8z"/>',
  bolt: '<path d="M13 3L5.5 13.5H11l-1 7.5 7.5-10.5H12L13 3z"/>',
  chevR: '<path d="M9.5 6l6 6-6 6"/>',
  chevL: '<path d="M14.5 6l-6 6 6 6"/>',
  chevD: '<path d="M6 9.5l6 6 6-6"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.9 12.5h9.2L17.5 7M9.5 7V4.5h5V7"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/>',
  book: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z"/><path d="M5 18a2 2 0 0 1 2-2h11.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/>',
  lock: '<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  play: '<path d="M8 5l11 7-11 7V5z"/>',
  flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
  dots: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z"/>',
  install: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M12 8v6M9.5 11.5L12 14l2.5-2.5"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 9a5 5 0 0 1 7 0l-2.2 2.2"/>',
};

export function icon(name, size = 22, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

// ---------------------------------------------------------------- formatting
export const unit = () => state.settings.unit;
export const fmtInt = (n) => Math.round(n || 0).toLocaleString();
export function fmtBig(n) {
  n = Math.round(n || 0);
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 1e4) return Math.round(n / 1e3) + 'k';
  return n.toLocaleString();
}
export function fmtDuration(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
export function fmtClock(ms) {
  const t = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
export function fmtElapsed(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
export const fmtDate = (d, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(d).toLocaleDateString(undefined, opts);
export const fmtTime = (d) => new Date(d).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

// ---------------------------------------------------------------- toast
let toastTimer = null;
export function toast(msg, { tone = '', ms = 2600, action = null } = {}) {
  const el = document.getElementById('toast');
  el.className = `toast show ${tone}`;
  el.innerHTML = `<span>${msg}</span>${action ? `<button class="toast-btn" type="button">${esc(action.label)}</button>` : ''}`;
  if (action) el.querySelector('button').onclick = () => { hideToast(); action.run(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms);
}
function hideToast() {
  document.getElementById('toast').classList.remove('show');
}

// ---------------------------------------------------------------- sheet
let sheetClose = null;
export function openSheet(html, { onClose, cls = '' } = {}) {
  const root = document.getElementById('sheet-root');
  root.innerHTML = `<div class="sheet-backdrop" data-action="closeSheet"></div>
    <div class="sheet ${cls}" role="dialog" aria-modal="true">
      <div class="sheet-grip"></div>
      <button class="icon-btn sheet-x" type="button" data-action="closeSheet" aria-label="Close">${icon('x', 20)}</button>
      <div class="sheet-body">${html}</div>
    </div>`;
  root.classList.add('open');
  document.body.classList.add('sheet-open');
  sheetClose = onClose || null;
  requestAnimationFrame(() => {
    const sheet = root.querySelector('.sheet');
    if (sheet) sheet.classList.add('in');
  });
  return root.querySelector('.sheet-body');
}
export function updateSheet(html) {
  const body = document.querySelector('#sheet-root .sheet-body');
  if (body) body.innerHTML = html;
}
export function closeSheet() {
  const root = document.getElementById('sheet-root');
  if (!root.classList.contains('open')) return;
  root.classList.remove('open');
  root.innerHTML = '';
  document.body.classList.remove('sheet-open');
  const cb = sheetClose;
  sheetClose = null;
  if (cb) cb();
}
export const sheetIsOpen = () => document.getElementById('sheet-root').classList.contains('open');

export function confirmSheet({ title, body = '', ok = 'Confirm', cancel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let answered = false;
    const el = openSheet(`
      <h2 class="sheet-title">${esc(title)}</h2>
      ${body ? `<p class="sheet-text">${body}</p>` : ''}
      <div class="btn-row">
        <button class="btn ghost" type="button" data-c="0">${esc(cancel)}</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" type="button" data-c="1">${esc(ok)}</button>
      </div>`, { onClose: () => { if (!answered) resolve(false); } });
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      answered = true;
      closeSheet();
      resolve(b.dataset.c === '1');
    }));
  });
}

// ---------------------------------------------------------------- feedback
let audioCtx = null;
export function beep(kind = 'rest') {
  if (!state.settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'pr' ? [523, 659, 784, 1047] : kind === 'done' ? [392, 523, 659, 784] : [880, 880, 1175];
    const gap = kind === 'rest' ? 0.22 : 0.11;
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = kind === 'rest' ? 'square' : 'triangle';
      o.frequency.value = f;
      const t0 = audioCtx.currentTime + i * gap;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(kind === 'rest' ? 0.08 : 0.15, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + gap * 0.9);
      o.connect(g).connect(audioCtx.destination);
      o.start(t0);
      o.stop(t0 + gap);
    });
  } catch { /* audio unavailable */ }
}
export function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { /* noop */ }
}
export function buzz(pattern) {
  if (state.settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti(intensity = 1) {
  if (reduceMotion()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  document.body.appendChild(c);
  const dpr = window.devicePixelRatio || 1;
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const colors = ['#D7373D', '#2F6AE6', '#2FA866', '#F2C230', '#E8EAED'];
  const n = Math.round(110 * intensity);
  const parts = Array.from({ length: n }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 80,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 4,
    w: 6 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    c: colors[Math.floor(Math.random() * colors.length)],
    round: Math.random() < 0.35,
  }));
  const start = performance.now();
  function frame(t) {
    const el = t - start;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.38;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - el / 2600);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (el < 2700) requestAnimationFrame(frame);
    else c.remove();
  }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- charts
// Simple SVG line chart. points: [{ x: label, y: number, hi?: bool }]
export function lineChart(points, { height = 160, color = 'var(--day)', fmt = (v) => Math.round(v) } = {}) {
  if (!points.length) return '';
  const W = 320;
  const H = height;
  const pad = { l: 36, r: 10, t: 12, b: 22 };
  const ys = points.map((p) => p.y);
  let lo = Math.min(...ys);
  let hi = Math.max(...ys);
  if (lo === hi) { lo -= 1; hi += 1; }
  const span = hi - lo;
  lo -= span * 0.12;
  hi += span * 0.12;
  const X = (i) => pad.l + (points.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (points.length - 1));
  const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L${X(points.length - 1).toFixed(1)},${H - pad.b} L${X(0).toFixed(1)},${H - pad.b} Z`;
  const ticks = [hi - span * 0.12, (hi + lo) / 2, lo + span * 0.12];
  const gid = 'g' + Math.random().toString(36).slice(2, 7);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">
    <defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${ticks.map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="grid"/><text x="${pad.l - 6}" y="${(Y(v) + 4).toFixed(1)}" class="axis" text-anchor="end">${fmt(v)}</text>`).join('')}
    <path d="${area}" fill="url(#${gid})"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    ${points.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.hi ? 5 : 3.5}" fill="${p.hi ? 'var(--gold)' : color}" stroke="var(--surface)" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}
    <text x="${pad.l}" y="${H - 5}" class="axis">${esc(points[0].x)}</text>
    ${points.length > 1 ? `<text x="${W - pad.r}" y="${H - 5}" class="axis" text-anchor="end">${esc(points[points.length - 1].x)}</text>` : ''}
  </svg>`;
}

export function barChart(bars, { height = 140, fmt = (v) => v } = {}) {
  const W = 320;
  const H = height;
  const pad = { l: 6, r: 6, t: 18, b: 22 };
  const max = Math.max(1, ...bars.map((b) => b.y));
  const bw = (W - pad.l - pad.r) / bars.length;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">
    ${bars.map((b, i) => {
      const h = (b.y / max) * (H - pad.t - pad.b);
      const x = pad.l + i * bw + bw * 0.18;
      const y = H - pad.b - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(h, b.y ? 2 : 0).toFixed(1)}" rx="4" fill="${b.hi ? 'var(--chalk)' : 'var(--line-strong)'}"/>
        ${b.y ? `<text x="${(x + bw * 0.32).toFixed(1)}" y="${(y - 5).toFixed(1)}" class="axis" text-anchor="middle">${fmt(b.y)}</text>` : ''}
        <text x="${(x + bw * 0.32).toFixed(1)}" y="${H - 6}" class="axis" text-anchor="middle">${esc(b.x)}</text>`;
    }).join('')}
  </svg>`;
}
