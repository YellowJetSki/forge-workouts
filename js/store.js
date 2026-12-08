// Persistence: everything lives in localStorage on this device.
const KEY = 'forge:data:v1';

export const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => {
  const x = d instanceof Date ? d : new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};
export const parseDayKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function defaults() {
  return {
    v: 1,
    settings: {
      onboarded: false,
      name: '',
      unit: 'lb',
      restDay: 0, // Sunday
      weeklyGoal: 6,
      autoDeload: true,
      sound: true,
      vibrate: true,
      wakeLock: true,
      blockStart: dayKey(),
      program: 'ppl',
      programStart: null, // ISO time the current program was chosen
      programStartIdx: 0, // where the order starts if nothing's been done since
      kbs: [36, 36, 50], // kettlebells you own, in your unit
    },
    overrides: {}, // { dayId: { slotIndex: { ex, sets } } }
    sessions: [],
    active: null,
    achievements: {}, // { id: { date, xp } }
    bodyweight: [], // [{ date: 'YYYY-MM-DD', w }]
    deload: { skip: null, force: null }, // week keys
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    const d = defaults();
    return {
      ...d,
      ...data,
      settings: { ...d.settings, ...(data.settings || {}) },
      deload: { ...d.deload, ...(data.deload || {}) },
    };
  } catch (e) {
    console.error('Could not read saved data', e);
    return defaults();
  }
}

export let state = load();

let saveFailed = false;
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch (e) {
    if (!saveFailed) {
      saveFailed = true;
      window.dispatchEvent(new CustomEvent('forge:savefail'));
    }
  }
}

let t = null;
export function saveSoon() {
  clearTimeout(t);
  t = setTimeout(save, 300);
}

export function replaceState(next) {
  const d = defaults();
  state = {
    ...d,
    ...next,
    settings: { ...d.settings, ...(next.settings || {}) },
    deload: { ...d.deload, ...(next.deload || {}) },
  };
  save();
}

export function resetAll() {
  state = defaults();
  save();
}

export function exportJSON() {
  return JSON.stringify({ app: 'forge', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  const data = parsed && parsed.app === 'forge' ? parsed.data : parsed;
  if (!data || !Array.isArray(data.sessions) || !data.settings) {
    throw new Error('That file isn\'t a Forge backup.');
  }
  replaceState(data);
}

const round1 = (n) => Math.round(n * 10) / 10;

// Convert every stored weight when the unit changes.
export function convertUnits(to) {
  const from = state.settings.unit;
  if (from === to) return;
  const f = to === 'kg' ? 1 / 2.20462 : 2.20462;
  const conv = (w) => (typeof w === 'number' ? round1(w * f) : w);
  const fixSession = (s) => {
    for (const it of s.items) {
      for (const set of it.sets) set.w = conv(set.w);
      if (it.rec && typeof it.rec.w === 'number') it.rec.w = conv(it.rec.w);
    }
    for (const pr of s.prs || []) pr.w = conv(pr.w);
    if (typeof s.volume === 'number') s.volume = Math.round(s.volume * f);
  };
  state.sessions.forEach(fixSession);
  if (state.active) fixSession(state.active);
  state.bodyweight.forEach((b) => (b.w = conv(b.w)));
  // Kettlebells come in round sizes: snap to the nearest whole unit.
  state.settings.kbs = (state.settings.kbs || []).map((w) => Math.round(w * f));
  state.settings.unit = to;
  save();
}

// Ask the browser not to evict our storage.
export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const already = await navigator.storage.persisted();
      if (!already) await navigator.storage.persist();
    }
  } catch { /* not supported */ }
}
