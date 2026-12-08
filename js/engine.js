// Training logic: schedule, recommendations, PRs, XP, levels, achievements.
import { state, save, dayKey, parseDayKey, uid } from './store.js';
import { EX, increment, TRACKED_MUSCLES } from './exercises.js';
import { DAY, PROGRAMS, BLOCK_WEEKS } from './program.js';

const DAY_MS = 86400000;

// ---------------------------------------------------------------- program
export function getDay(dayId) {
  const base = DAY[dayId];
  const ov = state.overrides[dayId] || {};
  return {
    ...base,
    slots: base.slots.map((sl, i) => ({ ...sl, ...(ov[i] || {}), base: sl, idx: i, custom: !!ov[i] })),
  };
}

export function setOverride(dayId, idx, patch) {
  const base = DAY[dayId].slots[idx];
  const cur = { ...((state.overrides[dayId] || {})[idx] || {}), ...patch };
  for (const k of Object.keys(cur)) if (cur[k] === base[k]) delete cur[k];
  state.overrides[dayId] = state.overrides[dayId] || {};
  if (Object.keys(cur).length) state.overrides[dayId][idx] = cur;
  else delete state.overrides[dayId][idx];
  if (!Object.keys(state.overrides[dayId]).length) delete state.overrides[dayId];
  save();
}

export const hasOverrides = () => rotation().some((id) => state.overrides[id]);
export function clearOverrides() {
  for (const id of rotation()) delete state.overrides[id];
  save();
}

// ---------------------------------------------------------------- calendar
export function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
export function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS);

export const isRestDay = (date) => date.getDay() === state.settings.restDay;

// ---------------------------------------------------------------- program & rotation
export const programId = () => (PROGRAMS[state.settings.program] ? state.settings.program : 'ppl');
export const program = () => PROGRAMS[programId()];
export const rotation = () => program().days;
export const programDays = () => rotation().map((id) => getDay(id));

// When switching programs, start on the day that shares the fewest main muscles
// with a workout from the last two days, so nothing gets hammered back to back.
export function bestStartIndex(pid) {
  const days = PROGRAMS[pid].days;
  const last = state.sessions[state.sessions.length - 1];
  if (!last || Date.now() - new Date(last.start).getTime() > 2 * DAY_MS) return 0;
  // Main muscles count 1, helpers ½ (same as the weekly set counter).
  const loadOf = (exIds) => {
    const m = {};
    for (const id of exIds) {
      const ex = EX[id];
      if (!ex) continue;
      for (const p of ex.primary) m[p] = 1;
      for (const s of ex.secondary) m[s] = Math.max(m[s] || 0, 0.5);
    }
    return m;
  };
  const used = loadOf(last.items.map((it) => it.ex));
  const scores = days.map((id) => {
    const day = loadOf(getDay(id).slots.map((sl) => sl.ex));
    return Object.keys(day).reduce((a, m) => a + day[m] * (used[m] || 0), 0);
  });
  // Earliest day in the order that's within a hair of the least overlap.
  const min = Math.min(...scores);
  return scores.findIndex((sc) => sc <= min + 0.5);
}

export function setProgram(pid) {
  state.settings.programStartIdx = bestStartIndex(pid);
  state.settings.program = pid;
  state.settings.programStart = new Date().toISOString();
  save();
}

// Workouts run in order. The next one is whatever follows your most recent workout
// in this program, so doing a different day simply moves the rest of the order along.
export function nextUpIndex() {
  const rot = rotation();
  const since = state.settings.programStart || '';
  for (let i = state.sessions.length - 1; i >= 0; i--) {
    const s = state.sessions[i];
    if (s.start < since) break;
    const k = rot.indexOf(s.dayId);
    if (k >= 0) return (k + 1) % rot.length;
  }
  return (state.settings.programStartIdx || 0) % rot.length;
}
export const nextUp = () => rotation()[nextUpIndex()];
export function nextAfter(dayId) {
  const rot = rotation();
  return rot[(rot.indexOf(dayId) + 1) % rot.length];
}

// This week: what you did on past days, plus upcoming workouts in order on the
// remaining training days.
export function weekPlan(now = new Date()) {
  const rot = rotation();
  const today = dayKey(now);
  const a = state.active;
  const activeToday = a && dayKey(new Date(a.start)) === today && rot.includes(a.dayId);
  let idx = activeToday ? (rot.indexOf(a.dayId) + 1) % rot.length : nextUpIndex();
  return weekDays(now).map((d) => {
    const key = dayKey(d);
    const ses = sessionsOn(d);
    const rest = isRestDay(d);
    const base = { date: d, key, today: key === today, rest };
    if (ses.length) return { ...base, type: 'done', dayId: ses[ses.length - 1].dayId, sessions: ses };
    if (key < today) return { ...base, type: rest ? 'rest' : 'missed' };
    if (key === today && activeToday) return { ...base, type: 'active', dayId: a.dayId };
    if (rest) return { ...base, type: 'rest' };
    const dayId = rot[idx];
    idx = (idx + 1) % rot.length;
    return { ...base, type: 'planned', dayId };
  });
}

// Weeks start the day after the rest day (rest day ends the week).
export function weekStart(date) {
  const d = startOfDay(date);
  const first = (state.settings.restDay + 1) % 7;
  return addDays(d, -((d.getDay() - first + 7) % 7));
}
export const weekKey = (date) => dayKey(weekStart(date));
export const weekDays = (date) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(date), i));

export function blockWeek(date = new Date()) {
  const weeks = Math.floor(daysBetween(weekStart(parseDayKey(state.settings.blockStart)), weekStart(date)) / 7);
  return (((weeks % BLOCK_WEEKS) + BLOCK_WEEKS) % BLOCK_WEEKS) + 1;
}

export function isDeloadWeek(date = new Date()) {
  const wk = weekKey(date);
  if (state.deload.force === wk) return true;
  if (!state.settings.autoDeload) return false;
  return blockWeek(date) === BLOCK_WEEKS && state.deload.skip !== wk;
}

export function sessionsInWeek(date) {
  const s = weekStart(date).getTime();
  const e = addDays(weekStart(date), 7).getTime();
  return state.sessions.filter((x) => {
    const t = new Date(x.start).getTime();
    return t >= s && t < e;
  });
}

export function sessionsOn(date) {
  const k = dayKey(date);
  return state.sessions.filter((x) => dayKey(new Date(x.start)) === k);
}

// ---------------------------------------------------------------- loads
export function bodyweightRef() {
  const bw = state.bodyweight;
  if (bw.length) return bw[bw.length - 1].w;
  return state.settings.unit === 'kg' ? 75 : 165;
}

export function effLoad(ex, w) {
  const v = w || 0;
  if (ex.load === 'bodyweight') return bodyweightRef() + v;
  if (ex.load === 'assisted') return Math.max(bodyweightRef() - v, 1);
  return v;
}

export const e1rm = (w, r) => (!r ? 0 : r === 1 ? w : w * (1 + r / 30));
export const setScore = (ex, set) => e1rm(effLoad(ex, set.w), set.r);
export const roundTo = (x, inc) => Math.round(Math.round(x / inc) * inc * 100) / 100;

export function fmtNum(n) {
  if (n == null || Number.isNaN(n)) return '–';
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

export function fmtLoad(ex, w) {
  const u = state.settings.unit;
  if (ex.kb === 'double') return `2 × ${fmtNum(w)} ${u}`;
  if (ex.load === 'bodyweight') return w ? `+${fmtNum(w)} ${u}` : 'bodyweight';
  if (ex.load === 'assisted') return `${fmtNum(w || 0)} ${u} assist`;
  return `${fmtNum(w)} ${u}`;
}

// "8–12", or just "10" when the range is a single number.
export const repRange = (t) => (t.min === t.max ? `${t.min}` : `${t.min}–${t.max}`);

// Short "135×8" style text for a logged set.
export function setTxt(ex, s) {
  if (ex.load === 'bodyweight') return s.w ? `+${fmtNum(s.w)}×${s.r}` : `${s.r} reps`;
  if (ex.load === 'assisted') return `${s.r} (−${fmtNum(s.w || 0)})`;
  return `${fmtNum(s.w)}×${s.r}`;
}

// ---------------------------------------------------------------- history
export function historyFor(exId, { includeDeload = false } = {}) {
  const out = [];
  for (const s of state.sessions) {
    if (s.deload && !includeDeload) continue;
    for (const it of s.items) {
      if (it.ex !== exId) continue;
      const sets = it.sets.filter((x) => x.r > 0);
      if (sets.length) out.push({ date: s.start, sets, sessionId: s.id, deload: !!s.deload, target: it.target });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function lastSets(exId) {
  const h = historyFor(exId, { includeDeload: true });
  return h.length ? h[h.length - 1].sets : [];
}

export function bestScore(exId) {
  const ex = EX[exId];
  let best = 0;
  for (const h of historyFor(exId, { includeDeload: true })) {
    for (const st of h.sets) best = Math.max(best, setScore(ex, st));
  }
  return best;
}

const hardest = (ex, sets) => sets.reduce((a, b) => (effLoad(ex, b.w) > effLoad(ex, a.w) ? b : a));

// ---------------------------------------------------------------- recommendations
// Double progression: same weight + more reps until every set hits the top of the
// range, then add the smallest increment and start again from the bottom.
export function recommend(exId, target, { deload = false } = {}) {
  const ex = EX[exId];
  const unit = state.settings.unit;
  const inc = increment(ex, unit);
  const { min, max } = target;
  const n = target.sets;
  const fill = (r) => Array(n).fill(r);
  const f = (w) => fmtLoad(ex, w);
  const hist = historyFor(exId);

  if (ex.kb && kbOptions(ex).length) return recommendKB(ex, target, hist, deload);

  if (!hist.length) {
    return {
      kind: 'new',
      w: null,
      reps: fill(Math.ceil((min + max) / 2)),
      msg: ex.load === 'bodyweight'
        ? `First time on this one. Do as many clean reps as you can, up to ${max}, leaving ${target.rir} in the tank.`
        : `First time on this one. Pick a weight you can lift for ${min}–${max} reps with ${target.rir} left in the tank. Forge takes it from there.`,
    };
  }

  const sets = hist[hist.length - 1].sets;
  const topW = hardest(ex, sets).w || 0;
  const atTop = sets.filter((s) => (s.w || 0) === topW);
  const best = Math.max(...atTop.map((s) => s.r));
  const heavier = (w) => (ex.load === 'assisted' ? Math.max(0, roundTo(w - inc, inc)) : roundTo(w + inc, inc));
  const lighter = (w) => {
    if (ex.load === 'assisted') return roundTo(w + inc, inc);
    if (ex.load === 'bodyweight' && !w) return 0;
    const dropped = roundTo(w * 0.9, inc);
    return Math.max(0, dropped < w ? dropped : roundTo(w - inc, inc));
  };

  if (deload) {
    return {
      kind: 'deload', w: topW, reps: fill(min),
      msg: `Deload week: ${f(topW)}, fewer sets, stop 3–4 reps short of failure. Recovery is when you grow.`,
    };
  }

  const allTop = sets.every((s) => (s.w || 0) === topW && s.r >= max);
  if (allTop) {
    if (ex.load === 'bodyweight' && !topW) {
      return {
        kind: 'up', w: inc, reps: fill(min),
        msg: `${max}+ reps on every set. Time to add load: try +${fmtNum(inc)} ${unit} with a belt or dumbbell, or keep adding reps.`,
      };
    }
    const nw = heavier(topW);
    return {
      kind: 'up', w: nw, reps: fill(min),
      msg: `You hit ${max}+ reps on every set at ${f(topW)}. Go up to ${f(nw)} and build from ${min} reps.`,
    };
  }

  if (best < min) {
    if (ex.load === 'bodyweight' && !topW) {
      return {
        kind: 'down', w: 0, reps: fill(min),
        msg: `Last time topped out at ${best} reps, under the ${min}–${max} range. Keep at it, or swap to an easier variation.`,
      };
    }
    const nw = lighter(topW);
    return {
      kind: 'down', w: nw, reps: fill(min),
      msg: `${f(topW)} got ${best} reps last time, under the ${min}–${max} range. Drop to ${f(nw)} and own the range.`,
    };
  }

  // Stalled? Same weight three sessions running with no rep gains.
  if (hist.length >= 3) {
    const last3 = hist.slice(-3).map((h) => {
      const w = hardest(ex, h.sets).w || 0;
      return { w, r: h.sets.filter((s) => (s.w || 0) === w).reduce((a, s) => a + s.r, 0) };
    });
    const sameW = last3.every((x) => x.w === last3[0].w);
    if (sameW && last3[2].r <= last3[0].r && !(ex.load === 'bodyweight' && !topW)) {
      const nw = lighter(topW);
      return {
        kind: 'stall', w: nw, reps: fill(Math.min(max, min + 2)),
        msg: `Stuck at ${f(topW)} for three sessions. Reset to ${f(nw)} and build back up, or tap Swap for a fresh variation.`,
      };
    }
  }

  const reps = Array.from({ length: n }, (_, i) => {
    const base = (atTop[i] || atTop[atTop.length - 1]).r;
    return Math.min(max, Math.max(min, base + 1));
  });
  return {
    kind: 'same', w: topW, reps,
    msg: new Set(reps).size === 1
      ? `Same weight, beat last time by a rep: aim for ${reps[0]} on every set.`
      : `Same weight, beat last time by a rep: aim for ${reps.join(', ')}.`,
  };
}

// ---------------------------------------------------------------- kettlebells
// Bells you can use for a move: any bell you own for one-bell moves, matched
// pairs for two-bell moves.
export function kbOptions(ex) {
  const bells = (state.settings.kbs || []).filter((w) => w > 0);
  const counts = {};
  bells.forEach((w) => { counts[w] = (counts[w] || 0) + 1; });
  return Object.keys(counts).map(Number)
    .filter((w) => (ex.kb === 'double' ? counts[w] >= 2 : true))
    .sort((a, b) => a - b);
}

// Fixed bells can't go up 5 lb at a time, so progress in this order:
// reps → the next bell you own → an extra set (up to 2) → slower lowering.
function recommendKB(ex, target, hist, deload) {
  const opts = kbOptions(ex);
  const { min, max } = target;
  const n = target.sets;
  const f = (w) => (ex.kb === 'double' ? `${fmtNum(w)} ${state.settings.unit} bells` : `${fmtNum(w)} ${state.settings.unit} bell`);
  const make = (kind, w, reps, msg, extraSets = 0) => ({ kind, w, reps: Array(n + extraSets).fill(reps), msg, extraSets });

  if (!hist.length) {
    const start = ex.kbStart === 'heavy' ? opts[opts.length - 1] : opts[0];
    return make('new', start, Math.ceil((min + max) / 2),
      `First time: start with the ${f(start)} and do ${min === max ? min : `${min}–${max}`} clean reps, stopping ${target.rir} short of failure.`);
  }
  const last = hist[hist.length - 1];
  const sets = last.sets;
  const topW = Math.max(...sets.map((s) => s.w || 0));
  const atTop = sets.filter((s) => (s.w || 0) === topW);
  const best = Math.max(...atTop.map((s) => s.r));
  const planned = last.target ? last.target.sets : n;
  const extra = Math.min(2, Math.max(0, sets.length - planned));

  if (deload) {
    return make('deload', topW, min, `Deload week: the ${f(topW)}, fewer sets, stop 3–4 reps short of failure.`);
  }

  // Simple & Sinister style: move a couple of rounds at a time to the heavier bell.
  if (ex.kbMix) {
    const base = Math.min(...sets.map((s) => s.w || 0));
    const heavy = topW > base ? topW : opts.find((w) => w > base);
    const heavyCount = topW > base ? sets.filter((s) => (s.w || 0) === topW).length : 0;
    const allDone = sets.length >= n && sets.every((s) => s.r >= max);
    const mixed = (count, w2, w1) => Array.from({ length: n }, (_, k) => (k < count ? w2 : w1));
    // Own a mix for two sessions in a row before moving more rounds to the heavier bell.
    const prev = hist[hist.length - 2];
    const prevHeavy = prev ? prev.sets.filter((s) => (s.w || 0) === topW && topW > base).length : -1;
    const ownedTwice = prev && prev.sets.length >= n && prev.sets.every((s) => s.r >= max)
      && Math.min(...prev.sets.map((s) => s.w || 0)) === base && prevHeavy === heavyCount;
    if (allDone && heavy && !ownedTwice) {
      return {
        kind: 'same', w: topW, ws: mixed(heavyCount, topW, base), reps: Array(n).fill(max), extraSets: 0,
        msg: `Clean session. Repeat this ${heavyCount ? 'mix' : 'bell'} once more, then Forge moves two more rounds to the ${f(heavy)}.`,
      };
    }
    if (allDone && heavy) {
      const count = heavyCount + 2;
      if (count >= n) {
        return make('up', heavy, max, `Every round with the ${f(heavy)} now. Own it like you owned the lighter one.`);
      }
      return {
        kind: 'mix', w: heavy, ws: mixed(count, heavy, base), reps: Array(n).fill(max), extraSets: 0,
        msg: `Pavel's way up: do the first ${count} rounds with the ${f(heavy)} and the rest with the ${f(base)}.`,
      };
    }
    if (allDone) {
      return make('density', topW, max,
        `Every round with your heaviest bell. Next goal is Pavel's timed standard: swings in 5 minutes and one get-up a minute. Rest a little less between rounds.`);
    }
    return {
      kind: 'same', w: topW, ws: mixed(heavyCount, topW, base), reps: Array(n).fill(max), extraSets: 0,
      msg: heavyCount
        ? `Same mix as last time: ${heavyCount} rounds with the ${f(topW)}, then the ${f(base)}. Finish every round.`
        : `Same bell as last time. Finish every round with crisp reps.`,
    };
  }

  if (sets.every((s) => (s.w || 0) === topW && s.r >= max)) {
    const heavier = opts.find((w) => w > topW);
    // If the heavier bell was too big a jump recently, build sets first, then retry.
    const failedUp = heavier && hist.slice(-4).some((h) => {
      const at = h.sets.filter((s) => s.w === heavier);
      return at.length && Math.max(...at.map((s) => s.r)) < min - 2;
    });
    if (heavier && !(failedUp && extra < 2)) {
      return make('up', heavier, min,
        `You own the ${f(topW)} for ${max}+ reps. Step up to the ${f(heavier)}: expect fewer reps and build back up. Finish with the lighter bell if you need to.`);
    }
    if (extra < 2) {
      return make('sets', topW, max,
        `Top of the range with your heaviest ${ex.kb === 'double' ? 'pair' : 'bell'}. Today adds a set (${n + extra + 1} total); more hard sets means more growth.`, extra + 1);
    }
    return make('tempo', topW, max,
      `Reps and sets maxed with the ${f(topW)}. Keep both and take 3 seconds to lower every rep, or swap to a harder variation.`, 2);
  }

  if (best < min - 2) {
    const lighter = [...opts].reverse().find((w) => w < topW);
    if (lighter) {
      return make('down', lighter, Math.min(max, min + 2),
        `The ${f(topW)} only got ${best} reps. Go back to the ${f(lighter)} for now and push the reps higher first.`, extra);
    }
  }

  const reps = Array.from({ length: n + extra }, (_, i) => {
    const base = (atTop[i] || atTop[atTop.length - 1]).r;
    return Math.min(max, Math.max(min, base + 1));
  });
  const msg = best < min
    ? `Below the ${min}–${max} range with the ${f(topW)}. Stick with it and add a rep or two each time.`
    : new Set(reps).size === 1
      ? `Same bell, beat last time by a rep: aim for ${reps[0]} on every set.`
      : `Same bell, beat last time by a rep: aim for ${reps.join(', ')}.`;
  return { kind: 'same', w: topW, reps, msg, extraSets: extra };
}

// Warm-up ramp for the heavy opener.
export function warmups(ex, w) {
  if (!w || ex.load !== 'weight') return [];
  const unit = state.settings.unit;
  const inc = increment(ex, unit);
  const bar = unit === 'kg' ? 20 : 45;
  const steps = ex.equip === 'barbell'
    ? [[0, 10], [0.5, 6], [0.7, 4], [0.85, 2]]
    : [[0.5, 8], [0.75, 4]];
  const out = [];
  for (const [p, r] of steps) {
    let ww = p === 0 ? bar : roundTo(w * p, inc);
    if (ex.equip === 'barbell') ww = Math.max(bar, ww);
    if (ww >= w || ww <= 0) continue;
    if (out.length && out[out.length - 1].w >= ww) continue;
    out.push({ w: ww, r });
  }
  return out;
}

export function platesPerSide(total) {
  const unit = state.settings.unit;
  const bar = unit === 'kg' ? 20 : 45;
  const plates = unit === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5];
  let side = (total - bar) / 2;
  if (!(side >= 0)) return null;
  const out = [];
  for (const p of plates) {
    while (side >= p - 1e-9) {
      out.push(p);
      side -= p;
    }
  }
  return { bar, plates: out, leftover: Math.round(side * 2 * 100) / 100 };
}

const WARMUP_GROUPS = new Set(['press_flat', 'press_incline', 'press_vertical', 'squat', 'hinge', 'row', 'vertical_pull', 'glute']);
export const wantsWarmup = (ex, idx) => idx <= 1 && WARMUP_GROUPS.has(ex.group) && ex.load === 'weight' && !ex.kb;

// ---------------------------------------------------------------- sessions
export function makeItem(exId, target, slot, deload) {
  const rec = recommend(exId, target, { deload });
  return {
    ex: exId, slot, target, rec,
    swapped: false,
    sets: Array.from({ length: target.sets + (rec.extraSets || 0) }, () => ({ w: null, r: null, done: false })),
  };
}

export function startSession(dayId) {
  const day = getDay(dayId);
  const deload = isDeloadWeek();
  const items = day.slots.map((sl) => {
    const it = makeItem(sl.ex, {
      sets: deload ? Math.max(1, Math.ceil(sl.sets / 2)) : sl.sets,
      min: sl.min, max: sl.max,
      rir: deload ? '3–4' : sl.rir,
      rest: sl.rest,
    }, sl.idx, deload);
    it.pair = sl.pair || null;
    return it;
  });
  state.active = {
    id: uid(), dayId, start: new Date().toISOString(), deload, items,
    circuits: day.circuits || null,
    restEnd: null, restTotal: 0, open: 0,
  };
  save();
  return state.active;
}

// Does this logged set count as a PR versus history and earlier sets today?
export function checkPR(itemIdx, setIdx) {
  const it = state.active.items[itemIdx];
  const ex = EX[it.ex];
  const set = it.sets[setIdx];
  const prior = bestScore(it.ex);
  if (!prior) return false;
  const score = setScore(ex, set);
  let todayBest = 0;
  state.active.items.forEach((o, i) => {
    if (o.ex !== it.ex) return;
    o.sets.forEach((s, j) => {
      if (s.done && !(i === itemIdx && j === setIdx)) todayBest = Math.max(todayBest, setScore(ex, s));
    });
  });
  return score > prior + 0.01 && score > todayBest + 0.01;
}

export const setMeetsTarget = (ex, it, j, set) => {
  const tr = it.rec.reps[j] ?? it.rec.reps[it.rec.reps.length - 1];
  if (set.r < tr) return false;
  if (it.rec.w == null) return true;
  return effLoad(ex, set.w) >= effLoad(ex, it.rec.w) - 0.01;
};

export function liveXP(a = state.active) {
  if (!a) return 0;
  let xp = 0;
  a.items.forEach((it) => {
    const ex = EX[it.ex];
    it.sets.forEach((s, j) => {
      if (!s.done) return;
      xp += 10;
      if (setMeetsTarget(ex, it, j, s)) xp += 5;
      if (s.pr) xp += 50;
    });
  });
  return xp;
}

export function sessionVolume(items) {
  let v = 0;
  for (const it of items) {
    const ex = EX[it.ex];
    if (ex.load === 'assisted') continue;
    const bells = ex.kb === 'double' ? 2 : 1;
    for (const s of it.sets) if (s.done !== false) v += (s.w || 0) * (s.r || 0) * bells;
  }
  return Math.round(v);
}

export function finishSession() {
  const a = state.active;
  const end = new Date();
  let planned = 0;
  let done = 0;
  let metTarget = 0;
  a.items.forEach((it) => {
    const ex = EX[it.ex];
    planned += it.sets.length;
    it.sets.forEach((s, j) => {
      if (!s.done) return;
      done++;
      if (setMeetsTarget(ex, it, j, s)) metTarget++;
    });
  });
  const items = a.items
    .map((it) => ({
      ex: it.ex, slot: it.slot, target: it.target, swapped: it.swapped,
      sets: it.sets.filter((s) => s.done).map((s) => ({ w: s.w, r: s.r, pr: !!s.pr })),
    }))
    .filter((it) => it.sets.length);

  const prs = [];
  for (const it of items) {
    const ex = EX[it.ex];
    const prSets = it.sets.filter((s) => s.pr);
    if (prSets.length) {
      const b = prSets.reduce((x, y) => (setScore(ex, y) > setScore(ex, x) ? y : x));
      prs.push({ ex: it.ex, w: b.w, r: b.r });
    }
  }

  const weekBefore = sessionsInWeek(new Date(a.start)).length;
  const parts = [['Sets logged', done * 10]];
  if (metTarget) parts.push(['Targets hit', metTarget * 5]);
  if (prs.length) parts.push([prs.length === 1 ? 'Personal record' : 'Personal records', prs.length * 50]);
  parts.push(['Workout finished', 100]);
  if (done >= planned && planned > 0) parts.push(['Every set done', 50]);
  if (weekBefore + 1 === state.settings.weeklyGoal) parts.push(['Weekly goal reached', 250]);

  const session = {
    id: a.id, dayId: a.dayId, start: a.start, end: end.toISOString(), deload: !!a.deload,
    items, prs, volume: sessionVolume(items), sets: done, planned,
    xp: parts.reduce((x, p) => x + p[1], 0), xpParts: parts, notes: '',
  };
  const levelBefore = levelInfo(totalXP()).level;
  state.sessions.push(session);
  state.sessions.sort((x, y) => (x.start < y.start ? -1 : 1));
  state.active = null;
  const unlocked = checkAchievements();
  save();
  return { session, unlocked, levelBefore, levelAfter: levelInfo(totalXP()).level };
}

export function deleteSession(id) {
  state.sessions = state.sessions.filter((s) => s.id !== id);
  save();
}

// ---------------------------------------------------------------- XP & levels
export function totalXP() {
  return state.sessions.reduce((a, s) => a + (s.xp || 0), 0)
    + Object.values(state.achievements).reduce((a, x) => a + (x.xp || 0), 0);
}
export const xpForLevel = (L) => 125 * L * (L - 1);

const TITLES = [
  [1, 'Rookie'], [5, 'Gym regular'], [10, 'Iron apprentice'], [15, 'Plate pusher'],
  [20, 'Barbell brawler'], [25, 'Steel sculptor'], [30, 'Iron titan'], [40, 'Legend'], [50, 'Olympian'],
];
export function titleFor(L) {
  let t = TITLES[0][1];
  for (const [lv, name] of TITLES) if (L >= lv) t = name;
  return t;
}

export function levelInfo(xp = totalXP()) {
  let L = 1;
  while (xpForLevel(L + 1) <= xp) L++;
  const base = xpForLevel(L);
  const next = xpForLevel(L + 1);
  return { level: L, xp, into: xp - base, span: next - base, pct: (xp - base) / (next - base), title: titleFor(L) };
}

// ---------------------------------------------------------------- streaks & stats
function weekCounts() {
  const m = {};
  for (const s of state.sessions) {
    const k = weekKey(new Date(s.start));
    m[k] = (m[k] || 0) + 1;
  }
  return m;
}

export function weekStreak() {
  const goal = state.settings.weeklyGoal;
  const counts = weekCounts();
  let wk = weekStart(new Date());
  let streak = (counts[dayKey(wk)] || 0) >= goal ? 1 : 0;
  wk = addDays(wk, -7);
  while ((counts[dayKey(wk)] || 0) >= goal) {
    streak++;
    wk = addDays(wk, -7);
  }
  return streak;
}

export function bestWeekStreak() {
  const goal = state.settings.weeklyGoal;
  const keys = Object.entries(weekCounts()).filter(([, c]) => c >= goal).map(([k]) => k).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const k of keys) {
    run = prev && daysBetween(parseDayKey(prev), parseDayKey(k)) === 7 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export function stats() {
  const s = state.sessions;
  const maxW = {};
  let volume = 0, prs = 0, bestVol = 0, sets = 0, swaps = 0, deloads = 0, early = false, night = false;
  for (const x of s) {
    volume += x.volume || 0;
    prs += (x.prs || []).length;
    bestVol = Math.max(bestVol, x.volume || 0);
    sets += x.sets || 0;
    if (x.deload) deloads++;
    const h = new Date(x.start).getHours();
    if (h < 7) early = true;
    if (h >= 21) night = true;
    for (const it of x.items) {
      if (it.swapped) swaps++;
      for (const st of it.sets) maxW[it.ex] = Math.max(maxW[it.ex] || 0, st.w || 0);
    }
  }
  const counts = Object.values(weekCounts());
  return {
    workouts: s.length, volume, prs, bestVol, sets, swaps, deloads, early, night, maxW,
    streak: weekStreak(), bestStreak: bestWeekStreak(),
    maxWeekCount: counts.length ? Math.max(...counts) : 0,
  };
}

// ---------------------------------------------------------------- achievements
const lbkg = (lb, kg) => (state.settings.unit === 'kg' ? kg : lb);
export const ACHIEVEMENTS = [
  { id: 'first', name: 'First rep', desc: () => 'Finish your first workout', xp: 100, test: (c) => c.workouts >= 1 },
  { id: 'w10', name: 'Committed', desc: () => 'Finish 10 workouts', xp: 150, test: (c) => c.workouts >= 10 },
  { id: 'w25', name: 'Habit formed', desc: () => 'Finish 25 workouts', xp: 250, test: (c) => c.workouts >= 25 },
  { id: 'w50', name: 'Half century', desc: () => 'Finish 50 workouts', xp: 400, test: (c) => c.workouts >= 50 },
  { id: 'w100', name: 'Centurion', desc: () => 'Finish 100 workouts', xp: 750, test: (c) => c.workouts >= 100 },
  { id: 'w250', name: 'Lifer', desc: () => 'Finish 250 workouts', xp: 1500, test: (c) => c.workouts >= 250 },
  { id: 'perfect_week', name: 'Perfect week', desc: () => 'Finish six workouts in one week', xp: 300, test: (c) => c.maxWeekCount >= 6 },
  { id: 'streak4', name: 'Month strong', desc: () => 'Hit your weekly goal 4 weeks in a row', xp: 300, test: (c) => c.bestStreak >= 4 },
  { id: 'streak12', name: 'Quarter beast', desc: () => 'Hit your weekly goal 12 weeks in a row', xp: 800, test: (c) => c.bestStreak >= 12 },
  { id: 'pr1', name: 'New territory', desc: () => 'Set your first personal record', xp: 100, test: (c) => c.prs >= 1 },
  { id: 'pr25', name: 'Record breaker', desc: () => 'Set 25 personal records', xp: 300, test: (c) => c.prs >= 25 },
  { id: 'pr100', name: 'Unstoppable', desc: () => 'Set 100 personal records', xp: 800, test: (c) => c.prs >= 100 },
  { id: 'heavy_day', name: 'Heavy day', desc: () => `Move ${lbkg('20,000 lb', '9,000 kg')} in one workout`, xp: 200, test: (c) => c.bestVol >= lbkg(20000, 9000) },
  { id: 'vol100k', name: '100K club', desc: () => `Move ${lbkg('100,000 lb', '45,000 kg')} in total`, xp: 300, test: (c) => c.volume >= lbkg(100000, 45000) },
  { id: 'vol1m', name: 'Million club', desc: () => `Move ${lbkg('1,000,000 lb', '450,000 kg')} in total`, xp: 1000, test: (c) => c.volume >= lbkg(1000000, 450000) },
  { id: 'bench1', name: 'One-plate bench', desc: () => `Bench press ${lbkg('135 lb', '60 kg')}`, xp: 200, test: (c) => (c.maxW.bb_bench || 0) >= lbkg(135, 60) },
  { id: 'bench2', name: 'Two-plate bench', desc: () => `Bench press ${lbkg('225 lb', '100 kg')}`, xp: 500, test: (c) => (c.maxW.bb_bench || 0) >= lbkg(225, 100) },
  { id: 'squat2', name: 'Two-plate squat', desc: () => `Squat ${lbkg('225 lb', '100 kg')}`, xp: 300, test: (c) => (c.maxW.back_squat || 0) >= lbkg(225, 100) },
  { id: 'squat3', name: 'Three-plate squat', desc: () => `Squat ${lbkg('315 lb', '140 kg')}`, xp: 600, test: (c) => (c.maxW.back_squat || 0) >= lbkg(315, 140) },
  { id: 'early', name: 'Early bird', desc: () => 'Start a workout before 7 am', xp: 100, test: (c) => c.early },
  { id: 'night', name: 'Night owl', desc: () => 'Start a workout after 9 pm', xp: 100, test: (c) => c.night },
  { id: 'swap', name: 'Adaptable', desc: () => 'Swap an exercise mid-workout', xp: 50, test: (c) => c.swaps >= 1 },
  { id: 'deload', name: 'Smart recovery', desc: () => 'Finish a deload workout', xp: 100, test: (c) => c.deloads >= 1 },
  { id: 'level10', name: 'Double digits', desc: () => 'Reach level 10', xp: 0, test: (c) => c.level >= 10 },
  { id: 'level25', name: 'Steel sculptor', desc: () => 'Reach level 25', xp: 0, test: (c) => c.level >= 25 },
];

export function checkAchievements() {
  const unlocked = [];
  let changed = true;
  while (changed) {
    changed = false;
    const c = { ...stats(), level: levelInfo(totalXP()).level };
    for (const a of ACHIEVEMENTS) {
      if (state.achievements[a.id] || !a.test(c)) continue;
      state.achievements[a.id] = { date: new Date().toISOString(), xp: a.xp };
      unlocked.push(a);
      changed = true;
    }
  }
  if (unlocked.length) save();
  return unlocked;
}

// ---------------------------------------------------------------- analytics
export function muscleSets(date = new Date(), includeActive = true) {
  const out = Object.fromEntries(TRACKED_MUSCLES.map((m) => [m, 0]));
  const add = (exId, sets) => {
    const ex = EX[exId];
    if (!ex || !sets) return;
    const n = sets * (ex.hardness ?? 1);
    for (const m of ex.primary) if (m in out) out[m] += n;
    for (const m of ex.secondary) if (m in out) out[m] += n / 2;
  };
  for (const s of sessionsInWeek(date)) for (const it of s.items) add(it.ex, it.sets.length);
  const a = state.active;
  if (includeActive && a && weekKey(new Date(a.start)) === weekKey(date)) {
    for (const it of a.items) add(it.ex, it.sets.filter((x) => x.done).length);
  }
  return out;
}

export function plannedMuscleSets() {
  const out = Object.fromEntries(TRACKED_MUSCLES.map((m) => [m, 0]));
  for (const d of programDays()) {
    for (const sl of d.slots) {
      const ex = EX[sl.ex];
      const n = sl.sets * (ex.hardness ?? 1);
      for (const m of ex.primary) if (m in out) out[m] += n;
      for (const m of ex.secondary) if (m in out) out[m] += n / 2;
    }
  }
  return out;
}

export function weeklyVolumeSeries(weeks = 8) {
  const start = weekStart(new Date());
  return Array.from({ length: weeks }, (_, i) => {
    const ws = addDays(start, -7 * (weeks - 1 - i));
    const list = sessionsInWeek(ws);
    return { week: ws, volume: list.reduce((a, s) => a + (s.volume || 0), 0), count: list.length };
  });
}

export function exerciseSeries(exId) {
  const ex = EX[exId];
  return historyFor(exId, { includeDeload: true }).map((h) => {
    const top = h.sets.reduce((a, b) => (setScore(ex, b) > setScore(ex, a) ? b : a));
    return { date: h.date, score: setScore(ex, top), top, sets: h.sets, deload: h.deload };
  });
}

export function exercisesWithHistory() {
  const seen = new Map();
  for (const s of state.sessions) for (const it of s.items) seen.set(it.ex, s.start);
  return [...seen.entries()].sort((a, b) => (a[1] === b[1] ? 0 : a[1] < b[1] ? 1 : -1)).map(([id]) => id);
}
