// Forge: app shell, router and the tab views.
import {
  state, save, saveSoon, dayKey, parseDayKey, convertUnits, resetAll, exportJSON, importJSON, requestPersistence,
} from './store.js';
import { EX, MUSCLES, TRACKED_MUSCLES, EQUIP, alternativesFor, equipLabel } from './exercises.js';
import { DAY, SCIENCE, REFS, BLOCK_WEEKS, PROGRAMS, PROGRAM_LIST, PAIR_REST } from './program.js';
import * as E from './engine.js';
import {
  esc, icon, toast, openSheet, closeSheet, updateSheet, confirmSheet, confetti, beep, lineChart, barChart,
  fmtBig, fmtDuration, fmtDate, fmtTime, unlockAudio, sheetIsOpen,
} from './ui.js';
import { actions, setRender, go } from './router.js';
import {
  renderSession, sessionTick, summaryView, levelBar, renderDock, exerciseInfoHTML, fmtRest, muscleLine, lastFinish,
} from './session.js';

const VERSION = '1.2.0';
const u = () => state.settings.unit;
const WEEKDAYS = Array.from({ length: 7 }, (_, d) => new Date(2024, 0, 7 + d)); // Sun..Sat
const weekdayName = (dow, style = 'long') => WEEKDAYS[dow].toLocaleDateString(undefined, { weekday: style });

// ---------------------------------------------------------------- install
let deferredPrompt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (!location.hash.startsWith('#/session')) render();
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  toast('Forge is installed. Open it from your home screen.');
});

function installBanner() {
  if (isStandalone() || state.settings.hideInstall) return '';
  const body = deferredPrompt
    ? '<span>Opens full-screen and works offline at the gym.</span>'
    : isIOS ? '<span>In Safari, tap Share, then Add to Home Screen.</span>' : '';
  if (!body) return '';
  return `<div class="install">
    <span class="install-ic">${icon('install', 22)}</span>
    <div class="install-txt"><strong>Install Forge</strong>${body}</div>
    ${deferredPrompt ? '<button class="btn small primary" type="button" data-action="install">Install</button>' : ''}
    <button class="icon-btn" type="button" data-action="hideInstall" aria-label="Dismiss">${icon('x', 18)}</button>
  </div>`;
}

actions.install = async () => {
  if (!deferredPrompt) {
    toast(isIOS ? 'In Safari, tap Share, then Add to Home Screen.' : 'Use your browser menu and choose Install app.');
    return;
  }
  deferredPrompt.prompt();
  await deferredPrompt.userChoice.catch(() => {});
  deferredPrompt = null;
  render();
};
actions.hideInstall = () => {
  state.settings.hideInstall = true;
  save();
  render();
};

// ---------------------------------------------------------------- shared bits
function muscleBars(vals, max = 24) {
  return `<div class="mbars">${TRACKED_MUSCLES.map((m) => {
    const v = vals[m] || 0;
    const zone = v >= 20.01 ? 'over' : v >= 10 ? 'in' : 'under';
    return `<div class="mbar ${zone}">
      <span class="mbar-name">${MUSCLES[m]}</span>
      <span class="mbar-track"><span class="mbar-zone" style="left:${(10 / max) * 100}%;width:${(10 / max) * 100}%"></span><span class="mbar-fill" style="width:${Math.min(100, (v / max) * 100)}%"></span></span>
      <span class="mbar-val">${E.fmtNum(Math.round(v * 2) / 2)}</span>
    </div>`;
  }).join('')}</div>`;
}

const plateLetter = (d) => d.name.slice(-1);

// ---------------------------------------------------------------- today
function heroBlock(now) {
  const a = state.active;
  if (a) {
    const d = DAY[a.dayId];
    let total = 0;
    let done = 0;
    a.items.forEach((it) => it.sets.forEach((x) => { total++; if (x.done) done++; }));
    return `<section class="hero c-${d.color}">
      <div class="hero-plate" aria-hidden="true"></div>
      <p class="hero-kicker">In progress since ${fmtTime(a.start)}</p>
      <h2 class="hero-title">${esc(d.name)}</h2>
      <p class="hero-sub">${done} of ${total} sets logged</p>
      <a class="btn hero-btn" href="#/session">${icon('play', 18)} Resume workout</a>
    </section>`;
  }
  const plan = E.weekPlan(now);
  const t = plan.find((x) => x.today);
  const next = E.getDay(E.nextUp());
  if (t.type === 'done') {
    const last = t.sessions[t.sessions.length - 1];
    const d = DAY[last.dayId];
    return `<section class="hero c-${d.color}">
      <div class="hero-plate" aria-hidden="true"></div>
      <p class="hero-kicker">Done today, +${last.xp} XP</p>
      <h2 class="hero-title${titleCls(d)}">${esc(d.name)}</h2>
      <p class="hero-sub">Nice work. ${t.rest ? 'Next' : 'Up next'}: ${esc(next.name)}.</p>
      <button class="btn hero-btn quiet" type="button" data-action="dayPreview" data-day="${next.id}">Start ${esc(next.name)} now</button>
    </section>`;
  }
  if (t.type === 'rest') {
    return `<section class="hero c-rest">
      <div class="hero-plate" aria-hidden="true"></div>
      <p class="hero-kicker">Rest day</p>
      <h2 class="hero-title">Recover</h2>
      <p class="hero-sub">Muscle is built between sessions. Eat enough protein, sleep well, and come back for ${esc(next.name)}.</p>
      <button class="btn hero-btn quiet" type="button" data-action="dayPreview" data-day="${next.id}">Train ${esc(next.name)} anyway</button>
    </section>`;
  }
  const d = E.getDay(t.dayId);
  const deload = E.isDeloadWeek(now);
  return `<section class="hero c-${d.color}">
    <div class="hero-plate" aria-hidden="true"></div>
    <p class="hero-kicker">Today, ${d.focus.toLowerCase()} focus</p>
    <h2 class="hero-title${titleCls(d)}">${esc(d.name)}</h2>
    <p class="hero-sub">${esc(d.muscles)}</p>
    <ol class="hero-list">${d.slots.map((sl) => `<li><span>${esc(EX[sl.ex].name)}</span><span>${setsFor(sl, deload)} × ${E.repRange(sl)}</span></li>`).join('')}</ol>
    <button class="btn hero-btn" type="button" data-action="startDay" data-day="${d.id}">${icon('play', 18)} Start workout</button>
  </section>`;
}

const setsFor = (sl, deload) => (deload ? Math.max(1, Math.ceil(sl.sets / 2)) : sl.sets);
const titleCls = (d) => (d.name.length > 8 ? ' long' : '');

function weekCell(e) {
  const d = e.dayId ? DAY[e.dayId] : null;
  const type = e.type === 'rest' ? 'off' : e.type;
  const cls = ['wd', type, e.today && 'today'].filter(Boolean).join(' ');
  const label = d ? d.short : e.type === 'missed' ? 'Missed' : 'Rest';
  return `<div class="${cls}">
    <span class="wd-dow">${fmtDate(e.date, { weekday: 'narrow' })}</span>
    <span class="wd-plate c-${d ? d.color : 'rest'}">${e.type === 'done' ? icon('check', 16) : e.date.getDate()}</span>
    <span class="wd-name">${esc(label)}</span>
  </div>`;
}

function todayView() {
  const now = new Date();
  const s = state.settings;
  const deload = E.isDeloadWeek(now);
  const nextId = E.nextUp();
  const weekSessions = E.sessionsInWeek(now);
  const lv = E.levelInfo();
  const st = E.stats();
  const h = now.getHours();
  const hello = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return `<div class="page today">
    <header class="top">
      <div>
        <p class="hello">${hello}${s.name ? `, ${esc(s.name)}` : ''}</p>
        <h1 class="date">${fmtDate(now, { weekday: 'long', month: 'short', day: 'numeric' })}</h1>
      </div>
      <a class="lvl-badge" href="#/profile" aria-label="Level ${lv.level}, open profile"><span>Lv</span><b>${lv.level}</b></a>
    </header>
    ${installBanner()}
    ${heroBlock(now)}
    ${deload ? `<div class="banner">${icon('moon', 20)}<div><strong>Deload week</strong><span>Half the sets, same weights, easy effort. You'll come back fresher.</span></div><button class="link-btn" type="button" data-action="deloadSkip">Skip</button></div>` : ''}
    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="sec-aside">${weekSessions.length} of ${s.weeklyGoal} workouts</span></div>
      <div class="week-strip">${E.weekPlan(now).map(weekCell).join('')}</div>
    </section>
    <section class="stat-grid three">
      <div class="stat streak"><b>${icon('flame', 20)}${st.streak}</b><span>${st.streak === 1 ? 'week streak' : 'week streak'}</span></div>
      <div class="stat"><b>${st.workouts}</b><span>${st.workouts === 1 ? 'workout' : 'workouts'}</span></div>
      <div class="stat"><b>${st.prs}</b><span>${st.prs === 1 ? 'PR' : 'PRs'}</span></div>
    </section>
    <a class="card tap" href="#/profile">${levelBar(lv)}</a>
    <section class="sec">
      <div class="sec-head"><h2>${esc(E.program().name)}</h2><span class="sec-aside">Block week ${E.blockWeek(now)} of ${BLOCK_WEEKS}</span></div>
      <ul class="day-list">${E.programDays().map((d) => {
        const done = weekSessions.some((x) => x.dayId === d.id);
        const up = d.id === nextId && !state.active;
        return `<li><button class="day-row${up ? ' up' : ''}" type="button" data-action="dayPreview" data-day="${d.id}">
          <span class="plate-dot c-${d.color}">${done ? icon('check', 14) : plateLetter(d)}</span>
          <span class="day-row-main"><span class="day-row-name">${esc(d.name)}</span><span class="day-row-sub">${esc(d.muscles)}</span></span>
          ${up ? '<span class="tag up">Up next</span>' : done ? '<span class="tag">Done</span>' : ''}${icon('chevR', 18)}
        </button></li>`;
      }).join('')}</ul>
      <p class="fine">Workouts run in order. Do a different one and your week shifts to follow it, so nothing gets skipped.</p>
    </section>
  </div>`;
}

actions.dayPreview = (el) => {
  const d = E.getDay(el.dataset.day);
  const deload = E.isDeloadWeek();
  openSheet(`
    <div class="sheet-day c-${d.color}"><span class="plate-dot c-${d.color}">${plateLetter(d)}</span><div><h2 class="sheet-title">${esc(d.name)}</h2><p class="sheet-text">${esc(d.blurb)}</p></div></div>
    ${!state.active && E.rotation().includes(d.id) && d.id !== E.nextUp()
      ? `<p class="sheet-note">${icon('swap', 18)}<span>Up next was ${esc(DAY[E.nextUp()].name)}. Doing ${esc(d.name)} instead moves your week along: ${esc(DAY[E.nextAfter(d.id)].name)} comes after it.</span></p>`
      : ''}
    <ol class="preview-list">${d.slots.map((sl) => {
      const ex = EX[sl.ex];
      const target = { sets: deload ? Math.max(1, Math.ceil(sl.sets / 2)) : sl.sets, min: sl.min, max: sl.max, rir: sl.rir, rest: sl.rest };
      const rec = E.recommend(sl.ex, target, { deload });
      return `<li><span class="pv-name">${esc(ex.name)}</span><span class="pv-meta">${target.sets} × ${E.repRange(sl)}${rec.w != null ? `, ${esc(E.fmtLoad(ex, rec.w))}` : ''}</span></li>`;
    }).join('')}</ol>
    <button class="btn primary wide big" type="button" data-action="startDay" data-day="${d.id}">${icon('play', 18)} Start ${esc(d.name)}</button>
  `);
};

actions.startDay = async (el) => {
  unlockAudio();
  const id = el.dataset.day;
  if (state.active) {
    if (state.active.dayId === id) {
      closeSheet();
      go('#/session');
      return;
    }
    const ok = await confirmSheet({
      title: `${DAY[state.active.dayId].name} is in progress`,
      body: `Discard it and start ${esc(DAY[id].name)} instead? Logged sets from the unfinished workout will be lost.`,
      ok: 'Discard and start', danger: true,
    });
    if (!ok) return;
  }
  closeSheet();
  E.startSession(id);
  go('#/session');
};

actions.deloadSkip = () => {
  const wk = E.weekKey(new Date());
  state.deload.skip = wk;
  if (state.deload.force === wk) state.deload.force = null;
  save();
  toast('Deload skipped. Full sessions this week.');
  render();
};
actions.deloadNow = () => {
  state.deload.force = E.weekKey(new Date());
  save();
  toast('Deload on for this week.');
  render();
};

// ---------------------------------------------------------------- plan
function schedRow(e) {
  const d = e.dayId ? DAY[e.dayId] : null;
  const when = `${fmtDate(e.date, { weekday: 'long' })}${e.today ? ' <span class="tag up">Today</span>' : ''}`;
  let what;
  if (e.type === 'done') what = `<span class="sched-day done">${icon('check', 16)}${esc(d.name)}</span>`;
  else if (d) what = `<span class="sched-day"><span class="plate-dot sm c-${d.color}">${plateLetter(d)}</span>${esc(d.name)}</span>`;
  else what = `<span class="sched-day muted">${e.type === 'missed' ? 'Missed' : 'Rest'}</span>`;
  return `<div class="sched-row s-${e.type}${e.today ? ' today' : ''}"><span class="sched-dow">${when}</span>${what}</div>`;
}

function planView() {
  const s = state.settings;
  const pid = E.programId();
  const p = E.program();
  return `<div class="page plan">
    <header class="page-head">
      <h1>Your plan</h1>
      <p class="lede">${esc(p.blurb)} Each muscle gets roughly 10–20 hard sets a week, with heavier A days and higher-rep B days.</p>
      <a class="btn ghost" href="#/plan/science">${icon('book', 18)} Why this plan works</a>
    </header>
    <section class="sec">
      <div class="sec-head"><h2>Your split</h2></div>
      <div class="split-pick" role="radiogroup" aria-label="Training split">${PROGRAM_LIST.map((x) => {
        const on = x.id === pid;
        return `<button class="split-opt${on ? ' on' : ''}" type="button" role="radio" aria-checked="${on}" data-action="pickProgram" data-p="${x.id}">
          <span class="split-top"><span class="split-name">${esc(x.name)}</span><span class="split-check">${on ? icon('check', 16) : ''}</span></span>
          <span class="split-order" aria-label="Order: ${esc(x.days.map((id) => DAY[id].name).join(', '))}">${x.days.map((id) => `<span class="split-step c-${DAY[id].color}">${esc(DAY[id].short)}</span>`).join('')}</span>
        </button>`;
      }).join('')}</div>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="sec-aside">Next: ${esc(DAY[E.nextUp()].name)}</span></div>
      <div class="sched">${E.weekPlan().map(schedRow).join('')}</div>
      <p class="fine">Your six workouts run in order and repeat. Do a different one and the order carries on from there, so nothing gets skipped.</p>
      <label class="inline-field"><span>Rest day</span><select class="field" data-change="setRestDay">${WEEKDAYS.map((_, dow) => `<option value="${dow}"${dow === s.restDay ? ' selected' : ''}>${weekdayName(dow)}</option>`).join('')}</select></label>
    </section>
    ${E.programDays().map((d) => {
      const members = (letter) => d.slots.map((_, j) => j).filter((j) => letter && d.slots[j].pair === letter);
      return `<section class="plan-day c-${d.color}">
        <header class="plan-day-head">
          <span class="plate-dot c-${d.color}">${plateLetter(d)}</span>
          <div><h2>${esc(d.name)}</h2><p>${esc(d.muscles)}, ${d.focus.toLowerCase()} focus</p></div>
        </header>
        <ol class="slot-list">${d.slots.map((sl, i) => {
          const g = members(sl.pair);
          const circuit = g.length >= 3;
          const mate = g.length === 2 ? d.slots[g.find((j) => j !== i)] : null;
          const conf = (d.circuits && d.circuits[sl.pair]) || { station: PAIR_REST, round: PAIR_REST };
          const head = circuit && g[0] === i
            ? `<li class="circuit-head">Circuit ${sl.pair.toUpperCase()}: ${sl.sets} rounds, ${conf.station} s between moves, ${fmtRest(conf.round)} between rounds</li>`
            : '';
          const meta = circuit
            ? `${E.repRange(sl)} reps, ${sl.rir} RIR`
            : `${sl.sets} × ${E.repRange(sl)}, ${sl.rir} RIR, ${mate ? `alternate with ${esc(EX[mate.ex].name)}` : `rest ${fmtRest(sl.rest)}`}`;
          return `${head}<li${mate || circuit ? ' class="paired"' : ''}><button class="slot" type="button" data-action="slotInfo" data-day="${d.id}" data-idx="${i}">
          <span class="slot-name">${esc(EX[sl.ex].name)}${sl.custom ? ' <span class="tag">Custom</span>' : ''}</span>
          <span class="slot-meta">${meta}</span>
        </button></li>`;
        }).join('')}</ol>
      </section>`;
    }).join('')}
    <section class="card">
      <div class="sec-head"><h2>Planned sets per muscle</h2><span class="sec-aside">per week</span></div>
      ${muscleBars(E.plannedMuscleSets())}
      <p class="fine">Main muscle counts as 1 set, helpers as ½. The shaded band is the 10–20 sets a week that research supports for growth. ${pid === 'kettlebell'
        ? 'Hips, core and shoulders run high because almost every kettlebell move uses them; swings and get-ups count as half sets.'
        : 'Abs sit lower on purpose because squats, deadlifts and presses train them too.'}</p>
    </section>
    ${E.hasOverrides() ? `<button class="btn ghost wide" type="button" data-action="resetPlan">Restore the original plan</button>` : ''}
  </div>`;
}

function slotSheetHTML(dayId, idx) {
  const d = E.getDay(dayId);
  const sl = d.slots[idx];
  const ex = EX[sl.ex];
  const { same, related } = alternativesFor(sl.ex, d.slots.map((x) => x.ex));
  const opt = (e) => `<li><button class="opt" type="button" data-action="slotReplace" data-day="${dayId}" data-idx="${idx}" data-ex="${e.id}">
    <span class="opt-name">${esc(e.name)}</span><span class="opt-meta">${equipLabel(e)}, ${esc(muscleLine(e))}</span></button></li>`;
  return `${exerciseInfoHTML(ex, { why: sl.ex === sl.base.ex ? sl.why : '', target: sl })}
    <h3 class="sheet-h3">Sets per workout</h3>
    <div class="stepper">
      <button type="button" data-action="slotSets" data-day="${dayId}" data-idx="${idx}" data-d="-1" aria-label="Fewer sets">${icon('minus', 18)}</button>
      <b>${sl.sets}</b>
      <button type="button" data-action="slotSets" data-day="${dayId}" data-idx="${idx}" data-d="1" aria-label="More sets">${icon('plus', 18)}</button>
    </div>
    <h3 class="sheet-h3">Replace in your plan</h3>
    <ul class="opt-list">${same.map(opt).join('')}</ul>
    ${related.length ? `<details class="more"><summary>More ${esc(MUSCLES[ex.primary[0]].toLowerCase())} exercises</summary><ul class="opt-list">${related.map(opt).join('')}</ul></details>` : ''}
    ${sl.custom ? `<button class="btn ghost wide" type="button" data-action="slotRestore" data-day="${dayId}" data-idx="${idx}">Restore ${esc(EX[sl.base.ex].name)}, ${sl.base.sets} sets</button>` : ''}`;
}

actions.slotInfo = (el) => openSheet(slotSheetHTML(el.dataset.day, +el.dataset.idx));
actions.slotSets = (el) => {
  const { day, idx } = el.dataset;
  const sl = E.getDay(day).slots[+idx];
  const n = Math.min(8, Math.max(1, sl.sets + +el.dataset.d));
  E.setOverride(day, +idx, { sets: n });
  updateSheet(slotSheetHTML(day, +idx));
  render();
};
actions.slotReplace = (el) => {
  const { day, idx, ex } = el.dataset;
  E.setOverride(day, +idx, { ex });
  closeSheet();
  render();
  toast(`${esc(EX[ex].name)} is now in ${esc(DAY[day].name)}`);
};
actions.slotRestore = (el) => {
  const { day, idx } = el.dataset;
  const base = DAY[day].slots[+idx];
  E.setOverride(day, +idx, { ex: base.ex, sets: base.sets });
  closeSheet();
  render();
};
actions.resetPlan = async () => {
  const ok = await confirmSheet({ title: 'Restore the original plan?', body: 'Your exercise swaps and set changes will be removed. Logged workouts stay.', ok: 'Restore' });
  if (!ok) return;
  E.clearOverrides();
  render();
};

actions.pickProgram = async (el) => {
  const pid = el.dataset.p;
  if (pid === E.programId()) return;
  const p = PROGRAMS[pid];
  const startIdx = E.bestStartIndex(pid);
  const first = DAY[p.days[startIdx]];
  const why = startIdx > 0 ? ', the day that overlaps least with your last workout' : '';
  const ok = await confirmSheet({
    title: `Switch to ${p.name}?`,
    body: `Your history, PRs and weight recommendations carry over because they're tracked per exercise. Your new order starts with ${esc(first.name)}${why}. You can still start any day you like.`,
    ok: `Switch to ${p.name}`,
  });
  if (!ok) return;
  E.setProgram(pid);
  render();
  toast(`Switched to ${esc(p.name)}. Up next: ${esc(first.name)}`);
};

// ---------------------------------------------------------------- science
function refLabel(key) {
  const t = REFS[key];
  const author = t.split(' ')[0].replace(/,$/, '');
  const year = (t.match(/\.\s(\d{4});/) || [])[1] || '';
  return `${author} ${year}`.trim();
}

function scienceView() {
  const pid = E.programId();
  const sections = SCIENCE.filter((s) => !s.programs || s.programs.includes(pid));
  const keys = [];
  sections.forEach((s) => s.refs.forEach((r) => { if (!keys.includes(r)) keys.push(r); }));
  return `<div class="page science">
    <header class="page-head">
      <a class="back-link" href="#/plan">${icon('chevL', 18)} Plan</a>
      <h1>Why this plan works</h1>
      <p class="lede">What the research says, and how it shaped your program.</p>
    </header>
    ${sections.map((s) => `<section class="sci">
      <h2>${esc(s.title)}</h2>
      ${s.body}
      ${s.refs.length ? `<p class="sci-refs">Sources: ${s.refs.map(refLabel).join('; ')}</p>` : ''}
    </section>`).join('')}
    <section class="sci">
      <h2>References</h2>
      <ol class="ref-list">${keys.map((k) => `<li>${esc(REFS[k])}</li>`).join('')}</ol>
    </section>
  </div>`;
}

// ---------------------------------------------------------------- progress
let progressEx = null;

function exerciseProgress(id) {
  const ex = EX[id];
  const series = E.exerciseSeries(id);
  if (!series.length) return '';
  const best = series.reduce((a, b) => (b.score > a.score ? b : a));
  const pts = series.slice(-20).map((p) => ({ x: fmtDate(p.date, { month: 'short', day: 'numeric' }), y: p.score, hi: p === best }));
  return `<div class="ex-prog">
    <div class="kv-row">
      <div><span class="kv-label">Best set</span><b>${esc(E.setTxt(ex, best.top))}</b></div>
      <div><span class="kv-label">Est. 1RM</span><b>${Math.round(best.score)}<small> ${u()}</small></b></div>
      <div><span class="kv-label">Sessions</span><b>${series.length}</b></div>
    </div>
    ${series.length > 1 ? lineChart(pts, { color: 'var(--chalk)' }) : '<p class="fine">Log this exercise again to see a trend line.</p>'}
    ${ex.load !== 'weight' ? '<p class="fine">Bodyweight lifts include your logged bodyweight in the estimate.</p>' : ''}
    <ul class="mini-hist">${series.slice(-5).reverse().map((p) => `<li><span>${fmtDate(p.date)}</span><span>${p.sets.map((x) => E.setTxt(ex, x)).join(', ')}</span></li>`).join('')}</ul>
  </div>`;
}

function progressView() {
  const exs = E.exercisesWithHistory();
  if (!progressEx || !exs.includes(progressEx)) progressEx = exs[0] || null;
  const vol = E.weeklyVolumeSeries(8);
  const bw = state.bodyweight;
  return `<div class="page progress">
    <header class="page-head"><h1>Progress</h1></header>
    <section class="card">
      <div class="sec-head"><h2>Sets per muscle this week</h2></div>
      ${muscleBars(E.muscleSets(new Date()))}
      <p class="fine">Aim to land in the shaded 10–20 band by the end of the week. Main muscle counts as 1 set, helpers as ½.</p>
    </section>
    <section class="card">
      <div class="sec-head"><h2>Strength</h2></div>
      ${exs.length ? `<select class="field" data-change="pickExercise" aria-label="Exercise">${exs.map((id) => `<option value="${id}"${id === progressEx ? ' selected' : ''}>${esc(EX[id].name)}</option>`).join('')}</select>
        ${exerciseProgress(progressEx)}` : '<p class="empty">Finish a workout and your lifts will chart here.</p>'}
    </section>
    <section class="card">
      <div class="sec-head"><h2>Weekly volume</h2><span class="sec-aside">${u()} moved</span></div>
      ${barChart(vol.map((v, i) => ({ x: fmtDate(v.week, { month: 'numeric', day: 'numeric' }), y: v.volume, hi: i === vol.length - 1 })), { fmt: fmtBig })}
    </section>
    <section class="card">
      <div class="sec-head"><h2>Bodyweight</h2></div>
      <div class="inline-form">
        <input class="field" id="bw-input" inputmode="decimal" placeholder="${bw.length ? bw[bw.length - 1].w : 'Today'}" aria-label="Bodyweight in ${u()}">
        <span class="muted">${u()}</span>
        <button class="btn primary small" type="button" data-action="logBodyweight">Log</button>
      </div>
      ${bw.length >= 2
        ? lineChart(bw.slice(-30).map((b) => ({ x: fmtDate(parseDayKey(b.date), { month: 'short', day: 'numeric' }), y: b.w })), { color: 'var(--chalk)' })
        : bw.length === 1
          ? `<p class="fine">${E.fmtNum(bw[0].w)} ${u()} on ${fmtDate(parseDayKey(bw[0].date))}. Log again to see a trend.</p>`
          : '<p class="fine">Optional. Used to estimate bodyweight-exercise strength and to track a bulk or cut.</p>'}
    </section>
  </div>`;
}

actions.pickExercise = (el) => {
  progressEx = el.value;
  render();
};
actions.logBodyweight = () => {
  const inp = document.getElementById('bw-input');
  const v = parseFloat(String(inp.value).replace(',', '.'));
  if (!(v > 0)) {
    inp.focus();
    toast('Enter your bodyweight first');
    return;
  }
  const k = dayKey();
  state.bodyweight = state.bodyweight.filter((b) => b.date !== k);
  state.bodyweight.push({ date: k, w: Math.round(v * 10) / 10 });
  state.bodyweight.sort((a, b) => (a.date < b.date ? -1 : 1));
  save();
  toast(`Logged ${E.fmtNum(v)} ${u()}`);
  render();
};

// ---------------------------------------------------------------- history
function historyView() {
  const list = [...state.sessions].reverse();
  if (!list.length) {
    return `<div class="page history"><header class="page-head"><h1>History</h1></header>
      <div class="empty-state">${icon('history', 40)}<p>No workouts yet. Your finished sessions will show up here.</p><a class="btn primary" href="#/">Go to today's workout</a></div></div>`;
  }
  const groups = [];
  for (const s of list) {
    const label = fmtDate(s.start, { month: 'long', year: 'numeric' });
    if (!groups.length || groups[groups.length - 1].label !== label) groups.push({ label, items: [] });
    groups[groups.length - 1].items.push(s);
  }
  return `<div class="page history">
    <header class="page-head"><h1>History</h1><p class="lede">${list.length} ${list.length === 1 ? 'workout' : 'workouts'} logged.</p></header>
    ${groups.map((g) => `<section class="sec"><div class="sec-head"><h2>${g.label}</h2><span class="sec-aside">${g.items.length}</span></div>
      <ul class="hist-list">${g.items.map((s) => {
        const d = DAY[s.dayId];
        return `<li><button class="hist-row" type="button" data-action="openSession" data-id="${s.id}">
          <span class="plate-dot c-${d.color}">${plateLetter(d)}</span>
          <span class="hist-main"><span class="hist-name">${esc(d.name)}${s.deload ? ' <span class="tag">Deload</span>' : ''}</span>
          <span class="hist-sub">${fmtDate(s.start)}, ${fmtDuration(new Date(s.end) - new Date(s.start))}, ${s.sets} sets</span></span>
          <span class="hist-side">${s.prs.length ? `<span class="pr-count">${icon('star', 14)}${s.prs.length}</span>` : ''}<b>+${s.xp}</b></span>
        </button></li>`;
      }).join('')}</ul></section>`).join('')}
  </div>`;
}

actions.openSession = (el) => {
  const s = state.sessions.find((x) => x.id === el.dataset.id);
  if (!s) return;
  const d = DAY[s.dayId];
  openSheet(`
    <div class="sheet-day c-${d.color}"><span class="plate-dot c-${d.color}">${plateLetter(d)}</span><div>
      <h2 class="sheet-title">${esc(d.name)}</h2>
      <p class="sheet-text">${fmtDate(s.start, { weekday: 'long', month: 'long', day: 'numeric' })} at ${fmtTime(s.start)}, ${fmtDuration(new Date(s.end) - new Date(s.start))}${s.deload ? ', deload' : ''}</p>
    </div></div>
    <div class="stat-grid">
      <div class="stat"><b>${s.sets}</b><span>Sets</span></div>
      <div class="stat"><b>${fmtBig(s.volume)}</b><span>${u()} moved</span></div>
      <div class="stat"><b>${s.prs.length}</b><span>PRs</span></div>
      <div class="stat"><b>+${s.xp}</b><span>XP</span></div>
    </div>
    <ul class="hist-ex">${s.items.map((it) => {
      const ex = EX[it.ex];
      return `<li><span class="hist-ex-name">${esc(ex.name)}${it.swapped ? ' <span class="tag">Swapped</span>' : ''}</span>
        <span class="chips wrap">${it.sets.map((x) => `<span class="chip${x.pr ? ' gold' : ''}">${esc(E.setTxt(ex, x))}</span>`).join('')}</span></li>`;
    }).join('')}</ul>
    ${s.notes ? `<h3 class="sheet-h3">Notes</h3><p class="sheet-text">${esc(s.notes)}</p>` : ''}
    <button class="btn ghost wide danger-text" type="button" data-action="deleteSession" data-id="${s.id}">${icon('trash', 18)} Delete workout</button>
  `);
};

actions.deleteSession = async (el) => {
  const id = el.dataset.id;
  closeSheet();
  const ok = await confirmSheet({ title: 'Delete this workout?', body: 'Its sets and XP will be removed. This can\'t be undone.', ok: 'Delete', danger: true });
  if (!ok) return;
  E.deleteSession(id);
  render();
  toast('Workout deleted');
};

// ---------------------------------------------------------------- profile & settings
function toggleRow(key, label, sub = '') {
  const on = !!state.settings[key];
  return `<label class="set-item toggle">
    <span class="set-label">${label}${sub ? `<small>${sub}</small>` : ''}</span>
    <input type="checkbox" role="switch" data-change="toggleSetting" data-key="${key}"${on ? ' checked' : ''}>
    <span class="switch" aria-hidden="true"></span>
  </label>`;
}

function profileView() {
  const lv = E.levelInfo();
  const st = E.stats();
  const s = state.settings;
  const got = E.ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  const deloadNow = E.isDeloadWeek();
  return `<div class="page profile">
    <header class="page-head"><h1>${s.name ? esc(s.name) : 'Profile'}</h1></header>
    <section class="card">${levelBar(lv)}</section>
    <section class="stat-grid">
      <div class="stat"><b>${st.workouts}</b><span>Workouts</span></div>
      <div class="stat"><b>${st.prs}</b><span>Personal records</span></div>
      <div class="stat"><b>${fmtBig(st.volume)}</b><span>${u()} moved</span></div>
      <div class="stat"><b>${st.bestStreak}</b><span>Best week streak</span></div>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>Achievements</h2><span class="sec-aside">${got} of ${E.ACHIEVEMENTS.length}</span></div>
      <ul class="ach-grid">${E.ACHIEVEMENTS.map((a) => {
        const g = state.achievements[a.id];
        return `<li class="ach${g ? ' got' : ''}">
          <span class="medal">${icon(g ? 'profile' : 'lock', 18)}</span>
          <strong>${esc(a.name)}</strong>
          <span>${esc(a.desc())}</span>
          <em>${g ? fmtDate(g.date, { month: 'short', day: 'numeric', year: 'numeric' }) : a.xp ? `+${a.xp} XP` : ''}</em>
        </li>`;
      }).join('')}</ul>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>Settings</h2></div>
      <div class="set-group">
        <label class="set-item"><span class="set-label">Name</span><input class="field compact" value="${esc(s.name)}" placeholder="Optional" data-change="setName" autocomplete="given-name"></label>
        <a class="set-item" href="#/plan"><span class="set-label">Split<small>Change it on the Plan tab</small></span><span class="set-value">${esc(E.program().name)}${icon('chevR', 18)}</span></a>
        <label class="set-item"><span class="set-label">Your kettlebells<small>Weights in ${u()}, separated by commas</small></span><input class="field compact" inputmode="decimal" value="${esc((s.kbs || []).join(', '))}" placeholder="36, 36, 50" data-change="setKbs" aria-label="Kettlebells you own"></label>
        <div class="set-item"><span class="set-label">Units</span><div class="seg">${['lb', 'kg'].map((x) => `<button type="button" class="${s.unit === x ? 'on' : ''}" data-action="setUnit" data-u="${x}" aria-pressed="${s.unit === x}">${x}</button>`).join('')}</div></div>
        <label class="set-item"><span class="set-label">Rest day</span><select class="field compact" data-change="setRestDay">${WEEKDAYS.map((_, dow) => `<option value="${dow}"${dow === s.restDay ? ' selected' : ''}>${weekdayName(dow)}</option>`).join('')}</select></label>
        <div class="set-item"><span class="set-label">Weekly goal<small>Workouts per week for your streak</small></span>
          <div class="stepper small">
            <button type="button" data-action="goalAdj" data-d="-1" aria-label="Lower goal">${icon('minus', 16)}</button><b>${s.weeklyGoal}</b><button type="button" data-action="goalAdj" data-d="1" aria-label="Raise goal">${icon('plus', 16)}</button>
          </div></div>
        ${toggleRow('autoDeload', 'Auto deload', 'Lighter week every 6th week')}
        ${toggleRow('sound', 'Rest timer sound')}
        ${toggleRow('vibrate', 'Vibration', 'On phones that support it')}
        ${toggleRow('wakeLock', 'Keep screen on', 'While a workout is open')}
        <div class="set-item"><span class="set-label">Training block<small>Week ${E.blockWeek()} of ${BLOCK_WEEKS}${deloadNow ? ', deload' : ''}</small></span>
          <span class="set-actions">${deloadNow ? '' : '<button class="link-btn" type="button" data-action="deloadNow">Deload now</button>'}<button class="link-btn" type="button" data-action="restartBlock">Restart</button></span></div>
      </div>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>Your data</h2></div>
      <p class="fine">Everything is saved on this device and works offline. Export a backup now and then, and always before clearing browser data or switching phones.</p>
      <div class="btn-col">
        ${!isStandalone() ? `<button class="btn ghost wide" type="button" data-action="install">${icon('install', 18)} Install app</button>` : ''}
        <button class="btn ghost wide" type="button" data-action="exportData">${icon('download', 18)} Export backup</button>
        <label class="btn ghost wide">${icon('upload', 18)} Import backup<input type="file" accept="application/json,.json" data-change="importData" hidden></label>
        <button class="btn ghost wide danger-text" type="button" data-action="resetData">${icon('trash', 18)} Erase all data</button>
      </div>
    </section>
    <p class="fine center">Forge ${VERSION}</p>
  </div>`;
}

actions.setKbs = (el) => {
  const bells = String(el.value).split(/[,\s]+/).map((v) => parseFloat(v)).filter((v) => v > 0 && v < 500);
  if (!bells.length) {
    toast('Enter at least one bell, like 36, 36, 50');
    el.value = (state.settings.kbs || []).join(', ');
    return;
  }
  state.settings.kbs = bells.sort((a, b) => a - b);
  save();
  el.value = state.settings.kbs.join(', ');
  toast(`Saved ${bells.length} kettlebell${bells.length === 1 ? '' : 's'}`);
};

actions.setName = (el) => {
  state.settings.name = el.value.trim().slice(0, 30);
  save();
};
actions.setUnit = async (el) => {
  const to = el.dataset.u;
  if (to === u()) return;
  const has = state.sessions.length || state.active || state.bodyweight.length;
  if (has) {
    const ok = await confirmSheet({ title: `Switch to ${to}?`, body: `All saved weights will be converted to ${to}.`, ok: `Use ${to}` });
    if (!ok) return;
  }
  convertUnits(to);
  render();
};
actions.setRestDay = (el) => {
  state.settings.restDay = +el.value;
  save();
  render();
  toast(`Rest day is now ${weekdayName(+el.value)}`);
};
actions.goalAdj = (el) => {
  state.settings.weeklyGoal = Math.min(7, Math.max(1, state.settings.weeklyGoal + +el.dataset.d));
  save();
  render();
};
actions.toggleSetting = (el) => {
  state.settings[el.dataset.key] = el.checked;
  save();
  if (el.dataset.key === 'autoDeload') render();
};
actions.restartBlock = async () => {
  const ok = await confirmSheet({ title: 'Restart your training block?', body: 'This week becomes week 1 of 6. The deload lands in week 6.', ok: 'Restart block' });
  if (!ok) return;
  state.settings.blockStart = E.weekKey(new Date());
  state.deload = { skip: null, force: null };
  save();
  render();
};
actions.exportData = async () => {
  const blob = new Blob([exportJSON()], { type: 'application/json' });
  const name = `forge-backup-${dayKey()}.json`;
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && isIOS) {
      await navigator.share({ files: [file], title: 'Forge backup' });
      return;
    }
  } catch { /* fall back to download */ }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Backup exported');
};
actions.importData = async (el) => {
  const file = el.files && el.files[0];
  el.value = '';
  if (!file) return;
  const text = await file.text();
  const ok = await confirmSheet({ title: 'Replace all data with this backup?', body: 'Everything currently on this device will be overwritten.', ok: 'Import backup', danger: true });
  if (!ok) return;
  try {
    importJSON(text);
    toast('Backup imported');
    go('#/');
  } catch (e) {
    toast(esc(e.message || 'That file couldn\'t be read.'), { tone: 'bad' });
  }
};
actions.resetData = async () => {
  const ok = await confirmSheet({ title: 'Erase all data?', body: 'Workouts, XP, achievements and settings will be deleted from this device. Export a backup first if you might want them.', ok: 'Erase everything', danger: true });
  if (!ok) return;
  resetAll();
  go('#/');
};

// ---------------------------------------------------------------- onboarding
let obUnit = 'lb';
let obProgram = 'ppl';
function onboardingView() {
  return `<div class="onb">
    <div class="onb-hero">
      <div class="onb-plate" aria-hidden="true"><span></span></div>
      <h1 class="onb-title">Forge</h1>
      <p class="onb-lede">A six-day training program that tells you what to lift next and levels you up for showing up.</p>
    </div>
    <div class="onb-form">
      <label class="onb-field"><span>What should Forge call you?</span><input class="field" id="onb-name" placeholder="Optional" autocomplete="given-name" maxlength="30"></label>
      <div class="onb-field"><span>Split</span><div class="seg big stack" id="onb-program">
        ${PROGRAM_LIST.map((p) => `<button type="button" class="${obProgram === p.id ? 'on' : ''}" data-action="onbProgram" data-p="${p.id}">${esc(p.name)}</button>`).join('')}
      </div><small class="onb-hint">You can switch any time from the Plan tab.</small></div>
      <div class="onb-field"><span>Units</span><div class="seg big" id="onb-unit">
        <button type="button" class="${obUnit === 'lb' ? 'on' : ''}" data-action="onbUnit" data-u="lb">Pounds</button>
        <button type="button" class="${obUnit === 'kg' ? 'on' : ''}" data-action="onbUnit" data-u="kg">Kilograms</button>
      </div></div>
      <label class="onb-field"><span>Rest day</span><select class="field" id="onb-rest">${WEEKDAYS.map((_, dow) => `<option value="${dow}"${dow === 0 ? ' selected' : ''}>${weekdayName(dow)}</option>`).join('')}</select></label>
      <button class="btn primary wide big" type="button" data-action="onbStart">Start training</button>
      <p class="fine center">No account needed. Your data stays on this device and works offline.</p>
    </div>
  </div>`;
}
actions.onbUnit = (el) => {
  obUnit = el.dataset.u;
  document.querySelectorAll('#onb-unit button').forEach((b) => b.classList.toggle('on', b.dataset.u === obUnit));
};
actions.onbProgram = (el) => {
  obProgram = el.dataset.p;
  document.querySelectorAll('#onb-program button').forEach((b) => b.classList.toggle('on', b.dataset.p === obProgram));
};
actions.onbStart = () => {
  unlockAudio();
  const s = state.settings;
  s.name = document.getElementById('onb-name').value.trim().slice(0, 30);
  s.unit = obUnit;
  s.program = obProgram;
  s.programStart = new Date().toISOString();
  s.programStartIdx = 0;
  s.restDay = +document.getElementById('onb-rest').value;
  s.onboarded = true;
  s.blockStart = E.weekKey(new Date());
  save();
  requestPersistence();
  window.scrollTo(0, 0);
  go('#/');
};

// ---------------------------------------------------------------- router
let lastRoute = null;
let wakeLock = null;

async function syncWakeLock() {
  const want = state.settings.wakeLock && location.hash === '#/session' && document.visibilityState === 'visible';
  try {
    if (want && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { wakeLock = null; }
}

const TABS = [
  ['today', '#/', 'Today'],
  ['plan', '#/plan', 'Plan'],
  ['progress', '#/progress', 'Progress'],
  ['history', '#/history', 'History'],
  ['profile', '#/profile', 'Profile'],
];

function render() {
  const r = (location.hash || '#/').slice(1) || '/';
  const app = document.getElementById('app');
  const view = document.getElementById('view');
  let html;
  let mode = 'tabs';
  let tab = 'today';
  let color = '';
  if (!state.settings.onboarded) {
    mode = 'full';
    html = onboardingView();
  } else if (r === '/session') {
    if (!state.active) { location.replace('#/'); return; }
    mode = 'full';
    color = DAY[state.active.dayId].color;
    html = renderSession();
  } else if (r.startsWith('/done/')) {
    mode = 'full';
    html = summaryView(r.slice(6));
  } else if (r === '/plan') { tab = 'plan'; html = planView(); }
  else if (r === '/plan/science') { tab = 'plan'; html = scienceView(); }
  else if (r === '/progress') { tab = 'progress'; html = progressView(); }
  else if (r === '/history') { tab = 'history'; html = historyView(); }
  else if (r === '/profile') { tab = 'profile'; html = profileView(); }
  else html = todayView();

  app.dataset.mode = mode;
  app.className = color ? `c-${color}` : '';
  view.innerHTML = html;
  document.querySelectorAll('#tabbar a').forEach((a) => {
    const on = a.dataset.tab === tab;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (r !== lastRoute) {
    window.scrollTo(0, 0);
    if (sheetIsOpen()) closeSheet();
    if (r.startsWith('/done/') && lastFinish && !lastFinish.celebrated && lastFinish.session.id === r.slice(6)) {
      lastFinish.celebrated = true;
      setTimeout(() => {
        confetti(lastFinish.levelAfter > lastFinish.levelBefore ? 1.6 : 1);
        beep('done');
      }, 150);
    }
  }
  lastRoute = r;
  renderDock();
  syncWakeLock();
}
setRender(render);

function buildTabbar() {
  document.getElementById('tabbar').innerHTML = TABS.map(([id, href, label]) => `<a href="${href}" data-tab="${id}">${icon(id, 24)}<span>${label}</span></a>`).join('');
}

// ---------------------------------------------------------------- events
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, e);
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (el && actions[el.dataset.input]) actions[el.dataset.input](el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (el && actions[el.dataset.change]) actions[el.dataset.change](el, e);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetIsOpen()) closeSheet();
  const t = e.target;
  if (e.key === 'Enter' && t.matches && t.matches('.set-row input')) {
    e.preventDefault();
    const row = t.closest('.set-row');
    if (t.dataset.field === 'w') row.querySelector('[data-field="r"]').focus();
    else row.querySelector('.check').click();
  }
});
actions.go = (el) => go(el.dataset.to);
actions.closeSheet = () => closeSheet();

window.addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => {
  syncWakeLock();
  if (document.visibilityState === 'visible' && !location.hash.startsWith('#/session') && !sheetIsOpen()) render();
});
window.addEventListener('forge:savefail', () => toast('Couldn\'t save to this device. Export a backup from Profile.', { tone: 'bad', ms: 6000 }));
setInterval(sessionTick, 250);

// ---------------------------------------------------------------- service worker
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) {
      toast('Forge was updated.', { action: { label: 'Reload', run: () => location.reload() }, ms: 10000 });
    }
    hadController = true;
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker failed', err));
  });
}

buildTabbar();
if (state.settings.onboarded) {
  requestPersistence();
  E.checkAchievements();
}
render();
