// The live workout screen: logging sets, recommendations, swaps, rest timer.
import { state, save, saveSoon } from './store.js';
import { EX, EXERCISES, GROUPS, EQUIP, MUSCLES, alternativesFor, equipLabel } from './exercises.js';
import { DAY, PAIR_REST } from './program.js';
import * as E from './engine.js';
import {
  esc, icon, toast, openSheet, closeSheet, updateSheet, confirmSheet, confetti, beep, buzz,
  fmtElapsed, fmtClock, fmtDuration, fmtBig, fmtDate, unlockAudio,
} from './ui.js';
import { actions, go } from './router.js';

export let lastFinish = null;

const A = () => state.active;
const u = () => state.settings.unit;
const num = (v) => {
  if (v === '' || v == null) return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export function fmtRest(sec) {
  if (sec >= 120 && sec % 60 === 0) return `${sec / 60} min`;
  if (sec >= 120) return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} min`;
  return `${sec} s`;
}

export function muscleLine(ex) {
  return ex.primary.map((m) => MUSCLES[m]).join(', ');
}

// Exercises sharing a group letter are done in rotation: a pair alternates set for
// set, a circuit cycles through every move each round.
const groupMembers = (s, letter) => s.items.map((_, j) => j).filter((j) => letter && s.items[j].pair === letter);
function activeGroup(s, i) {
  const it = s.items[i];
  if (!it || !it.pair || it.pairOff) return [];
  const g = groupMembers(s, it.pair).filter((j) => !s.items[j].pairOff);
  return g.length >= 2 ? g : [];
}
// The next move in this one's group that still has sets left.
function nextStation(s, i) {
  const g = activeGroup(s, i);
  const k = g.indexOf(i);
  for (let step = 1; step < g.length; step++) {
    const j = g[(k + step) % g.length];
    if (s.items[j].sets.some((x) => !x.done)) return { idx: j, wrapped: k + step >= g.length };
  }
  return { idx: -1, wrapped: false };
}
const groupConf = (s, letter) => (s.circuits && s.circuits[letter]) || { station: PAIR_REST, round: PAIR_REST };

const totals = (s = A()) => {
  let total = 0;
  let done = 0;
  s.items.forEach((it) => it.sets.forEach((x) => { total++; if (x.done) done++; }));
  return { total, done };
};

function weightHeader(ex) {
  if (ex.load === 'bodyweight') return `+${u()}`;
  if (ex.load === 'assisted') return `Assist`;
  if (ex.kb === 'double') return `${u()} each`;
  return u();
}

function placeholders(it, j) {
  let w = it.rec.w;
  if (it.rec.ws) w = it.rec.ws[j] ?? it.rec.w; // planned mix of bells
  else {
    for (let k = j - 1; k >= 0; k--) {
      if (it.sets[k].w != null) { w = it.sets[k].w; break; }
    }
  }
  const ex = EX[it.ex];
  if (w == null && ex.load !== 'weight') w = 0;
  const r = it.rec.reps[j] ?? it.rec.reps[it.rec.reps.length - 1];
  return { w, r };
}

const REC_TAG = {
  new: 'Find your weight', up: 'Weight up', same: 'Add a rep', down: 'Go lighter',
  stall: 'Reset', deload: 'Deload', sets: 'Add a set', tempo: 'Slow it down',
  mix: 'Heavier rounds', density: 'Beat the clock',
};

function recLoad(ex, w) {
  if (ex.load === 'bodyweight' && !w) return '<span class="rec-word">Bodyweight</span>';
  const pre = ex.load === 'bodyweight' ? '+' : '';
  const suf = ex.load === 'assisted' ? `${u()} assist` : ex.kb === 'double' ? `${u()} each` : u();
  return `<span class="rec-big">${pre}${E.fmtNum(w)}</span><span class="rec-unit">${suf}</span>`;
}

function recBlock(it) {
  const ex = EX[it.ex];
  const r = it.rec;
  const reps = [...new Set(r.reps)].length === 1 ? `${r.reps[0]}` : r.reps.join(', ');
  const heavyRounds = r.ws ? r.ws.filter((w) => w === r.w).length : 0;
  const target = r.w == null
    ? `<span class="rec-big">${E.repRange(it.target)}</span><span class="rec-unit">reps</span>`
    : r.ws && heavyRounds < r.ws.length
      ? `${recLoad(ex, r.w)}<span class="rec-unit">for ${heavyRounds} of ${r.ws.length} rounds</span>`
      : `${recLoad(ex, r.w)}<span class="rec-x">×</span><span class="rec-big">${reps}</span>`;
  return `<div class="rec rec-${r.kind}">
    <div class="rec-top"><span class="rec-tag">${REC_TAG[r.kind] || 'Target'}</span><span class="rec-target">${target}</span></div>
    <p class="rec-msg">${esc(r.msg)}</p>
  </div>`;
}

function plateChips(w) {
  const p = E.platesPerSide(w);
  if (!p || !p.plates.length) return '';
  return `<div class="aux-line"><span class="aux-label">Each side</span><span class="plates">${p.plates.map((x) => `<span class="plate p${String(x).replace('.', '_')}-${u()}">${E.fmtNum(x)}</span>`).join('')}</span>${p.leftover ? `<span class="aux-note">+${E.fmtNum(p.leftover)} ${u()} off</span>` : ''}</div>`;
}

function warmupLine(ex, it, i) {
  if (!E.wantsWarmup(ex, i) || it.rec.w == null) return '';
  const ws = E.warmups(ex, it.rec.w);
  if (!ws.length) return '';
  return `<div class="aux-line"><span class="aux-label">Warm up</span><span class="chips">${ws.map((x) => `<span class="chip">${E.fmtNum(x.w)} × ${x.r}</span>`).join('')}</span></div>`;
}

function setRow(it, i, j, prev) {
  const s = it.sets[j];
  const ph = placeholders(it, j);
  const ex = EX[it.ex];
  const p = prev[j];
  const prevTxt = p ? E.setTxt(ex, p) : '–';
  return `<div class="set-row${s.done ? ' done' : ''}${s.pr ? ' pr' : ''}" data-item="${i}" data-set="${j}">
    <span class="set-n">${s.pr ? icon('star', 16) : j + 1}</span>
    <span class="set-prev">${prevTxt}</span>
    <input class="num" data-input="setField" data-field="w" data-item="${i}" data-set="${j}" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${s.w ?? ''}" placeholder="${ph.w ?? ''}" aria-label="Set ${j + 1} weight">
    <input class="num" data-input="setField" data-field="r" data-item="${i}" data-set="${j}" inputmode="numeric" enterkeyhint="done" autocomplete="off" value="${s.r ?? ''}" placeholder="${ph.r ?? ''}" aria-label="Set ${j + 1} reps">
    <button class="check" type="button" data-action="checkSet" data-item="${i}" data-set="${j}" aria-pressed="${s.done}" aria-label="${s.done ? 'Undo' : 'Log'} set ${j + 1}">${icon('check', 22)}</button>
  </div>`;
}

export function itemCard(it, i) {
  const s = A();
  const ex = EX[it.ex];
  const open = s.open === i;
  const doneN = it.sets.filter((x) => x.done).length;
  const complete = doneN > 0 && doneN === it.sets.length;
  const t = it.target;
  const prev = E.lastSets(it.ex);
  const summary = it.sets.map((x) => (x.done ? `<span class="chip on${x.pr ? ' gold' : ''}">${E.setTxt(ex, x)}</span>` : '<span class="chip">–</span>')).join('');
  const members = groupMembers(s, it.pair);
  const mates = members.filter((j) => j !== i).map((j) => EX[s.items[j].ex].name);
  const grouped = activeGroup(s, i).length > 0;
  const circuit = members.length >= 3;
  const conf = groupConf(s, it.pair);
  const restTxt = !grouped ? `rest ${fmtRest(t.rest)}`
    : circuit ? `${conf.station} s between moves, ${fmtRest(conf.round)} after each round`
      : `${conf.station} s between paired sets`;
  let pairLine = '';
  if (mates.length && circuit) {
    pairLine = grouped
      ? `<div class="pair-line">${icon('swap', 18)}<span>Circuit: move ${members.indexOf(i) + 1} of ${members.length}. Next up: <strong>${esc(EX[s.items[members[(members.indexOf(i) + 1) % members.length]].ex].name)}</strong></span><button class="link-btn" type="button" data-action="togglePair" data-item="${i}">Do one at a time</button></div>`
      : `<div class="pair-line off"><span>One exercise at a time</span><button class="link-btn" type="button" data-action="togglePair" data-item="${i}">Back to the circuit</button></div>`;
  } else if (mates.length) {
    pairLine = grouped
      ? `<div class="pair-line">${icon('swap', 18)}<span>Alternate set-for-set with <strong>${esc(mates[0])}</strong></span><button class="link-btn" type="button" data-action="togglePair" data-item="${i}">Do straight sets</button></div>`
      : `<div class="pair-line off"><span>Straight sets</span><button class="link-btn" type="button" data-action="togglePair" data-item="${i}">Alternate with ${esc(mates[0])}</button></div>`;
  }
  return `<section class="ex-card${open ? ' open' : ''}${complete ? ' complete' : ''}${grouped ? ' paired' : ''}" id="item-${i}">
    <div class="ex-head">
      <button class="ex-toggle" type="button" data-action="toggleItem" data-item="${i}" aria-expanded="${open}">
        <span class="ex-num">${complete ? icon('check', 18) : i + 1}</span>
        <span class="ex-titles">
          <span class="ex-name">${esc(ex.name)}${it.swapped ? ' <span class="tag">Swapped</span>' : ''}</span>
          <span class="ex-meta">${open
            ? `${t.sets} × ${E.repRange(t)} reps, ${t.rir} in reserve, ${restTxt}`
            : `${doneN}/${it.sets.length} sets`}</span>
        </span>
      </button>
      <button class="icon-btn" type="button" data-action="swap" data-item="${i}" aria-label="Swap ${esc(ex.name)}">${icon('swap', 20)}</button>
      <button class="icon-btn" type="button" data-action="exInfo" data-item="${i}" aria-label="About ${esc(ex.name)}">${icon('info', 20)}</button>
    </div>
    ${open ? `<div class="ex-body">
      ${pairLine}
      ${recBlock(it)}
      ${warmupLine(ex, it, i)}
      ${ex.plates && it.rec.w ? plateChips(it.rec.w) : ''}
      <div class="set-table">
        <div class="set-head"><span>Set</span><span>Last</span><span>${weightHeader(ex)}</span><span>Reps</span><span></span></div>
        ${it.sets.map((_, j) => setRow(it, i, j, prev)).join('')}
      </div>
      <div class="ex-foot">
        <button class="link-btn" type="button" data-action="addSet" data-item="${i}">${icon('plus', 16)} Add set</button>
        <button class="link-btn" type="button" data-action="removeSet" data-item="${i}">${icon('minus', 16)} Remove set</button>
      </div>
    </div>` : `<div class="ex-summary">${summary}</div>`}
  </section>`;
}

export function renderSession() {
  const s = A();
  const day = DAY[s.dayId];
  const { total, done } = totals(s);
  return `<div class="session">
    <header class="sess-head">
      <button class="icon-btn" type="button" data-action="go" data-to="#/" aria-label="Back to Today">${icon('chevL')}</button>
      <div class="sess-title">
        <h1${day.name.length > 12 ? ' class="long"' : ''}>${esc(day.name)}</h1>
        <p><span id="sess-clock">${fmtElapsed(Date.now() - new Date(s.start))}</span><span class="xp-chip">${icon('bolt', 14)}<span id="sess-xp">${E.liveXP()}</span> XP</span></p>
      </div>
      <button class="btn small primary" type="button" data-action="finish">Finish</button>
      <div class="sess-progress" role="progressbar" aria-label="Sets logged" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span id="sess-bar" style="width:${total ? (done / total) * 100 : 0}%"></span></div>
    </header>
    ${s.deload ? `<div class="banner">${icon('moon', 18)}<span>Deload week: half the sets, same weights, stop 3–4 reps short of failure.</span></div>` : ''}
    <div class="items">${s.items.map((it, i) => itemCard(it, i)).join('')}</div>
    <div class="sess-foot">
      <button class="btn ghost wide" type="button" data-action="addExercise">${icon('plus', 18)} Add exercise</button>
      <button class="link-btn muted" type="button" data-action="discard">Discard workout</button>
    </div>
  </div>`;
}

function refreshCard(i) {
  const el = document.getElementById(`item-${i}`);
  if (el && A().items[i]) el.outerHTML = itemCard(A().items[i], i);
}
function refreshItems() {
  const box = document.querySelector('.session .items');
  if (box) box.innerHTML = A().items.map((it, i) => itemCard(it, i)).join('');
}
export function updateHeader() {
  const s = A();
  if (!s) return;
  const { total, done } = totals(s);
  const xp = document.getElementById('sess-xp');
  if (xp) xp.textContent = E.liveXP();
  const bar = document.getElementById('sess-bar');
  if (bar) {
    bar.style.width = `${total ? (done / total) * 100 : 0}%`;
    bar.parentElement.setAttribute('aria-valuenow', done);
    bar.parentElement.setAttribute('aria-valuemax', total);
  }
}

function scrollToItem(i) {
  const el = document.getElementById(`item-${i}`);
  if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function floatXP(btn, amount, gold) {
  const r = btn.getBoundingClientRect();
  const f = document.createElement('span');
  f.className = `xp-float${gold ? ' gold' : ''}`;
  f.textContent = `+${amount}`;
  f.style.left = `${r.left + r.width / 2}px`;
  f.style.top = `${r.top}px`;
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1000);
}

function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

// ---------------------------------------------------------------- set logging
actions.checkSet = (el) => {
  unlockAudio();
  const s = A();
  const i = +el.dataset.item;
  const j = +el.dataset.set;
  const it = s.items[i];
  const set = it.sets[j];
  const ex = EX[it.ex];

  if (set.done) {
    set.done = false;
    set.pr = false;
    save();
    refreshCard(i);
    updateHeader();
    return;
  }
  const row = el.closest('.set-row');
  const wIn = row.querySelector('[data-field="w"]');
  const rIn = row.querySelector('[data-field="r"]');
  let w = num(wIn.value);
  let r = num(rIn.value);
  if (w == null) w = num(wIn.placeholder);
  if (r == null) r = num(rIn.placeholder);
  if (w == null) {
    if (ex.load === 'weight') {
      shake(wIn);
      wIn.focus();
      toast('Enter the weight you used');
      return;
    }
    w = 0;
  }
  if (!r || r < 1) {
    shake(rIn);
    rIn.focus();
    toast('Enter your reps');
    return;
  }
  set.w = w;
  set.r = Math.round(r);
  set.done = true;
  set.t = Date.now();
  set.pr = E.checkPR(i, j);

  const meets = E.setMeetsTarget(ex, it, j, set);
  floatXP(el, 10 + (meets ? 5 : 0) + (set.pr ? 50 : 0), set.pr || meets);
  buzz(set.pr ? [40, 60, 40, 60, 80] : 25);
  if (set.pr) {
    beep('pr');
    confetti(0.45);
    toast(`${icon('star', 18)} New personal record on ${esc(ex.name)}`, { tone: 'gold', ms: 3200 });
  }

  const { total, done } = totals(s);
  const itemDone = it.sets.every((x) => x.done);
  const nx = nextStation(s, i);
  const p = nx.idx;
  const toPartner = p >= 0;
  if (done < total) {
    const conf = groupConf(s, it.pair);
    startRest(toPartner ? (nx.wrapped ? conf.round : conf.station) : it.target.rest);
  }

  if (toPartner) {
    // Pairs and circuits: hop to the next move that still has sets left.
    s.open = p;
    save();
    refreshCard(i);
    refreshCard(p);
    setTimeout(() => scrollToItem(p), 120);
  } else if (itemDone) {
    // Move on to the next unfinished exercise.
    let next = -1;
    for (let k = 1; k <= s.items.length; k++) {
      const idx = (i + k) % s.items.length;
      if (s.items[idx].sets.some((x) => !x.done)) { next = idx; break; }
    }
    s.open = next;
    save();
    refreshCard(i);
    if (next >= 0) {
      refreshCard(next);
      setTimeout(() => scrollToItem(next), 120);
    } else {
      toast('Every set logged. Tap Finish to bank your XP.', { ms: 3600 });
    }
  } else {
    save();
    refreshCard(i);
  }
  updateHeader();
};

actions.setField = (el) => {
  const s = A();
  if (!s) return;
  const i = +el.dataset.item;
  const j = +el.dataset.set;
  const it = s.items[i];
  const set = it.sets[j];
  const v = num(el.value);
  set[el.dataset.field] = el.dataset.field === 'r' && v != null ? Math.round(v) : v;
  if (set.done) {
    if (set.r == null || (set.w == null && EX[it.ex].load === 'weight')) return;
    set.pr = E.checkPR(i, j);
  }
  // Carry a typed weight forward as the hint for later sets.
  if (el.dataset.field === 'w') {
    const card = document.getElementById(`item-${i}`);
    for (let k = j + 1; k < it.sets.length; k++) {
      const inp = card && card.querySelector(`[data-field="w"][data-set="${k}"]`);
      if (inp && !inp.value) inp.placeholder = placeholders(it, k).w ?? '';
    }
  }
  saveSoon();
};

actions.addSet = (el) => {
  const i = +el.dataset.item;
  const it = A().items[i];
  it.sets.push({ w: null, r: null, done: false });
  save();
  refreshCard(i);
  updateHeader();
};

actions.removeSet = (el) => {
  const i = +el.dataset.item;
  const it = A().items[i];
  if (it.sets.length <= 1) { toast('Remove the exercise from its info panel instead'); return; }
  let idx = -1;
  for (let k = it.sets.length - 1; k >= 0; k--) if (!it.sets[k].done) { idx = k; break; }
  if (idx < 0) { toast('All sets are logged; undo one first'); return; }
  it.sets.splice(idx, 1);
  save();
  refreshCard(i);
  updateHeader();
};

actions.togglePair = (el) => {
  const s = A();
  const i = +el.dataset.item;
  const pair = s.items[i].pair;
  const off = !s.items[i].pairOff;
  s.items.forEach((o, j) => {
    if (o.pair === pair) {
      o.pairOff = off;
      refreshCard(j);
    }
  });
  save();
  toast(off ? 'Straight sets: finish one exercise, then the other' : 'Alternating sets back on');
};

actions.toggleItem = (el) => {
  const s = A();
  const i = +el.dataset.item;
  const prev = s.open;
  s.open = prev === i ? -1 : i;
  save();
  if (prev >= 0 && prev !== i) refreshCard(prev);
  refreshCard(i);
  if (s.open === i) setTimeout(() => scrollToItem(i), 60);
};

// ---------------------------------------------------------------- swaps
function optionList(list, i) {
  return `<ul class="opt-list">${list.map((e) => `<li><button class="opt" type="button" data-action="doSwap" data-item="${i}" data-ex="${e.id}">
      <span class="opt-name">${esc(e.name)}</span>
      <span class="opt-meta">${equipLabel(e)}, ${esc(muscleLine(e))}</span>
    </button></li>`).join('')}</ul>`;
}

actions.swap = (el) => {
  const i = +el.dataset.item;
  const s = A();
  const it = s.items[i];
  const ex = EX[it.ex];
  const inSession = s.items.map((x) => x.ex);
  const { same, related } = alternativesFor(it.ex, inSession);
  openSheet(`
    <h2 class="sheet-title">Swap ${esc(ex.name)}</h2>
    <p class="sheet-text">Machine taken or missing? Pick a replacement for today. Your plan stays as it is unless you tick the box.</p>
    ${it.slot != null ? `<label class="check-row"><input type="checkbox" id="swap-keep"><span>Keep this swap in my plan</span></label>` : ''}
    <h3 class="sheet-h3">Same movement</h3>
    ${same.length ? optionList(same, i) : '<p class="muted small">No other exercises in this group.</p>'}
    ${related.length ? `<h3 class="sheet-h3">Also trains ${esc(MUSCLES[ex.primary[0]].toLowerCase())}</h3>${optionList(related, i)}` : ''}
  `);
};

actions.doSwap = (el) => {
  const s = A();
  const i = +el.dataset.item;
  const newId = el.dataset.ex;
  const keep = document.getElementById('swap-keep')?.checked;
  const it = s.items[i];
  const doneSets = it.sets.filter((x) => x.done);
  const remaining = it.sets.length - doneSets.length;
  const fresh = E.makeItem(newId, { ...it.target, sets: Math.max(1, remaining) }, it.slot, s.deload);
  fresh.swapped = true;
  fresh.pair = it.pair || null;
  fresh.pairOff = !!it.pairOff;
  if (doneSets.length) {
    // Keep what was already logged under the original exercise.
    it.sets = doneSets;
    it.pair = null;
    s.items.splice(i + 1, 0, fresh);
    s.open = i + 1;
  } else {
    s.items[i] = fresh;
    s.open = i;
  }
  if (keep && it.slot != null) E.setOverride(s.dayId, it.slot, { ex: newId });
  save();
  closeSheet();
  refreshItems();
  updateHeader();
  setTimeout(() => scrollToItem(s.open), 80);
  toast(`Swapped in ${esc(EX[newId].name)}${keep ? ' and saved to your plan' : ' for today'}`);
};

// ---------------------------------------------------------------- info & add
export function exerciseInfoHTML(ex, { why = '', target = null } = {}) {
  const hist = E.exerciseSeries(ex.id).slice(-3).reverse();
  return `
    <h2 class="sheet-title">${esc(ex.name)}</h2>
    <div class="chips wrap">
      <span class="chip solid">${equipLabel(ex)}</span>
      ${ex.primary.map((m) => `<span class="chip solid">${MUSCLES[m]}</span>`).join('')}
      ${ex.secondary.map((m) => `<span class="chip">${MUSCLES[m]}</span>`).join('')}
    </div>
    ${target ? `<p class="sheet-text">${target.sets} sets of ${E.repRange(target)} reps, ${target.rir} reps in reserve, rest ${fmtRest(target.rest)}.</p>` : ''}
    <h3 class="sheet-h3">How to do it</h3>
    <ul class="cue-list">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    ${why ? `<h3 class="sheet-h3">Why it's in your plan</h3><p class="sheet-text">${esc(why)}</p>` : ''}
    ${hist.length ? `<h3 class="sheet-h3">Recent</h3><ul class="mini-hist">${hist.map((h) => `<li><span>${fmtDate(h.date)}</span><span>${h.sets.map((x) => E.setTxt(ex, x)).join(', ')}</span></li>`).join('')}</ul>` : ''}
  `;
}

actions.exInfo = (el) => {
  const i = +el.dataset.item;
  const s = A();
  const it = s.items[i];
  const ex = EX[it.ex];
  const slot = it.slot != null ? E.getDay(s.dayId).slots[it.slot] : null;
  openSheet(`${exerciseInfoHTML(ex, { why: slot && slot.ex === it.ex ? slot.why : '', target: it.target })}
    <div class="btn-row"><button class="btn ghost danger-text" type="button" data-action="removeItem" data-item="${i}">${icon('trash', 18)} Remove from today</button></div>`);
};

actions.removeItem = async (el) => {
  const i = +el.dataset.item;
  closeSheet();
  const s = A();
  const it = s.items[i];
  const hasDone = it.sets.some((x) => x.done);
  const ok = await confirmSheet({
    title: `Remove ${EX[it.ex].name}?`,
    body: hasDone ? 'Its logged sets will be removed from this workout too.' : 'Only today\'s workout changes; your plan stays the same.',
    ok: 'Remove', danger: true,
  });
  if (!ok) return;
  s.items.splice(i, 1);
  if (s.open >= s.items.length) s.open = s.items.length - 1;
  save();
  refreshItems();
  updateHeader();
};

function addList(q = '') {
  const s = A();
  const have = new Set(s.items.map((x) => x.ex));
  const query = q.trim().toLowerCase();
  const list = EXERCISES.filter((e) => !have.has(e.id) && (!query
    || e.name.toLowerCase().includes(query)
    || e.primary.some((m) => MUSCLES[m].toLowerCase().includes(query))
    || GROUPS[e.group].toLowerCase().includes(query)));
  if (!list.length) return '<p class="muted small">No matches. Try a muscle, like "chest".</p>';
  return `<ul class="opt-list">${list.slice(0, 60).map((e) => `<li><button class="opt" type="button" data-action="addPick" data-ex="${e.id}">
    <span class="opt-name">${esc(e.name)}</span><span class="opt-meta">${equipLabel(e)}, ${esc(muscleLine(e))}</span></button></li>`).join('')}</ul>`;
}

actions.addExercise = () => {
  openSheet(`
    <h2 class="sheet-title">Add an exercise</h2>
    <input class="field" type="search" placeholder="Search by name or muscle" data-input="addSearch" aria-label="Search exercises">
    <div id="add-results">${addList()}</div>
  `);
};
actions.addSearch = (el) => {
  const box = document.getElementById('add-results');
  if (box) box.innerHTML = addList(el.value);
};
actions.addPick = (el) => {
  const s = A();
  const it = E.makeItem(el.dataset.ex, { sets: 3, min: 8, max: 12, rir: '1–2', rest: 90 }, null, s.deload);
  s.items.push(it);
  s.open = s.items.length - 1;
  save();
  closeSheet();
  refreshItems();
  updateHeader();
  setTimeout(() => scrollToItem(s.open), 80);
};

// ---------------------------------------------------------------- finish / discard
actions.finish = async () => {
  const s = A();
  const { total, done } = totals(s);
  if (!done) {
    const ok = await confirmSheet({
      title: 'Nothing logged yet',
      body: 'Log at least one set to finish. Discard this workout instead?',
      ok: 'Discard workout', cancel: 'Keep training', danger: true,
    });
    if (ok) discard();
    return;
  }
  if (done < total) {
    const ok = await confirmSheet({
      title: 'Finish workout?',
      body: `${total - done} planned ${total - done === 1 ? 'set isn\'t' : 'sets aren\'t'} logged. They won't count, and you'll miss the every-set bonus.`,
      ok: 'Finish workout', cancel: 'Keep training',
    });
    if (!ok) return;
  }
  stopRest();
  lastFinish = E.finishSession();
  go(`#/done/${lastFinish.session.id}`);
};

function discard() {
  state.active = null;
  save();
  stopRest();
  go('#/');
}
actions.discard = async () => {
  const ok = await confirmSheet({
    title: 'Discard this workout?',
    body: 'Logged sets from this session will be deleted. This can\'t be undone.',
    ok: 'Discard', danger: true,
  });
  if (ok) discard();
};

// ---------------------------------------------------------------- rest timer
let alertedFor = null;

function startRest(sec) {
  const s = A();
  s.restEnd = Date.now() + sec * 1000;
  s.restTotal = sec * 1000;
  alertedFor = null;
  renderDock();
}
function stopRest() {
  const s = A();
  if (s) { s.restEnd = null; s.restTotal = 0; }
  renderDock();
}

export function renderDock() {
  const dock = document.getElementById('rest-dock');
  const s = A();
  if (!s || !s.restEnd) {
    dock.innerHTML = '';
    dock.classList.remove('show');
    return;
  }
  dock.classList.add('show');
  dock.innerHTML = `<div class="rest">
    <div class="rest-bar"><span id="rest-fill"></span></div>
    <div class="rest-main">
      <span class="rest-label" id="rest-label">Rest</span>
      <span class="rest-time" id="rest-time">${fmtClock(s.restEnd - Date.now())}</span>
    </div>
    <div class="rest-btns">
      <button class="rest-btn" type="button" data-action="restAdj" data-d="-15" aria-label="15 seconds less">−15</button>
      <button class="rest-btn" type="button" data-action="restAdj" data-d="15" aria-label="15 seconds more">+15</button>
      <button class="rest-btn skip" type="button" data-action="restSkip">Skip</button>
    </div>
  </div>`;
  tickDock();
}

function tickDock() {
  const s = A();
  if (!s || !s.restEnd) return;
  const left = s.restEnd - Date.now();
  const t = document.getElementById('rest-time');
  const f = document.getElementById('rest-fill');
  const l = document.getElementById('rest-label');
  const dock = document.getElementById('rest-dock');
  if (left > 0) {
    if (t) t.textContent = fmtClock(left);
    if (f) f.style.width = `${Math.min(100, (1 - left / (s.restTotal || 1)) * 100)}%`;
    dock.classList.remove('over');
  } else {
    if (t) t.textContent = 'Go';
    if (l) l.textContent = 'Next set';
    if (f) f.style.width = '100%';
    dock.classList.add('over');
    if (alertedFor !== s.restEnd) {
      alertedFor = s.restEnd;
      beep('rest');
      buzz([200, 100, 200]);
    }
    if (left < -30000) stopRest();
  }
}

actions.restAdj = (el) => {
  const s = A();
  if (!s || !s.restEnd) return;
  const d = +el.dataset.d * 1000;
  const base = Math.max(Date.now(), s.restEnd);
  s.restEnd = Math.max(Date.now() + 1000, base + d);
  s.restTotal = Math.max(s.restTotal + d, 1000);
  alertedFor = null;
  saveSoon();
  tickDock();
};
actions.restSkip = () => {
  stopRest();
  save();
};

export function sessionTick() {
  const s = A();
  if (!s) return;
  const c = document.getElementById('sess-clock');
  if (c) c.textContent = fmtElapsed(Date.now() - new Date(s.start));
  tickDock();
}

// ---------------------------------------------------------------- summary
export function summaryView(id) {
  const session = state.sessions.find((x) => x.id === id);
  if (!session) return '<div class="page"><p class="muted">That workout is no longer saved.</p><button class="btn primary" type="button" data-action="go" data-to="#/">Back to Today</button></div>';
  const day = DAY[session.dayId];
  const fin = lastFinish && lastFinish.session.id === id ? lastFinish : null;
  const lv = E.levelInfo();
  const leveled = fin && fin.levelAfter > fin.levelBefore;
  const achXP = fin ? fin.unlocked.reduce((a, x) => a + x.xp, 0) : 0;
  return `<div class="summary c-${day.color}">
    <section class="sum-hero">
      <p class="sum-day">${esc(day.name)}, ${fmtDate(session.start, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
      <h1 class="sum-title">Workout<br>complete</h1>
      <p class="sum-xp">+${session.xp + achXP}<span>XP</span></p>
    </section>
    <div class="stat-grid">
      <div class="stat"><b>${fmtDuration(new Date(session.end) - new Date(session.start))}</b><span>Duration</span></div>
      <div class="stat"><b>${session.sets}</b><span>Sets</span></div>
      <div class="stat"><b>${fmtBig(session.volume)}</b><span>${u()} moved</span></div>
      <div class="stat"><b>${session.prs.length}</b><span>${session.prs.length === 1 ? 'PR' : 'PRs'}</span></div>
    </div>
    ${(() => {
      const nx = E.getDay(E.nextUp());
      return `<div class="banner next c-${nx.color}"><span class="plate-dot">${esc(nx.name.slice(-1))}</span><div><strong>Up next: ${esc(nx.name)}</strong><span>${esc(nx.muscles)}</span></div></div>`;
    })()}
    ${leveled ? `<div class="levelup"><span class="levelup-n">${fin.levelAfter}</span><div><strong>Level up</strong><span>You're now level ${fin.levelAfter}: ${esc(E.titleFor(fin.levelAfter))}.</span></div></div>` : ''}
    <section class="card">
      ${levelBar(lv)}
    </section>
    ${session.prs.length ? `<section class="card"><h2 class="card-title">${icon('star', 18)} Personal records</h2><ul class="pr-list">${session.prs.map((p) => `<li><span>${esc(EX[p.ex].name)}</span><b>${esc(E.fmtLoad(EX[p.ex], p.w))} × ${p.r}</b></li>`).join('')}</ul></section>` : ''}
    ${fin && fin.unlocked.length ? `<section class="card"><h2 class="card-title">Achievements unlocked</h2><ul class="ach-new">${fin.unlocked.map((a) => `<li><span class="medal">${icon('profile', 20)}</span><div><strong>${esc(a.name)}</strong><span>${esc(a.desc())}</span></div>${a.xp ? `<b>+${a.xp}</b>` : ''}</li>`).join('')}</ul></section>` : ''}
    <section class="card">
      <h2 class="card-title">XP earned</h2>
      <ul class="xp-list">${(session.xpParts || []).map(([k, v]) => `<li><span>${esc(k)}</span><b>+${v}</b></li>`).join('')}${achXP ? `<li><span>Achievements</span><b>+${achXP}</b></li>` : ''}</ul>
    </section>
    <section class="card">
      <label class="card-title" for="sum-notes">Notes</label>
      <textarea id="sum-notes" class="field" rows="3" placeholder="How did it feel? Anything to remember next time?" data-input="sessionNotes" data-id="${session.id}">${esc(session.notes || '')}</textarea>
    </section>
    <button class="btn primary wide big" type="button" data-action="go" data-to="#/">Done</button>
  </div>`;
}

actions.sessionNotes = (el) => {
  const s = state.sessions.find((x) => x.id === el.dataset.id);
  if (s) { s.notes = el.value; saveSoon(); }
};

// Level progress drawn as a loaded barbell.
export function levelBar(lv = E.levelInfo()) {
  const per = 5;
  const loaded = Math.floor(lv.pct * per + 1e-9);
  const plates = (side) => Array.from({ length: per }, (_, k) => `<span class="bb-plate k${k}${k < loaded ? ' on' : ''}"></span>`).join('');
  return `<div class="lvl">
    <div class="lvl-top">
      <span class="lvl-n">Level ${lv.level}</span>
      <span class="lvl-title">${esc(lv.title)}</span>
    </div>
    <div class="barbell" role="img" aria-label="${Math.round(lv.pct * 100)}% of the way to level ${lv.level + 1}">
      <span class="bb-side left">${plates()}</span>
      <span class="bb-bar"><span class="bb-fill" style="width:${(lv.pct * 100).toFixed(1)}%"></span></span>
      <span class="bb-side right">${plates()}</span>
    </div>
    <p class="lvl-sub">${lv.into.toLocaleString()} / ${lv.span.toLocaleString()} XP to level ${lv.level + 1}</p>
  </div>`;
}
