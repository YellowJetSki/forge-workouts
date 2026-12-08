// Training programs. Each is a 6-workout rotation done in order.
// "A" days lean heavier (strength bias), "B" days lean on moderate loads and isolation.
// rir = target reps in reserve; rest in seconds (straight sets).
// pair: slots sharing a letter on the same day are alternated set-for-set.

const s = (ex, sets, min, max, rir, rest, why, pair = null) => ({ ex, sets, min, max, rir, rest, why, pair });

export const DAYS = [
  {
    id: 'pushA', name: 'Push A', kind: 'push', color: 'red', focus: 'Strength',
    muscles: 'Chest, shoulders, triceps',
    blurb: 'Heavy presses first, then shoulder and triceps work.',
    slots: [
      s('bb_bench', 3, 5, 8, '1–2', 180, 'Heavy pressing builds chest size and pressing strength. Heavier loads give more strength for similar growth.'),
      s('seated_db_ohp', 3, 6, 10, '1–2', 150, 'Vertical pressing for the front delts and triceps; dumbbells let each side work on its own.'),
      s('incline_db_press', 3, 8, 12, '1–2', 120, 'Incline pressing grew the upper chest more than flat pressing in a training study (Chaves 2020).'),
      s('cable_lateral', 4, 10, 15, '0–1', 90, 'Side delts give the shoulders width and barely work during presses. The cable keeps tension at the bottom.'),
      s('cable_oh_ext', 3, 8, 12, '0–1', 90, 'Overhead extensions grew the triceps about 1.4× more than pushdowns (Maeo 2023).'),
      s('rope_pushdown', 2, 10, 15, '0–1', 75, 'Extra triceps volume with little fatigue to finish the day.'),
    ],
  },
  {
    id: 'pullA', name: 'Pull A', kind: 'pull', color: 'blue', focus: 'Strength',
    muscles: 'Back, rear delts, biceps',
    blurb: 'Heavy pulldowns and rows, then rear delts and biceps.',
    slots: [
      s('lat_pulldown', 3, 6, 10, '1–2', 150, 'Vertical pulling for lat width. Swap to weighted pull-ups once you can do 10+ clean bodyweight reps.'),
      s('cs_tbar_row', 3, 6, 10, '1–2', 150, 'Heavy rowing for upper-back thickness. The chest pad spares your lower back before tomorrow\'s squats.'),
      s('seated_cable_row', 2, 10, 12, '1–2', 120, 'A second rowing angle with a big stretch at the front of each rep.'),
      s('reverse_pec_deck', 3, 12, 20, '0–1', 75, 'Rear delts round out the shoulder and respond well to higher reps.'),
      s('ez_curl', 3, 6, 10, '1–2', 90, 'Heavier biceps work; the EZ bar is easier on the wrists than a straight bar.'),
      s('incline_db_curl', 2, 10, 15, '0–1', 75, 'Trains the biceps stretched, with the arm hanging behind the body.'),
    ],
  },
  {
    id: 'legsA', name: 'Legs A', kind: 'legs', color: 'green', focus: 'Strength',
    muscles: 'Quads, hamstrings, glutes, calves',
    blurb: 'Squat-focused: heavy squats and RDLs, then machines.',
    slots: [
      s('back_squat', 3, 5, 8, '2', 180, 'Full-depth squats grew the glutes and adductors more than half squats (Kubo 2019). Two reps in reserve keeps form sharp.'),
      s('rdl', 3, 6, 10, '2', 150, 'Loads the hamstrings and glutes through a deep stretch.'),
      s('leg_press', 3, 10, 15, '1–2', 120, 'More quad volume without the lower-back fatigue of another barbell lift.'),
      s('seated_leg_curl', 3, 10, 15, '0–1', 90, 'Seated leg curls grew the hamstrings more than lying curls (Maeo 2021).'),
      s('standing_calf', 5, 8, 12, '0–1', 60, 'Pausing in the stretched position grew the calves more than full or short-range reps (Kassiano 2023).'),
      s('cable_crunch', 3, 10, 15, '0–1', 60, 'Loaded ab work you can progress like any other lift.'),
    ],
  },
  {
    id: 'pushB', name: 'Push B', kind: 'push', color: 'red', focus: 'Volume',
    muscles: 'Chest, shoulders, triceps',
    blurb: 'Upper-chest focus, machines and cables, higher reps.',
    slots: [
      s('smith_incline', 3, 8, 12, '1–2', 150, 'Upper-chest focus. The Smith machine\'s safeties let you train close to failure without a spotter.'),
      s('machine_chest_press', 3, 8, 12, '1', 120, 'A stable machine lets you push close to failure safely.'),
      s('cable_fly', 3, 12, 15, '0–1', 90, 'Chest isolation with tension through the stretched position.'),
      s('db_lateral', 5, 12, 20, '0–1', 60, 'Second side-delt session of the week. They recover quickly, so more sets fit here.'),
      s('ez_skull', 3, 10, 12, '0–1', 90, 'Lowering behind the head stretches the long head of the triceps.'),
      s('bar_pushdown', 2, 12, 15, '0–1', 60, 'A high-rep triceps finisher.'),
    ],
  },
  {
    id: 'pullB', name: 'Pull B', kind: 'pull', color: 'blue', focus: 'Volume',
    muscles: 'Back, rear delts, biceps',
    blurb: 'Pull-ups and single-arm work, then arms.',
    slots: [
      s('pullup', 3, 6, 12, '1–2', 150, 'Bodyweight vertical pull. Swap to Assisted Pull-Up if you can\'t get 6 reps yet.'),
      s('db_row', 3, 8, 12, '1', 120, 'Long range of motion for the lats, one side at a time.'),
      s('machine_row', 3, 10, 12, '1', 120, 'Chest-supported rowing for the mid back.'),
      s('straight_arm_pulldown', 2, 12, 15, '0–1', 75, 'Isolates the lats without your biceps limiting the set.'),
      s('face_pull', 3, 12, 20, '0–1', 60, 'Rear delts and upper back; good for shoulder health.'),
      s('bayesian_curl', 3, 10, 15, '0–1', 75, 'Loads the biceps stretched, with the arm behind you.'),
      s('hammer_curl', 2, 10, 12, '0–1', 60, 'Brachialis and forearms for thicker arms.'),
    ],
  },
  {
    id: 'legsB', name: 'Legs B', kind: 'legs', color: 'green', focus: 'Volume',
    muscles: 'Quads, glutes, hamstrings, calves',
    blurb: 'Hack squats and hip thrusts, single-leg work, isolation.',
    slots: [
      s('hack_squat', 3, 8, 12, '1–2', 150, 'A quad-dominant squat that\'s stable enough to push hard.'),
      s('hip_thrust', 3, 8, 12, '1–2', 120, 'Direct glute loading at full hip extension.'),
      s('bss', 2, 8, 12, '1–2', 90, 'Single-leg work evens out left-right differences and deeply stretches glutes and quads.'),
      s('seated_leg_curl', 3, 10, 15, '0–1', 90, 'Second hamstring session; the seated position trains them lengthened (Maeo 2021).'),
      s('leg_extension', 3, 12, 15, '0–1', 90, 'Leg extensions grew the rectus femoris, a quad muscle squats barely grow (Zabaleta-Korta 2021).'),
      s('seated_calf', 5, 12, 20, '0–1', 60, 'Bent-knee raises hit the soleus; Legs A\'s standing raises cover the gastrocnemius.'),
      s('hanging_leg_raise', 2, 10, 15, '0–1', 60, 'Core work with a lower-ab bias.'),
    ],
  },

  // ---------------------------------------------------------------- Arnold split
  {
    id: 'cbA', name: 'Chest & Back A', short: 'C/B A', kind: 'torso', color: 'red', focus: 'Strength',
    muscles: 'Chest, back',
    blurb: 'Heavy presses and rows, alternated in pairs to save time.',
    slots: [
      s('bb_bench', 3, 5, 8, '1–2', 180, 'Heavy pressing for chest size and strength. Alternate each set with the T-bar row.', 'a'),
      s('cs_tbar_row', 3, 6, 10, '1–2', 150, 'Heavy chest-supported rowing for upper-back thickness, paired with the bench press.', 'a'),
      s('incline_db_press', 3, 8, 12, '1–2', 120, 'Incline pressing grew the upper chest more than flat pressing in a training study (Chaves 2020).', 'b'),
      s('lat_pulldown', 3, 8, 12, '1–2', 120, 'Vertical pulling for lat width, paired with the incline press.', 'b'),
      s('cable_fly', 2, 12, 15, '0–1', 90, 'Chest isolation with tension through the stretched position.', 'c'),
      s('seated_cable_row', 2, 10, 12, '0–1', 90, 'A second rowing angle with a big stretch at the front of each rep.', 'c'),
    ],
  },
  {
    id: 'saA', name: 'Shoulders & Arms A', short: 'S/A A', kind: 'arms', color: 'blue', focus: 'Strength',
    muscles: 'Shoulders, biceps, triceps',
    blurb: 'A heavy press first, then raises and arm work in alternating pairs.',
    slots: [
      s('seated_db_ohp', 3, 6, 10, '1–2', 150, 'Heavy vertical pressing for the front delts, done first while you\'re fresh.'),
      s('cable_lateral', 4, 10, 15, '0–1', 90, 'Side delts give the shoulders width; the cable keeps tension at the bottom.', 'a'),
      s('reverse_pec_deck', 3, 12, 20, '0–1', 75, 'Rear delts round out the shoulder. Alternate with the lateral raise.', 'a'),
      s('ez_curl', 3, 6, 10, '1–2', 120, 'Heavier biceps work, alternated with the triceps extension.', 'b'),
      s('cable_oh_ext', 3, 8, 12, '0–1', 120, 'Overhead extensions grew the triceps about 1.4× more than pushdowns (Maeo 2023).', 'b'),
      s('incline_db_curl', 2, 10, 15, '0–1', 75, 'Trains the biceps stretched, with the arm hanging behind the body.', 'c'),
      s('rope_pushdown', 2, 10, 15, '0–1', 75, 'A high-rep triceps finisher, paired with incline curls.', 'c'),
    ],
  },
  {
    id: 'cbB', name: 'Chest & Back B', short: 'C/B B', kind: 'torso', color: 'red', focus: 'Volume',
    muscles: 'Chest, back',
    blurb: 'Upper chest, pull-ups and single-arm rows, higher reps.',
    slots: [
      s('smith_incline', 3, 8, 12, '1–2', 150, 'Upper-chest focus. The Smith machine\'s safeties let you push hard without a spotter.', 'a'),
      s('pullup', 3, 6, 12, '1–2', 150, 'Bodyweight vertical pull. Swap to Assisted Pull-Up if you can\'t get 6 reps yet.', 'a'),
      s('machine_chest_press', 3, 10, 12, '1', 120, 'A stable machine lets you push close to failure safely.', 'b'),
      s('db_row', 3, 8, 12, '1', 120, 'Long range of motion for the lats, one side at a time.', 'b'),
      s('pec_deck', 2, 12, 15, '0–1', 90, 'Chest isolation to finish, through a full stretch.', 'c'),
      s('straight_arm_pulldown', 2, 12, 15, '0–1', 90, 'Isolates the lats without your biceps limiting the set.', 'c'),
    ],
  },
  {
    id: 'saB', name: 'Shoulders & Arms B', short: 'S/A B', kind: 'arms', color: 'blue', focus: 'Volume',
    muscles: 'Shoulders, biceps, triceps',
    blurb: 'Machine pressing, lots of lateral raises, stretched arm work.',
    slots: [
      s('machine_shoulder_press', 3, 8, 12, '1', 120, 'Stable pressing so you can push close to failure.'),
      s('db_lateral', 5, 12, 20, '0–1', 60, 'Second side-delt session of the week. They recover quickly, so more sets fit here.', 'a'),
      s('face_pull', 3, 12, 20, '0–1', 60, 'Rear delts and upper back; good for shoulder health.', 'a'),
      s('bayesian_curl', 3, 10, 15, '0–1', 90, 'Loads the biceps stretched, with the arm behind you.', 'b'),
      s('ez_skull', 3, 10, 12, '0–1', 90, 'Lowering behind the head stretches the long head of the triceps.', 'b'),
      s('hammer_curl', 2, 10, 12, '0–1', 75, 'Brachialis and forearms for thicker arms.', 'c'),
      s('bar_pushdown', 2, 12, 15, '0–1', 75, 'A high-rep triceps finisher.', 'c'),
    ],
  },

  // ---------------------------------------------------------------- Kettlebell circuits
  // Built for 2 × 36 lb + 1 × 50 lb. Letters group moves into circuits; `circuits`
  // sets the rest between moves (station) and after each full round (round).
  {
    id: 'kbArmorA', name: 'Armor A', kind: 'kb', color: 'red', focus: 'Strength',
    muscles: 'Full body, double bells',
    blurb: 'Dan John\'s Armor Building Complex, building toward 30 in 30 minutes, then a pull-push-hinge circuit.',
    circuits: { b: { station: 30, round: 90 } },
    slots: [
      s('kb_abc', 10, 2, 3, '2', 45, 'Dan John\'s Armor Building Complex: 2 double cleans, 1 double press, 3 double front squats. His Armor Building Formula works up to 30 complexes in 30 minutes; 10 sets of 3 gets you there.'),
      s('kb_double_row', 3, 8, 15, '1', 60, 'Rowing balances all the pressing and builds the upper back.', 'b'),
      s('kb_pushup', 3, 10, 20, '1', 60, 'Push-ups on the bells add a deeper chest stretch than the floor.', 'b'),
      s('kb_sl_rdl', 3, 8, 12, '1', 60, 'Single-leg hinging makes the 36 or 50 heavy for your hamstrings.', 'b'),
    ],
  },
  {
    id: 'kbBuildA', name: 'Builder A', kind: 'kb', color: 'blue', focus: 'Muscle',
    muscles: 'Legs, chest, back, triceps',
    blurb: 'High-rep circuits taken close to failure, the way light bells build muscle.',
    circuits: { a: { station: 20, round: 90 }, b: { station: 20, round: 75 } },
    slots: [
      s('kb_goblet_squat', 4, 10, 20, '0–1', 60, 'Slow, deep goblet squats with the 50 take your quads close to failure.', 'a'),
      s('kb_floor_press', 4, 10, 20, '0–1', 60, 'Double floor press for chest and triceps.', 'a'),
      s('kb_row_1h', 4, 10, 15, '0–1', 60, 'One-arm rows let the 50 load your back properly.', 'a'),
      s('kb_oh_ext', 4, 10, 15, '0–1', 60, 'Overhead extensions grew the triceps about 1.4× more than pushdowns (Maeo 2023).', 'a'),
      s('kb_reverse_lunge', 3, 8, 12, '0–1', 60, 'Single-leg work doubles the effective load on each leg.', 'b'),
      s('kb_curl', 3, 8, 15, '0–1', 60, 'Direct biceps work; take 3 seconds on the way down.', 'b'),
      s('kb_upright_row', 3, 10, 15, '0–1', 60, 'Side delts get little from pressing, so they get their own move.', 'b'),
      s('kb_calf', 3, 12, 20, '0–1', 60, 'Pausing in the stretched position grew the calves more (Kassiano 2023).', 'b'),
    ],
  },
  {
    id: 'kbSinA', name: 'Sinister A', kind: 'kb', color: 'green', focus: 'Practice',
    muscles: 'Hips, core, shoulders',
    blurb: 'Pavel Tsatsouline\'s Simple & Sinister: 100 one-arm swings and 10 get-ups, done as a circuit.',
    circuits: { a: { station: 30, round: 45 } },
    slots: [
      s('kb_swing_1h', 10, 10, 10, '3+', 45, 'Pavel\'s Simple & Sinister: 10 sets of 10 one-arm swings, switching hands each set. Pavel does all the swings first, then the get-ups; tap Do one at a time for his original order. Rest until you can talk easily.', 'a'),
      s('kb_tgu', 10, 1, 1, '3+', 45, 'Ten get-ups, alternating sides. Pavel moves up by doing a couple of sets with a heavier bell and adding more over time; Forge plans that mix for you.', 'a'),
    ],
  },
  {
    id: 'kbArmorB', name: 'Armor B', kind: 'kb', color: 'red', focus: 'Strength',
    muscles: 'Full body, double bells',
    blurb: 'Double clean & presses alternated with front squats, Geoff Neupert style, then a hinge-and-pull circuit.',
    circuits: { a: { station: 60, round: 60 }, b: { station: 30, round: 90 } },
    slots: [
      s('kb_double_cp', 5, 5, 10, '1–2', 90, 'Geoff Neupert\'s Dry Fighting Weight and The Giant are built on double clean & presses. The Giant uses bells you can press about 10 times "for strength and hypertrophy", which suits a pair of 36s.', 'a'),
      s('kb_double_front_squat', 5, 5, 10, '1–2', 90, 'Dry Fighting Weight alternates the clean & press with double front squats. Squats load the quads while the shoulders rest.', 'a'),
      s('kb_double_rdl', 3, 10, 15, '1', 60, 'Slow Romanian deadlifts stretch the hamstrings under load.', 'b'),
      s('kb_gorilla_row', 3, 8, 12, '1', 60, 'Alternating rows from a deep hinge hammer the back.', 'b'),
      s('kb_pushup', 3, 10, 20, '1', 60, 'More chest volume with a deep stretch.', 'b'),
    ],
  },
  {
    id: 'kbBuildB', name: 'Builder B', kind: 'kb', color: 'blue', focus: 'Muscle',
    muscles: 'Legs, back, shoulders, arms',
    blurb: 'Split squats, pullovers and presses, then a shoulders, triceps and calves circuit.',
    circuits: { a: { station: 20, round: 90 }, b: { station: 20, round: 75 } },
    slots: [
      s('kb_bss', 4, 8, 12, '0–1', 60, 'Bulgarian split squats make a pair of 36s a serious leg stimulus.', 'a'),
      s('kb_pullover', 4, 10, 15, '0–1', 60, 'Pullovers train the lats through a long stretch.', 'a'),
      s('kb_press_1h', 4, 6, 12, '1', 60, 'One-arm presses let you use the 50 overhead.', 'a'),
      s('kb_curl', 4, 8, 15, '0–1', 60, 'Second biceps session of the week.', 'a'),
      s('kb_upright_row', 3, 10, 15, '0–1', 60, 'Second side-delt session.', 'b'),
      s('kb_rear_row', 3, 10, 15, '0–1', 60, 'Rear delts barely work in kettlebell pressing, so they get a direct move.', 'b'),
      s('kb_oh_ext', 3, 10, 15, '0–1', 60, 'Second triceps session, in the stretched position.', 'b'),
      s('kb_calf', 3, 12, 20, '0–1', 60, 'Second calf session, paused in the stretch.', 'b'),
    ],
  },
  {
    id: 'kbSinB', name: 'Sinister B', kind: 'kb', color: 'green', focus: 'Practice',
    muscles: 'Hips, core, shoulders',
    blurb: 'Simple & Sinister again: swings and get-ups as a circuit, crisp and unhurried.',
    circuits: { a: { station: 30, round: 45 } },
    slots: [
      s('kb_swing_1h', 10, 10, 10, '3+', 45, 'Ten crisp one-arm swings per set, switching hands each set.', 'a'),
      s('kb_tgu', 10, 1, 1, '3+', 45, 'One slow get-up per set, alternating sides.', 'a'),
    ],
  },
];

for (const d of DAYS) d.short = d.short || d.name;
export const DAY = Object.fromEntries(DAYS.map((d) => [d.id, d]));
export const BLOCK_WEEKS = 6; // weeks 1–5 build, week 6 deload
export const PAIR_REST = 90; // seconds between alternating paired sets

export const PROGRAMS = {
  ppl: {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    blurb: 'Pressing, pulling and legs, each twice a week. The least overlap between days.',
    days: ['pushA', 'pullA', 'legsA', 'pushB', 'pullB', 'legsB'],
  },
  arnold: {
    id: 'arnold',
    name: 'Arnold split',
    blurb: 'Chest & back, legs, shoulders & arms, each twice a week. Dedicated arm and shoulder days, with sets alternated in pairs.',
    days: ['cbA', 'legsA', 'saA', 'cbB', 'legsB', 'saB'],
  },
  kettlebell: {
    id: 'kettlebell',
    name: 'Kettlebell circuits',
    blurb: 'Kettlebells only, at home. Two strength days, two muscle-building circuit days and two Simple & Sinister practice days.',
    days: ['kbArmorA', 'kbBuildA', 'kbSinA', 'kbArmorB', 'kbBuildB', 'kbSinB'],
  },
};
export const PROGRAM_LIST = Object.values(PROGRAMS);

export const SCIENCE = [
  {
    programs: ['ppl'],
    title: 'Why push, pull, legs, twice a week',
    body: `<p>Training a muscle twice a week produced more growth than once a week in a 2016 meta-analysis. A later review found that when weekly volume is equal, frequency itself matters little; its real value is spreading volume across sessions so every set is done fresh.</p>
<p>Six days of push, pull and legs gives each muscle two sessions with at least 72 hours between them. Muscles that work together share a day: your triceps already work during bench press, so they're trained on push day instead of being hit again by a separate arms day.</p>
<p>Splits like chest&nbsp;+&nbsp;biceps or shoulders&nbsp;+&nbsp;back break that rule. Chest pressing also trains the front delts and triceps, so a shoulder day soon after trains them again while they're still recovering, and biceps get worked on both their own day and by every row. Push, pull, legs avoids that overlap.</p>`,
    refs: ['schoenfeld2016freq', 'schoenfeld2019freq'],
  },
  {
    programs: ['arnold'],
    title: 'Why the Arnold split, set up right',
    body: `<p>The Arnold split trains chest with back, shoulders with arms, and legs on their own, each twice a week. That covers what matters most for growth: every muscle trained twice weekly with roughly 10–20 hard sets. When weekly volume is matched, how muscles are grouped matters little; a meta-analysis found split and full-body routines built similar strength and muscle.</p>
<p>Chest and back do opposite movements, so you can alternate them as paired sets: a set of bench, a short rest, a set of rows, a short rest, and repeat. In trained men, alternating bench press and seated rows got more total work done in less time than regular sets, though it was more fatiguing. A 2025 meta-analysis found supersets cut session time by about a third with similar training volume, and long-term strength and growth matched regular sets, though only a few long-term studies exist.</p>
<p>Forge pairs these exercises for you, jumps to the partner after each set, and rests you 90 seconds in between. Paired sets feel harder per minute, so if you're beat up or the gym is busy, tap <strong>Do straight sets</strong>.</p>
<p>The trade-off is overlap. Chest presses also work your front delts and triceps, so a shoulders &amp; arms day right after chest &amp; back trains muscles that are still tired. Forge puts legs between the two upper days (chest &amp; back, legs, shoulders &amp; arms), which cuts that back-to-back overlap from twice a week to once.</p>
<p>No study has compared the Arnold split head-to-head with push, pull, legs, so expect similar results. Choose the Arnold split if you want dedicated shoulder and arm sessions, and push, pull, legs if you want the least overlap.</p>`,
    refs: ['schoenfeld2019freq', 'ramoscampo2024', 'paz2017', 'weakley2017', 'zhang2025'],
  },
  {
    programs: ['kettlebell'],
    title: 'What the strongest kettlebell coaches do',
    body: `<p>The plan takes its backbone from three well-known coaches and fits it to your bells:</p>
<ul>
<li><strong>Pavel Tsatsouline's Simple &amp; Sinister</strong> (StrongFirst): 10 sets of 10 one-arm swings and 10 Turkish get-ups. The men's "Simple" standard is a 32&nbsp;kg (70&nbsp;lb) bell for both. You move up by doing a few sets with a heavier bell and adding more over time. Your Sinister days use that method with the 36 and the 50.</li>
<li><strong>Dan John's Armor Building Formula</strong>: built on the Armor Building Complex (2 double cleans, 1 double press, 3 double front squats), working up to 30 complexes in 30 minutes, alternated with high-rep press days. Armor A builds to the same 30.</li>
<li><strong>Geoff Neupert's Dry Fighting Weight and The Giant</strong>: double clean &amp; presses alternated with double front squats. The Giant deliberately uses bells you can press about 10 times, aiming for both strength and muscle growth. Armor B follows that pattern with your 36s.</li>
</ul>
<p>The Builder days are Forge's own: higher-rep circuits for what those programs train less, like chest, side and rear delts, arms and calves.</p>`,
    refs: [],
  },
  {
    programs: ['kettlebell'],
    title: 'Can light bells build muscle?',
    body: `<p>No study has measured muscle growth from kettlebell training in young adults. The only growth data come from older adults, where kettlebell programs increased muscle mass. A 2019 review of kettlebell research found mostly small effects and noted that typical kettlebell loads may be too light to drive much growth on their own.</p>
<p>The stronger evidence is about light loads in general. When sets went to or near failure, loads of 30–50% of a lifter's max built as much muscle as heavy loads, while very light loads (about 20%) fell short. Heavy loads still win for maximal strength.</p>
<p>So the plan makes your bells count. Builder days take sets to 0–1 reps in reserve with high reps. Single-leg and single-arm moves, like split squats, one-arm rows and single-leg RDLs, put a whole bell on each limb. Once reps and sets are maxed, slow lowering adds time under tension.</p>`,
    refs: ['chen2018', 'meigh2019', 'schoenfeld2017load', 'morton2016', 'lasevicius2018', 'robinson2024'],
  },
  {
    programs: ['kettlebell'],
    title: 'What kettlebell studies do show',
    body: `<ul>
<li>Six weeks of swing training raised half-squat max by about 10% and jump height by about 20%, matching jump-squat training.</li>
<li>Kettlebell and weightlifting training both improved strength and power, though weightlifting built more squat strength.</li>
<li>Ten weeks of kettlebell training improved bench press strength.</li>
<li>Four weeks of kettlebell snatch intervals raised aerobic fitness (VO<sub>2</sub>max) by about 6%.</li>
<li>Eight weeks of kettlebell training reduced neck, shoulder and low-back pain.</li>
</ul>
<p>These studies are short and small, so treat the results as promising rather than proven.</p>`,
    refs: ['lake2012', 'otto2012', 'manocchia2013', 'falatic2015', 'jay2011'],
  },
  {
    programs: ['kettlebell'],
    title: 'Moving up with fixed bells',
    body: `<p>You can't add 5&nbsp;lb to a kettlebell, so Forge progresses in steps:</p>
<ol>
<li>Add reps with the same bell until every set reaches the top of the range.</li>
<li>Move to the next bell you own: the 50 for one-bell moves. If that jump is too big, Forge builds extra sets first and tries again later.</li>
<li>With no heavier bell, add a set, up to two extra. More weekly sets led to more growth in research.</li>
<li>Then take 3 seconds to lower every rep.</li>
</ol>
<p>Swings and get-ups follow Pavel's method instead: two more sets with the heavier bell each time you finish all ten, until every set uses it. Adding reps and adding load produced similar growth in trained lifters, so both paths work.</p>`,
    refs: ['plotkin2022', 'schoenfeld2017vol'],
  },
  {
    programs: ['kettlebell'],
    title: 'Circuits and rest',
    body: `<p>Circuits rotate through every move with 20–45 seconds between moves and 1–1½ minutes after each round, so each muscle still gets several minutes between its own sets. Resting longer than about a minute between sets helped growth in research, and alternating moves gets the same work done in about a third less time with similar long-term results.</p>
<p>Circuits feel harder per minute, though. When you're beat up, tap <strong>Do one at a time</strong> to switch to straight sets.</p>`,
    refs: ['singer2024', 'zhang2025', 'weakley2017'],
  },
  {
    title: 'How many sets: about 10–20 per muscle each week',
    body: `<p>More weekly sets led to more growth in a graded dose-response, with 10 or more sets per muscle tending to give the largest gains. A large recent meta-regression confirmed the pattern with diminishing returns as volume climbs, and found counting indirect work as half a set fit the data best.</p>
<p>This plan gives roughly 12–20 sets per week to each major muscle. The Progress tab counts your actual weekly sets the same way: 1 set for the main muscle, ½ for helpers.</p>`,
    refs: ['schoenfeld2017vol', 'pelland2025'],
  },
  {
    programs: ['ppl', 'arnold'],
    title: 'Reps and load',
    body: `<p>When sets are taken hard, light and heavy loads build similar muscle, but heavy loads build more strength. So A days open with heavier compound lifts in the 5–10 rep range, and B days use moderate loads for 8–20 reps. You get both stimuli each week.</p>`,
    refs: ['schoenfeld2017load'],
  },
  {
    title: 'Effort: stop 0–2 reps short of failure',
    body: `<p>Going all the way to failure gave at most a trivial growth advantage over stopping just short. Growth improved as sets ended closer to failure, while strength gains were similar across a wide range.</p>
<p>Each exercise shows a target RIR (reps in reserve): how many more reps you could have done. Big compound lifts sit at 1–2 RIR to keep form safe; isolation moves go to 0–1.</p>`,
    refs: ['refalo2023', 'robinson2024', 'zourdos2016', 'helms2016'],
  },
  {
    programs: ['ppl', 'arnold'],
    title: 'Rest between sets',
    body: `<p>Three-minute rests produced more strength and muscle growth than one-minute rests in trained men. A 2024 meta-analysis found a small benefit to resting longer than 60 seconds, with little extra past about 90.</p>
<p>The rest timer starts automatically when you log a set: 2–3 minutes for heavy compounds, 60–90 seconds for isolation work.</p>`,
    refs: ['schoenfeld2016rest', 'singer2024'],
  },
  {
    programs: ['ppl', 'arnold'],
    title: 'Exercise choice: train muscles stretched',
    body: `<p>Several training studies found more growth when a muscle is loaded at long lengths:</p>
<ul>
<li>Seated leg curls grew the hamstrings more than lying curls (+14% vs +9%).</li>
<li>Overhead triceps extensions grew the triceps about 1.4× more than pushdowns.</li>
<li>Calf raises paused in the stretched position grew the calves more than full or short-range reps.</li>
<li>Partial leg extensions at long quad lengths beat partials at short lengths.</li>
<li>Full squats grew the glutes and adductors more than half squats.</li>
<li>Leg extensions grew the rectus femoris, which squats barely trained.</li>
<li>Incline pressing grew the upper chest more than flat pressing.</li>
</ul>
<p>That's why the plan uses seated leg curls, overhead extensions, incline curls, stretched calf raises and a mix of incline and flat pressing. Note that several of these studies used untrained people.</p>`,
    refs: ['maeo2021', 'maeo2023', 'kassiano2023', 'pedrosa2022', 'kubo2019', 'zabaleta2021', 'chaves2020'],
  },
  {
    programs: ['ppl', 'arnold'],
    title: 'Progression: double progression',
    body: `<p>Adding reps and adding load produced similar growth in trained lifters. Forge uses both:</p>
<ul>
<li>Every exercise has a rep range, like 8–12.</li>
<li>Keep the same weight and add reps each session.</li>
<li>When every set reaches the top of the range, the weight goes up by the smallest jump and you build back from the bottom.</li>
<li>If you fall below the range, the weight drops about 10%.</li>
<li>If you stall for three sessions, Forge suggests a reset or a swap.</li>
</ul>`,
    refs: ['plotkin2022'],
  },
  {
    title: 'Deload every sixth week',
    body: `<p>Every sixth week is lighter: half the sets, same weights, 3–4 reps in reserve. The evidence on deloads is thin. One study found a full week off mid-program didn't reduce growth but modestly cut lower-body strength gains, so Forge reduces work instead of stopping. You can switch auto-deload off in Profile.</p>`,
    refs: ['coleman2024'],
  },
  {
    title: 'Outside the gym',
    body: `<p>Protein's benefit for muscle gain plateaued at about 1.6&nbsp;g per kg of bodyweight per day in a large meta-analysis. For an 80&nbsp;kg (176&nbsp;lb) person that's roughly 130&nbsp;g a day.</p>`,
    refs: ['morton2018'],
  },
  {
    programs: ['kettlebell'],
    title: 'Built for your bells',
    body: `<p>Everything uses your two 36&nbsp;lb bells, the 50&nbsp;lb bell and the floor; split squats also need a couch or chair. Swaps only offer other kettlebell or bodyweight moves. If you buy another bell, add it under <strong>Profile → Your kettlebells</strong> and Forge starts using it.</p>
<p>Hips, core and shoulders work in almost every kettlebell move, so their weekly set counts run above 20. Swings and get-ups count as half sets, because they're practiced well short of failure.</p>`,
    refs: [],
  },
  {
    programs: ['ppl', 'arnold'],
    title: 'Built for a full gym',
    body: `<p>The plan assumes a full-service strength floor: barbells and racks, dumbbells, a Smith machine, cable stations and common plate-loaded and selectorized machines. Every gym's lineup is a little different, so every exercise can be swapped. If something is missing or taken, tap <strong>Swap</strong> during your workout and pick an option that trains the same muscles.</p>`,
    refs: [],
  },
];

export const REFS = {
  lake2012: 'Lake JP, Lauder MA. Kettlebell swing training improves maximal and explosive strength. J Strength Cond Res. 2012;26(8):2228–33.',
  otto2012: 'Otto WH 3rd, Coburn JW, Brown LE, Spiering BA. Effects of weightlifting vs. kettlebell training on vertical jump, strength, and body composition. J Strength Cond Res. 2012;26(5):1199–202.',
  manocchia2013: 'Manocchia P, Spierer DK, Lufkin AK, et al. Transference of kettlebell training to strength, power, and endurance. J Strength Cond Res. 2013;27(2):477–84.',
  falatic2015: 'Falatic JA, Plato PA, Holder C, et al. Effects of kettlebell training on aerobic capacity. J Strength Cond Res. 2015;29(7):1943–7.',
  jay2011: 'Jay K, Frisch D, Hansen K, et al. Kettlebell training for musculoskeletal and cardiovascular health: a randomized controlled trial. Scand J Work Environ Health. 2011;37(3):196–203.',
  meigh2019: 'Meigh NJ, Keogh JWL, Schram B, Hing WA. Kettlebell training in clinical practice: a scoping review. BMC Sports Sci Med Rehabil. 2019;11:19.',
  chen2018: 'Chen HT, Wu HJ, Chen YJ, et al. Effects of 8-week kettlebell training on body composition, muscle strength, pulmonary function, and chronic low-grade inflammation in elderly women with sarcopenia. Exp Gerontol. 2018;112:112–8.',
  morton2016: 'Morton RW, Oikawa SY, Wavell CG, et al. Neither load nor systemic hormones determine resistance training-mediated hypertrophy or strength gains in resistance-trained young men. J Appl Physiol. 2016;121(1):129–38.',
  lasevicius2018: 'Lasevicius T, Ugrinowitsch C, Schoenfeld BJ, et al. Effects of different intensities of resistance training with equated volume load on muscle strength and hypertrophy. Eur J Sport Sci. 2018;18(6):772–80.',
  ramoscampo2024: 'Ramos-Campo DJ, Benito-Peinado PJ, Andreu-Caravaca L, et al. Efficacy of split versus full-body resistance training on strength and muscle growth: a systematic review with meta-analysis. J Strength Cond Res. 2024;38(7):1330–40.',
  paz2017: 'Paz GA, Robbins DW, de Oliveira CG, Bottaro M, Miranda H. Volume load and neuromuscular fatigue during an acute bout of agonist-antagonist paired-set vs. traditional-set training. J Strength Cond Res. 2017;31(10):2777–84.',
  weakley2017: 'Weakley JJS, Till K, Read DB, et al. The effects of traditional, superset, and tri-set resistance training structures on perceived intensity and physiological responses. Eur J Appl Physiol. 2017;117(9):1877–89.',
  zhang2025: 'Zhang X, Weakley J, Li H, Li Z, García-Ramos A. Superset versus traditional resistance training prescriptions: a systematic review and meta-analysis exploring acute and chronic effects on mechanical, metabolic, and perceptual variables. Sports Med. 2025;55(4):953–75.',
  schoenfeld2016freq: 'Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Med. 2016;46(11):1689–97.',
  schoenfeld2019freq: 'Schoenfeld BJ, Grgic J, Krieger J. How many times per week should a muscle be trained to maximize muscle hypertrophy? J Sports Sci. 2019;37(11):1286–95.',
  schoenfeld2017vol: 'Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci. 2017;35(11):1073–82.',
  pelland2025: 'Pelland JC, Remmert JF, Robinson ZP, Hinson SR, Zourdos MC. The resistance training dose response: meta-regressions exploring the effects of weekly volume and frequency on muscle hypertrophy and strength gain. Sports Med. 2026;56(2):481–505 (epub Dec 2025).',
  schoenfeld2017load: 'Schoenfeld BJ, Grgic J, Ogborn D, Krieger JW. Strength and hypertrophy adaptations between low- vs. high-load resistance training. J Strength Cond Res. 2017;31(12):3508–23.',
  refalo2023: 'Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ. Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med. 2023;53(3):649–65.',
  robinson2024: 'Robinson ZP, Pelland JC, Remmert JF, et al. Exploring the dose–response relationship between estimated resistance training proximity to failure, strength gain, and muscle hypertrophy. Sports Med. 2024;54(9):2209–31.',
  zourdos2016: 'Zourdos MC, Klemp A, Dolan C, et al. Novel resistance training–specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res. 2016;30(1):267–75.',
  helms2016: 'Helms ER, Cronin J, Storey A, Zourdos MC. Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training. Strength Cond J. 2016;38(4):42–49.',
  schoenfeld2016rest: 'Schoenfeld BJ, Pope ZK, Benik FM, et al. Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. J Strength Cond Res. 2016;30(7):1805–12.',
  singer2024: 'Singer A, Wolf M, Generoso L, et al. Give it a rest: a systematic review with Bayesian meta-analysis on the effect of inter-set rest interval duration on muscle hypertrophy. Front Sports Act Living. 2024;6:1429789.',
  maeo2021: 'Maeo S, Huang M, Wu Y, et al. Greater hamstrings muscle hypertrophy but similar damage protection after training at long versus short muscle lengths. Med Sci Sports Exerc. 2021;53(4):825–37.',
  maeo2023: 'Maeo S, Wu Y, Huang M, et al. Triceps brachii hypertrophy is substantially greater after elbow extension training performed in the overhead versus neutral arm position. Eur J Sport Sci. 2023;23(7):1240–50.',
  kassiano2023: 'Kassiano W, Costa B, Kunevaliki G, et al. Greater gastrocnemius muscle hypertrophy after partial range of motion training performed at long muscle lengths. J Strength Cond Res. 2023;37(9):1746–53.',
  pedrosa2022: 'Pedrosa GF, Lima FV, Schoenfeld BJ, et al. Partial range of motion training elicits favorable improvements in muscular adaptations when carried out at long muscle lengths. Eur J Sport Sci. 2022;22(8):1250–60.',
  kubo2019: 'Kubo K, Ikebukuro T, Yata H. Effects of squat training with different depths on lower limb muscle volumes. Eur J Appl Physiol. 2019;119(9):1933–42.',
  zabaleta2021: 'Zabaleta-Korta A, Fernández-Peña E, Torres-Unda J, et al. The role of exercise selection in regional muscle hypertrophy: a randomized controlled trial. J Sports Sci. 2021;39(20):2298–2304.',
  chaves2020: 'Chaves SFN, Rocha-Júnior VA, Encarnação IGA, et al. Effects of horizontal and incline bench press on neuromuscular adaptations in untrained young men. Int J Exerc Sci. 2020;13(6):859–72.',
  plotkin2022: 'Plotkin D, Coleman M, Van Every D, et al. Progressive overload without progressing load? The effects of load or repetition progression on muscular adaptations. PeerJ. 2022;10:e14142.',
  coleman2024: 'Coleman M, Burke R, Augustin F, et al. Gaining more from doing less? The effects of a one-week deload period during supervised resistance training on muscular adaptations. PeerJ. 2024;12:e16777.',
  morton2018: 'Morton RW, Murphy KT, McKellar SR, et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med. 2018;52(6):376–84.',
};
