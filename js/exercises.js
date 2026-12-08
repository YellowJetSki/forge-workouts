// Exercise library. Every exercise belongs to a movement "group"; exercises in the
// same group are drop-in swaps for each other. Muscles: primary counts as 1 set,
// secondary as half a set in the weekly volume tracker.

export const MUSCLES = {
  chest: 'Chest',
  frontDelts: 'Front delts',
  sideDelts: 'Side delts',
  rearDelts: 'Rear delts',
  back: 'Back',
  traps: 'Traps',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  adductors: 'Adductors',
  calves: 'Calves',
  abs: 'Abs',
  lowerBack: 'Lower back',
};

// Muscles shown in the weekly volume tracker, in display order.
export const TRACKED_MUSCLES = [
  'chest', 'back', 'sideDelts', 'rearDelts', 'frontDelts', 'biceps', 'triceps',
  'quads', 'hamstrings', 'glutes', 'calves', 'abs',
];

export const GROUPS = {
  press_flat: 'Flat press',
  press_incline: 'Incline press',
  fly: 'Chest fly',
  press_vertical: 'Overhead press',
  lateral: 'Lateral raise',
  triceps_overhead: 'Overhead triceps',
  triceps_pushdown: 'Triceps pushdown',
  vertical_pull: 'Vertical pull',
  row: 'Row',
  lat_iso: 'Lat isolation',
  rear_delt: 'Rear delt',
  curl: 'Curl',
  squat: 'Squat pattern',
  lunge: 'Single-leg',
  quad_iso: 'Quad isolation',
  hinge: 'Hip hinge',
  leg_curl: 'Leg curl',
  glute: 'Glute',
  calf: 'Calf raise',
  abs: 'Core',
  ballistic: 'Kettlebell ballistic',
  kb_complex: 'Kettlebell complex',
};

export const EQUIP = {
  barbell: 'Barbell',
  ez: 'EZ bar',
  dumbbell: 'Dumbbells',
  cable: 'Cable',
  machine: 'Machine',
  plate: 'Plate-loaded',
  smith: 'Smith machine',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
};

export const equipLabel = (e) => (e.kb === 'double' ? 'Two kettlebells' : EQUIP[e.equip]);

// load: 'weight' (log the load), 'bodyweight' (log added load, 0 = bodyweight),
// 'assisted' (log assistance; less is harder). plates: show the plate calculator.
// kb: 'single' | 'double' for kettlebell moves (weight is logged per bell).
// hardness: how much a set counts toward weekly hard sets (ballistic practice = ½).
const x = (id, name, group, equip, primary, secondary, cues, extra = {}) => ({
  id, name, group, equip, primary, secondary, cues, load: 'weight', plates: false, ...extra,
});

export const EXERCISES = [
  // ---------- Flat press ----------
  x('bb_bench', 'Barbell Bench Press', 'press_flat', 'barbell', ['chest'], ['triceps', 'frontDelts'], [
    'Pin your shoulder blades back and down before you unrack.',
    'Lower to your mid/lower chest with forearms vertical.',
    'Feet planted; press the bar back up over your shoulders.',
  ], { plates: true }),
  x('db_bench', 'Dumbbell Bench Press', 'press_flat', 'dumbbell', ['chest'], ['triceps', 'frontDelts'], [
    'Let the dumbbells sink to chest level for a deep stretch.',
    'Elbows roughly 45° from your torso.',
    'Press up and slightly in. Log the weight of one dumbbell.',
  ]),
  x('machine_chest_press', 'Machine Chest Press', 'press_flat', 'machine', ['chest'], ['triceps', 'frontDelts'], [
    'Set the seat so the handles line up with your mid-chest.',
    'Keep your shoulder blades pinned to the pad.',
    'Control the return and get a full stretch every rep.',
  ]),
  x('hs_chest_press', 'Plate-Loaded Chest Press', 'press_flat', 'plate', ['chest'], ['triceps', 'frontDelts'], [
    'Seat height so the handles start at lower-chest level.',
    'Drive through the palms; don\'t let shoulders roll forward.',
    'Log total plates loaded.',
  ]),
  x('smith_bench', 'Smith Machine Bench Press', 'press_flat', 'smith', ['chest'], ['triceps', 'frontDelts'], [
    'Position the bench so the bar touches your lower chest.',
    'Set the safeties just below chest height so you can push hard alone.',
    'Same setup as barbell: shoulder blades back, feet planted.',
  ]),
  x('dips', 'Dips', 'press_flat', 'bodyweight', ['chest', 'triceps'], ['frontDelts'], [
    'Lean forward slightly to bias the chest.',
    'Lower until shoulders dip just below the elbows.',
    'Log added weight; 0 means bodyweight.',
  ], { load: 'bodyweight' }),
  x('pushup', 'Push-Up', 'press_flat', 'bodyweight', ['chest'], ['triceps', 'frontDelts', 'abs'], [
    'Body in one straight line, glutes squeezed.',
    'Lower until your chest is an inch off the floor.',
    'Add a plate on your back once 20 reps is easy.',
  ], { load: 'bodyweight' }),

  // ---------- Incline press ----------
  x('incline_db_press', 'Incline Dumbbell Press', 'press_incline', 'dumbbell', ['chest'], ['frontDelts', 'triceps'], [
    'Bench at about 30°; steeper shifts work to the shoulders.',
    'Lower until the dumbbells are level with your upper chest.',
    'Drive up and slightly together. Log one dumbbell.',
  ]),
  x('incline_bb_press', 'Incline Barbell Press', 'press_incline', 'barbell', ['chest'], ['frontDelts', 'triceps'], [
    'Bench at about 30°.',
    'Touch the bar to your upper chest, just below the collarbones.',
    'Keep wrists stacked over elbows.',
  ], { plates: true }),
  x('smith_incline', 'Smith Machine Incline Press', 'press_incline', 'smith', ['chest'], ['frontDelts', 'triceps'], [
    'Bench at about 30° so the bar lands on your upper chest.',
    'Set the safeties: you can take sets close to failure without a spotter.',
    'Brief pause at the bottom, no bouncing.',
  ]),
  x('incline_machine_press', 'Incline Machine Press', 'press_incline', 'plate', ['chest'], ['frontDelts', 'triceps'], [
    'Seat low enough that handles start at upper-chest height.',
    'Shoulder blades stay pinned to the pad.',
    'Full stretch at the bottom, smooth press up.',
  ]),

  // ---------- Fly ----------
  x('cable_fly', 'Cable Fly', 'fly', 'cable', ['chest'], ['frontDelts'], [
    'Pulleys around shoulder height, a soft bend in the elbows.',
    'Open wide until you feel a stretch across the chest.',
    'Bring the handles together in a hugging arc.',
  ]),
  x('pec_deck', 'Pec Deck', 'fly', 'machine', ['chest'], ['frontDelts'], [
    'Handles at chest height, elbows slightly bent.',
    'Let the arms open back to a comfortable stretch.',
    'Squeeze together, pause briefly, return slowly.',
  ]),
  x('db_fly', 'Dumbbell Fly', 'fly', 'dumbbell', ['chest'], ['frontDelts'], [
    'Slight elbow bend locked in the whole set.',
    'Lower out wide until the chest is stretched, not the shoulders.',
    'Think "hug a barrel" on the way up.',
  ]),
  x('low_high_fly', 'Low-to-High Cable Fly', 'fly', 'cable', ['chest'], ['frontDelts'], [
    'Pulleys at the lowest setting.',
    'Sweep up and in to chin height to bias the upper chest.',
    'Control the stretch on the way down.',
  ]),

  // ---------- Overhead press ----------
  x('seated_db_ohp', 'Seated Dumbbell Shoulder Press', 'press_vertical', 'dumbbell', ['frontDelts'], ['sideDelts', 'triceps'], [
    'Bench nearly upright, around 80°.',
    'Lower until the dumbbells reach ear-to-chin height.',
    'Press without arching off the pad. Log one dumbbell.',
  ]),
  x('bb_ohp', 'Standing Overhead Press', 'press_vertical', 'barbell', ['frontDelts'], ['sideDelts', 'triceps', 'abs'], [
    'Squeeze glutes and brace hard; no leaning back.',
    'Bar starts on the front of the shoulders.',
    'Push your head "through the window" once the bar clears your forehead.',
  ], { plates: true }),
  x('machine_shoulder_press', 'Machine Shoulder Press', 'press_vertical', 'machine', ['frontDelts'], ['sideDelts', 'triceps'], [
    'Seat height so handles start at shoulder level.',
    'Back flat against the pad.',
    'Lower all the way; don\'t cut the range short.',
  ]),
  x('smith_ohp', 'Smith Machine Shoulder Press', 'press_vertical', 'smith', ['frontDelts'], ['sideDelts', 'triceps'], [
    'Bench upright, bar path just in front of your face.',
    'Lower to chin level.',
    'Safeties let you push closer to failure alone.',
  ]),
  x('arnold_press', 'Arnold Press', 'press_vertical', 'dumbbell', ['frontDelts'], ['sideDelts', 'triceps'], [
    'Start palms-in at chin height.',
    'Rotate palms forward as you press up.',
    'Reverse the rotation on the way down.',
  ]),

  // ---------- Lateral raise ----------
  x('cable_lateral', 'Cable Lateral Raise', 'lateral', 'cable', ['sideDelts'], [], [
    'Pulley at the lowest setting, cable running behind your body.',
    'Lead with the elbow and raise to shoulder height.',
    'Lower slowly; the cable keeps tension where dumbbells go slack.',
  ]),
  x('db_lateral', 'Dumbbell Lateral Raise', 'lateral', 'dumbbell', ['sideDelts'], [], [
    'Slight forward lean, dumbbells just in front of your thighs.',
    'Raise out to the sides to shoulder height.',
    'Strict and controlled; swinging shifts the work to your traps.',
  ]),
  x('machine_lateral', 'Machine Lateral Raise', 'lateral', 'machine', ['sideDelts'], [], [
    'Pivot lined up with your shoulder joint.',
    'Push the pads out with your elbows, not your hands.',
    'Pause at the top, lower under control.',
  ]),
  x('lean_away_lateral', 'Lean-Away Lateral Raise', 'lateral', 'dumbbell', ['sideDelts'], [], [
    'Hold a post and lean away so the working arm starts across your body.',
    'Raise to shoulder height; the lean loads the stretched position.',
    'One arm at a time.',
  ]),
  x('cable_y_raise', 'Cable Y-Raise', 'lateral', 'cable', ['sideDelts'], ['rearDelts', 'traps'], [
    'Cross the cables from two low pulleys.',
    'Raise up and out into a "Y" shape.',
    'Keep the weight light and the motion smooth.',
  ]),

  // ---------- Overhead triceps ----------
  x('cable_oh_ext', 'Overhead Cable Triceps Extension', 'triceps_overhead', 'cable', ['triceps'], [], [
    'Face away from the pulley with the rope behind your head.',
    'Let elbows travel up and forward for a deep stretch.',
    'Extend fully; upper arms stay still.',
  ]),
  x('db_oh_ext', 'Overhead Dumbbell Extension', 'triceps_overhead', 'dumbbell', ['triceps'], [], [
    'Hold one dumbbell with both hands overhead.',
    'Lower behind your head as far as is comfortable.',
    'Elbows pointing forward, not flared out.',
  ]),
  x('ez_skull', 'EZ-Bar Skull Crusher', 'triceps_overhead', 'ez', ['triceps'], [], [
    'Lower the bar behind your head (not to your forehead) for more stretch.',
    'Upper arms angled slightly back.',
    'Keep elbows from flaring.',
  ]),

  // ---------- Triceps pushdown ----------
  x('rope_pushdown', 'Rope Pushdown', 'triceps_pushdown', 'cable', ['triceps'], [], [
    'Elbows pinned to your sides.',
    'Spread the rope apart at the bottom.',
    'Let forearms rise just past parallel before the next rep.',
  ]),
  x('bar_pushdown', 'Straight-Bar Pushdown', 'triceps_pushdown', 'cable', ['triceps'], [], [
    'Overhand grip, elbows tucked.',
    'Lock out fully at the bottom.',
    'Don\'t lean over the bar to cheat.',
  ]),
  x('single_arm_pushdown', 'Single-Arm Cable Pushdown', 'triceps_pushdown', 'cable', ['triceps'], [], [
    'Use a handle or no attachment, one arm at a time.',
    'Elbow fixed at your side.',
    'Squeeze at lockout.',
  ]),
  x('close_grip_bench', 'Close-Grip Bench Press', 'triceps_pushdown', 'barbell', ['triceps'], ['chest', 'frontDelts'], [
    'Hands about shoulder-width.',
    'Elbows tucked close as you lower to the lower chest.',
    'Press straight up.',
  ], { plates: true }),
  x('dip_machine', 'Seated Dip Machine', 'triceps_pushdown', 'machine', ['triceps'], ['chest'], [
    'Sit tall, handles beside your hips.',
    'Press down to full lockout.',
    'Let the handles rise to a good stretch.',
  ]),

  // ---------- Vertical pull ----------
  x('lat_pulldown', 'Lat Pulldown', 'vertical_pull', 'cable', ['back'], ['biceps', 'rearDelts'], [
    'Grip just outside shoulder width, thighs locked under the pad.',
    'Pull your elbows down toward your back pockets.',
    'Let the bar rise all the way for a full lat stretch.',
  ]),
  x('neutral_pulldown', 'Neutral-Grip Pulldown', 'vertical_pull', 'cable', ['back'], ['biceps', 'rearDelts'], [
    'Use the close or wide neutral-grip handle.',
    'Lean back slightly and pull to your upper chest.',
    'Full stretch overhead every rep.',
  ]),
  x('pullup', 'Pull-Up', 'vertical_pull', 'bodyweight', ['back'], ['biceps', 'rearDelts'], [
    'Start each rep from a dead hang.',
    'Drive elbows down until your chin clears the bar.',
    'Log added weight; 0 means bodyweight.',
  ], { load: 'bodyweight' }),
  x('chinup', 'Chin-Up', 'vertical_pull', 'bodyweight', ['back', 'biceps'], ['rearDelts'], [
    'Palms facing you, shoulder-width.',
    'Pull until your chin clears the bar.',
    'Log added weight; 0 means bodyweight.',
  ], { load: 'bodyweight' }),
  x('assisted_pullup', 'Assisted Pull-Up', 'vertical_pull', 'machine', ['back'], ['biceps', 'rearDelts'], [
    'Log the assistance weight; lower numbers mean harder.',
    'Full hang at the bottom, chin over the bar at the top.',
    'Forge counts dropping assistance as progress.',
  ], { load: 'assisted' }),
  x('machine_pulldown', 'Plate-Loaded Pulldown', 'vertical_pull', 'plate', ['back'], ['biceps', 'rearDelts'], [
    'Thighs locked under the pads.',
    'Drive elbows down and back.',
    'Control the stretch at the top.',
  ]),
  x('single_arm_pulldown', 'Single-Arm Cable Pulldown', 'vertical_pull', 'cable', ['back'], ['biceps'], [
    'Kneel or sit under a high pulley, one handle.',
    'Pull the elbow down to your side.',
    'Reach up and slightly across for the stretch.',
  ]),

  // ---------- Row ----------
  x('cs_tbar_row', 'Chest-Supported T-Bar Row', 'row', 'plate', ['back'], ['rearDelts', 'biceps'], [
    'Chest glued to the pad; no heaving.',
    'Pull the handles toward your lower ribs.',
    'Reach forward at the bottom to stretch the upper back.',
  ]),
  x('bb_row', 'Barbell Row', 'row', 'barbell', ['back'], ['rearDelts', 'biceps', 'lowerBack'], [
    'Hinge to about 45° and brace hard.',
    'Pull the bar to your belly button.',
    'Torso angle stays fixed; no standing up into it.',
  ], { plates: true }),
  x('seated_cable_row', 'Seated Cable Row', 'row', 'cable', ['back'], ['rearDelts', 'biceps'], [
    'Sit tall and let the weight pull your shoulders forward for a stretch.',
    'Row to your stomach, squeezing the shoulder blades together.',
    'Keep torso swing minimal.',
  ]),
  x('db_row', 'One-Arm Dumbbell Row', 'row', 'dumbbell', ['back'], ['rearDelts', 'biceps'], [
    'Knee and hand on the bench, back flat.',
    'Pull the dumbbell toward your hip, not your shoulder.',
    'Let it hang long at the bottom.',
  ]),
  x('machine_row', 'Machine Row', 'row', 'machine', ['back'], ['rearDelts', 'biceps'], [
    'Chest against the pad, seat set so handles are at mid-chest.',
    'Pull elbows back past your torso.',
    'Let the shoulder blades spread at the front.',
  ]),
  x('cs_db_row', 'Chest-Supported Dumbbell Row', 'row', 'dumbbell', ['back'], ['rearDelts', 'biceps'], [
    'Lie face-down on a bench set to about 30°.',
    'Row both dumbbells toward your hips.',
    'Full hang at the bottom.',
  ]),

  // ---------- Lat isolation ----------
  x('straight_arm_pulldown', 'Straight-Arm Pulldown', 'lat_iso', 'cable', ['back'], [], [
    'Hinge slightly with arms nearly straight.',
    'Sweep the bar or rope down to your thighs with your lats.',
    'Let it rise overhead for a full stretch.',
  ]),
  x('db_pullover', 'Dumbbell Pullover', 'lat_iso', 'dumbbell', ['back'], ['chest'], [
    'Lie across or along a bench, one dumbbell held overhead.',
    'Lower behind your head with a soft elbow bend.',
    'Pull back over your chest using your lats.',
  ]),
  x('machine_pullover', 'Pullover Machine', 'lat_iso', 'machine', ['back'], [], [
    'Elbows on the pads, pivot aligned with your shoulder.',
    'Drive the elbows down to your sides.',
    'Return slowly to a full stretch.',
  ]),

  // ---------- Rear delt ----------
  x('reverse_pec_deck', 'Reverse Pec Deck', 'rear_delt', 'machine', ['rearDelts'], ['traps'], [
    'Chest on the pad, handles at shoulder height.',
    'Sweep the arms back in a wide arc.',
    'Stop when arms line up with your body.',
  ]),
  x('face_pull', 'Face Pull', 'rear_delt', 'cable', ['rearDelts'], ['traps'], [
    'Rope set at upper-chest to face height.',
    'Pull toward your forehead, splitting the rope, elbows high.',
    'Finish with knuckles pointing behind you.',
  ]),
  x('cable_rear_fly', 'Cable Rear Delt Fly', 'rear_delt', 'cable', ['rearDelts'], ['traps'], [
    'Cross the cables at shoulder height, no handles needed.',
    'Pull out and back in a wide arc.',
    'Keep the elbows soft and fixed.',
  ]),
  x('db_rear_fly', 'Bent-Over Reverse Fly', 'rear_delt', 'dumbbell', ['rearDelts'], ['traps'], [
    'Hinge forward until your torso is near parallel.',
    'Raise the dumbbells out wide, pinkies leading.',
    'Light weight, no swinging.',
  ]),

  // ---------- Curl ----------
  x('ez_curl', 'EZ-Bar Curl', 'curl', 'ez', ['biceps'], ['forearms'], [
    'Elbows by your sides, no hip swing.',
    'Squeeze at the top, lower over 2–3 seconds.',
    'Full extension at the bottom.',
  ]),
  x('bb_curl', 'Barbell Curl', 'curl', 'barbell', ['biceps'], ['forearms'], [
    'Shoulder-width grip.',
    'Curl without the elbows drifting forward.',
    'Control the way down.',
  ]),
  x('incline_db_curl', 'Incline Dumbbell Curl', 'curl', 'dumbbell', ['biceps'], ['forearms'], [
    'Bench at 45–60°, arms hanging straight down behind you.',
    'Curl without letting the elbows drift forward.',
    'Lower slowly into the stretch.',
  ]),
  x('bayesian_curl', 'Bayesian Cable Curl', 'curl', 'cable', ['biceps'], ['forearms'], [
    'Face away from a low pulley, arm trailing behind you.',
    'Curl forward while keeping the elbow back.',
    'One arm at a time; log the weight per arm.',
  ]),
  x('preacher_curl', 'Preacher Curl', 'curl', 'ez', ['biceps'], ['forearms'], [
    'Armpits snug against the top of the pad.',
    'Lower until the arm is almost straight.',
    'No bouncing at the bottom.',
  ]),
  x('db_curl', 'Dumbbell Curl', 'curl', 'dumbbell', ['biceps'], ['forearms'], [
    'Palms up, elbows still.',
    'Alternate or curl together.',
    'Lower all the way.',
  ]),
  x('cable_curl', 'Cable Curl', 'curl', 'cable', ['biceps'], ['forearms'], [
    'Straight or EZ attachment on a low pulley.',
    'Step back slightly so tension stays on at the bottom.',
    'Squeeze at the top.',
  ]),
  x('hammer_curl', 'Hammer Curl', 'curl', 'dumbbell', ['biceps', 'forearms'], [], [
    'Neutral, thumbs-up grip.',
    'Curl straight up or across toward the opposite shoulder.',
    'Builds the brachialis for thicker-looking arms.',
  ]),
  x('rope_hammer_curl', 'Rope Hammer Curl', 'curl', 'cable', ['biceps', 'forearms'], [], [
    'Rope on a low pulley, thumbs up.',
    'Elbows pinned at your sides.',
    'Slow lowering.',
  ]),

  // ---------- Squat pattern ----------
  x('back_squat', 'Barbell Back Squat', 'squat', 'barbell', ['quads', 'glutes'], ['adductors', 'lowerBack'], [
    'Bar on your upper traps; brace before every rep.',
    'Sit down between your heels, hip crease below the knee if mobility allows.',
    'Knees track over toes; drive up through the whole foot.',
  ], { plates: true }),
  x('front_squat', 'Front Squat', 'squat', 'barbell', ['quads'], ['glutes', 'adductors', 'abs'], [
    'Bar resting on the front delts, elbows high.',
    'Stay upright and sit straight down.',
    'Drive elbows up out of the hole.',
  ], { plates: true }),
  x('hack_squat', 'Hack Squat', 'squat', 'plate', ['quads'], ['glutes', 'adductors'], [
    'Feet shoulder-width, mid-platform.',
    'Go as deep as you can with hips staying on the pad.',
    'Keep tension at the top; don\'t slam the lockout.',
  ]),
  x('smith_squat', 'Smith Machine Squat', 'squat', 'smith', ['quads', 'glutes'], ['adductors'], [
    'Feet slightly in front of the bar.',
    'Sit down deep, chest up.',
    'Safeties let you push hard alone.',
  ]),
  x('leg_press', 'Leg Press', 'squat', 'plate', ['quads'], ['glutes', 'adductors'], [
    'Feet mid-platform, shoulder-width.',
    'Lower until knees come toward your chest without your lower back peeling off the pad.',
    'Press through mid-foot; don\'t lock the knees hard.',
  ]),
  x('pendulum_squat', 'Pendulum Squat', 'squat', 'plate', ['quads'], ['glutes'], [
    'Shoulders under the pads, feet mid-platform.',
    'Sink as deep as possible.',
    'Smooth tempo, no bouncing.',
  ]),
  x('goblet_squat', 'Goblet Squat', 'squat', 'dumbbell', ['quads', 'glutes'], ['adductors', 'abs'], [
    'Hold one dumbbell vertically at your chest.',
    'Elbows inside the knees at the bottom.',
    'Stay tall throughout.',
  ]),

  // ---------- Single-leg ----------
  x('bss', 'Bulgarian Split Squat', 'lunge', 'dumbbell', ['quads', 'glutes'], ['adductors'], [
    'Rear foot on the bench, front foot far enough forward to sink straight down.',
    'Lower until your back knee nearly touches the floor.',
    'Log one dumbbell; reps are per leg.',
  ]),
  x('walking_lunge', 'Walking Lunge', 'lunge', 'dumbbell', ['quads', 'glutes'], ['adductors'], [
    'Long strides, torso upright.',
    'Back knee kisses the floor.',
    'Reps are per leg.',
  ]),
  x('reverse_lunge', 'Reverse Lunge', 'lunge', 'dumbbell', ['quads', 'glutes'], ['adductors'], [
    'Step back and sink straight down.',
    'Drive up through the front heel.',
    'Reps are per leg.',
  ]),
  x('smith_split_squat', 'Smith Machine Split Squat', 'lunge', 'smith', ['quads', 'glutes'], ['adductors'], [
    'Staggered stance under the bar.',
    'Drop the back knee straight down.',
    'Reps are per leg.',
  ]),
  x('step_up', 'Dumbbell Step-Up', 'lunge', 'dumbbell', ['quads', 'glutes'], [], [
    'Box at knee height.',
    'Push through the top foot; minimal push from the back leg.',
    'Reps are per leg.',
  ]),

  // ---------- Quad isolation ----------
  x('leg_extension', 'Leg Extension', 'quad_iso', 'machine', ['quads'], [], [
    'Knee lined up with the machine pivot, pad on the lower shin.',
    'Lean back slightly to stretch the rectus femoris.',
    'Squeeze hard at the top, lower slowly.',
  ]),
  x('single_leg_extension', 'Single-Leg Extension', 'quad_iso', 'machine', ['quads'], [], [
    'One leg at a time to fix imbalances.',
    'Full lockout, slow lowering.',
    'Reps are per leg.',
  ]),
  x('sissy_squat', 'Sissy Squat', 'quad_iso', 'bodyweight', ['quads'], [], [
    'Hold a support, rise onto your toes.',
    'Lean back as the knees travel forward.',
    'Log added weight; 0 means bodyweight.',
  ], { load: 'bodyweight' }),

  // ---------- Hinge ----------
  x('rdl', 'Romanian Deadlift', 'hinge', 'barbell', ['hamstrings', 'glutes'], ['lowerBack', 'forearms'], [
    'Soft knees; push hips back as the bar slides down your thighs.',
    'Lower until you feel a deep hamstring stretch, usually mid-shin.',
    'Back stays flat; stand up by driving the hips forward.',
  ], { plates: true }),
  x('db_rdl', 'Dumbbell Romanian Deadlift', 'hinge', 'dumbbell', ['hamstrings', 'glutes'], ['lowerBack'], [
    'Dumbbells slide down the front of your thighs.',
    'Hips back until the hamstrings are stretched.',
    'Log one dumbbell.',
  ]),
  x('deadlift', 'Deadlift', 'hinge', 'barbell', ['hamstrings', 'glutes', 'back'], ['quads', 'lowerBack', 'forearms'], [
    'Bar over mid-foot, shins touching it.',
    'Pull the slack out, brace, then push the floor away.',
    'Lock out with glutes, not by leaning back.',
  ], { plates: true }),
  x('back_extension', '45° Back Extension', 'hinge', 'bodyweight', ['glutes', 'hamstrings'], ['lowerBack'], [
    'Pad just below your hip bones.',
    'Lower with a flat back, rise until your body is straight; no hyperextending.',
    'Hug a plate for load and log it as added weight.',
  ], { load: 'bodyweight' }),
  x('good_morning', 'Good Morning', 'hinge', 'barbell', ['hamstrings', 'glutes'], ['lowerBack'], [
    'Bar on upper back, soft knees.',
    'Hinge until your torso is near parallel.',
    'Start light; this one humbles everyone.',
  ], { plates: true }),
  x('cable_pull_through', 'Cable Pull-Through', 'hinge', 'cable', ['glutes', 'hamstrings'], [], [
    'Rope between your legs from a low pulley.',
    'Hinge back, then snap the hips forward.',
    'Squeeze glutes at the top.',
  ]),

  // ---------- Leg curl ----------
  x('seated_leg_curl', 'Seated Leg Curl', 'leg_curl', 'machine', ['hamstrings'], [], [
    'Lock the thigh pad down tight.',
    'Lean your torso forward slightly for more hamstring stretch.',
    'Curl fully, control the return.',
  ]),
  x('lying_leg_curl', 'Lying Leg Curl', 'leg_curl', 'machine', ['hamstrings'], [], [
    'Hips pressed into the pad.',
    'Curl the pad toward your glutes.',
    'Slow lowering.',
  ]),
  x('standing_leg_curl', 'Standing Single-Leg Curl', 'leg_curl', 'machine', ['hamstrings'], [], [
    'Hips square, torso still.',
    'Curl fully. Reps are per leg.',
    'Control the stretch at the bottom.',
  ]),
  x('nordic_curl', 'Nordic Curl', 'leg_curl', 'bodyweight', ['hamstrings'], [], [
    'Anchor your heels and lower your body forward as slowly as you can.',
    'Catch yourself with your hands, push back up.',
    'Log added weight; 0 means bodyweight.',
  ], { load: 'bodyweight' }),

  // ---------- Glute ----------
  x('hip_thrust', 'Barbell Hip Thrust', 'glute', 'barbell', ['glutes'], ['hamstrings'], [
    'Upper back on the bench edge, bar padded over your hips.',
    'Chin tucked, ribs down; drive through your heels.',
    'Pause 1 second at the top with glutes squeezed.',
  ], { plates: true }),
  x('machine_hip_thrust', 'Hip Thrust Machine', 'glute', 'plate', ['glutes'], ['hamstrings'], [
    'Belt or pad across the hips.',
    'Drive up to full hip extension.',
    'Pause at the top.',
  ]),
  x('smith_hip_thrust', 'Smith Machine Hip Thrust', 'glute', 'smith', ['glutes'], ['hamstrings'], [
    'Bench perpendicular to the bar, bar padded over hips.',
    'Drive up, pause, lower under control.',
    'Easy to set up alone.',
  ]),
  x('cable_kickback', 'Cable Glute Kickback', 'glute', 'cable', ['glutes'], [], [
    'Ankle strap on a low pulley.',
    'Kick back and slightly out, squeezing the glute.',
    'Reps are per leg.',
  ]),
  x('hip_abduction', 'Hip Abduction Machine', 'glute', 'machine', ['glutes'], [], [
    'Lean forward slightly to bias the upper glutes.',
    'Push the pads out and pause.',
    'Control the return.',
  ]),

  // ---------- Calves ----------
  x('standing_calf', 'Standing Calf Raise', 'calf', 'machine', ['calves'], [], [
    'Lower until your heels are well below the platform.',
    'Pause 1–2 seconds in the bottom stretch; no bouncing.',
    'Rise as high as you can onto the big toe.',
  ]),
  x('seated_calf', 'Seated Calf Raise', 'calf', 'plate', ['calves'], [], [
    'Pad snug on the lower thighs.',
    'Deep stretch at the bottom with a pause.',
    'Bent knees bias the soleus.',
  ]),
  x('leg_press_calf', 'Leg Press Calf Raise', 'calf', 'plate', ['calves'], [], [
    'Balls of your feet on the bottom edge of the platform.',
    'Let the heels drop for a full stretch.',
    'Keep knees straight but not locked.',
  ]),
  x('smith_calf', 'Smith Machine Calf Raise', 'calf', 'smith', ['calves'], [], [
    'Stand on a plate or step under the bar.',
    'Full stretch, pause, rise high.',
    'No bouncing.',
  ]),
  x('single_leg_calf', 'Single-Leg Dumbbell Calf Raise', 'calf', 'dumbbell', ['calves'], [], [
    'One foot on a step, dumbbell in the same-side hand.',
    'Pause in the stretch.',
    'Reps are per leg.',
  ]),

  // ---------- Core ----------
  x('cable_crunch', 'Cable Crunch', 'abs', 'cable', ['abs'], [], [
    'Kneel facing the stack, rope beside your head.',
    'Curl your ribcage toward your pelvis; hips stay still.',
    'Exhale hard at the bottom.',
  ]),
  x('hanging_leg_raise', 'Hanging Leg Raise', 'abs', 'bodyweight', ['abs'], [], [
    'Dead hang, then curl your pelvis up as the legs rise.',
    'No swinging.',
    'Bend the knees to make it easier.',
  ], { load: 'bodyweight' }),
  x('captains_chair', "Captain's Chair Knee Raise", 'abs', 'bodyweight', ['abs'], [], [
    'Back against the pad, forearms on the rests.',
    'Raise the knees and tilt the pelvis up.',
    'Lower slowly.',
  ], { load: 'bodyweight' }),
  x('ab_wheel', 'Ab Wheel Rollout', 'abs', 'bodyweight', ['abs'], [], [
    'Start on your knees.',
    'Roll out with a flat back, ribs tucked.',
    'Pull back with your abs, not your hips.',
  ], { load: 'bodyweight' }),
  x('machine_crunch', 'Ab Crunch Machine', 'abs', 'machine', ['abs'], [], [
    'Curl forward through the spine.',
    'Squeeze, then return slowly.',
    'Don\'t yank with the arms.',
  ]),
  x('decline_crunch', 'Decline Crunch', 'abs', 'bodyweight', ['abs'], [], [
    'Feet hooked on a decline bench.',
    'Curl up, don\'t sit up.',
    'Hold a plate to your chest for load.',
  ], { load: 'bodyweight' }),

  // ================================================================ kettlebell
  // ---------- Ballistics ----------
  x('kb_swing_2h', 'Two-Hand Kettlebell Swing', 'ballistic', 'kettlebell', ['glutes', 'hamstrings'], ['back', 'lowerBack', 'forearms'], [
    'Hike the bell back high between your thighs, like a football snap.',
    'Snap your hips forward and squeeze your glutes; your arms only guide the bell to chest height.',
    'Let the bell float, then hinge as it drops. Don\'t squat it.',
  ], { kb: 'single', kbStart: 'heavy', hardness: 0.5 }),
  x('kb_swing_1h', 'One-Arm Kettlebell Swing', 'ballistic', 'kettlebell', ['glutes', 'hamstrings'], ['back', 'abs', 'forearms'], [
    'Same hip snap as the two-hand swing, shoulder packed down.',
    'Resist the twist: keep shoulders and hips square.',
    'Switch hands each set and log every rep in the set.',
  ], { kb: 'single', hardness: 0.5, kbMix: true }),
  x('kb_snatch', 'Kettlebell Snatch', 'ballistic', 'kettlebell', ['glutes', 'hamstrings'], ['back', 'traps', 'frontDelts', 'forearms'], [
    'Hike like a swing, then pull the bell close and punch through overhead.',
    'Lock out with the bell resting on the back of your forearm, no flipping.',
    'Learn it with the lighter bell. Reps are per arm.',
  ], { kb: 'single', hardness: 0.5 }),
  x('kb_double_clean', 'Double Kettlebell Clean', 'ballistic', 'kettlebell', ['glutes', 'hamstrings'], ['back', 'traps', 'forearms'], [
    'Hike both bells back between your legs.',
    'Drive the hips and keep your elbows close so the bells roll onto your forearms.',
    'Catch in the rack with soft knees, no banging.',
  ], { kb: 'double', hardness: 0.5 }),

  // ---------- Complex ----------
  x('kb_abc', 'Armor Building Complex', 'kb_complex', 'kettlebell', ['quads'], ['glutes', 'frontDelts', 'hamstrings', 'triceps', 'back', 'abs'], [
    'One rep is 2 double cleans, 1 double press and 3 double front squats.',
    'Clean, clean, press, then squat three times straight from the rack.',
    'Breathe in the rack between moves; end the set when form slips.',
  ], { kb: 'double' }),

  // ---------- Press ----------
  x('kb_double_press', 'Double Kettlebell Press', 'press_vertical', 'kettlebell', ['frontDelts'], ['triceps', 'sideDelts', 'abs'], [
    'Start in the rack: forearms vertical, glutes and abs tight.',
    'Press both bells up and slightly out, biceps finishing by your ears.',
    'Pull them back down to the rack under control.',
  ], { kb: 'double' }),
  x('kb_double_cp', 'Double Kettlebell Clean & Press', 'press_vertical', 'kettlebell', ['frontDelts'], ['triceps', 'sideDelts', 'glutes', 'hamstrings', 'abs'], [
    'Clean both bells to the rack every rep.',
    'Press to a full lockout, lower to the rack, then drop straight into the next clean.',
    'End the set before you have to grind a rep.',
  ], { kb: 'double' }),
  x('kb_press_1h', 'One-Arm Kettlebell Press', 'press_vertical', 'kettlebell', ['frontDelts'], ['triceps', 'sideDelts', 'abs'], [
    'Clean the bell to the rack and squeeze your free fist.',
    'Press to a full lockout without leaning back.',
    'Reps are per arm.',
  ], { kb: 'single' }),
  x('kb_floor_press', 'Double Kettlebell Floor Press', 'press_flat', 'kettlebell', ['chest', 'triceps'], ['frontDelts'], [
    'Lie on the floor; upper arms rest on the floor at the bottom.',
    'Pause with elbows down, then press both bells up.',
    'Wrists straight, elbows about 45° from your sides.',
  ], { kb: 'double' }),
  x('kb_pushup', 'Push-Up on Kettlebells', 'press_flat', 'kettlebell', ['chest'], ['triceps', 'frontDelts', 'abs'], [
    'Hands on two bells for a deeper stretch than floor push-ups.',
    'Lower until your chest dips between the handles.',
    'Too easy? Take 3 seconds to lower. Log 0 unless you add weight.',
  ], { load: 'bodyweight' }),

  // ---------- Squat & single-leg ----------
  x('kb_double_front_squat', 'Double Kettlebell Front Squat', 'squat', 'kettlebell', ['quads', 'glutes'], ['adductors', 'abs', 'back'], [
    'Bells in the rack, elbows tucked against your ribs.',
    'Sit down between your heels, chest tall, as deep as you can own.',
    'Drive up through the whole foot; don\'t let the bells pull you forward.',
  ], { kb: 'double' }),
  x('kb_goblet_squat', 'Kettlebell Goblet Squat', 'squat', 'kettlebell', ['quads', 'glutes'], ['adductors', 'abs'], [
    'Hold the bell by the horns at your chest.',
    'Elbows inside your knees at the bottom; pause for a beat.',
    'Heels on a plate or book shifts more work to the quads.',
  ], { kb: 'single', kbStart: 'heavy' }),
  x('kb_reverse_lunge', 'Double Kettlebell Reverse Lunge', 'lunge', 'kettlebell', ['quads', 'glutes'], ['adductors'], [
    'Bells in the rack or hanging at your sides.',
    'Step back and drop the back knee straight down.',
    'Reps are per leg.',
  ], { kb: 'double' }),
  x('kb_bss', 'Kettlebell Bulgarian Split Squat', 'lunge', 'kettlebell', ['quads', 'glutes'], ['adductors'], [
    'Rear foot on a couch, chair or bench; bells at your sides.',
    'Sink straight down until the back knee nearly touches.',
    'Reps are per leg.',
  ], { kb: 'double' }),
  x('kb_calf', 'Single-Leg Kettlebell Calf Raise', 'calf', 'kettlebell', ['calves'], [], [
    'Stand on a step, bell in the same-side hand, other hand on a wall.',
    'Lower the heel deep and pause in the stretch.',
    'Reps are per leg.',
  ], { kb: 'single', kbStart: 'heavy' }),

  // ---------- Hinge ----------
  x('kb_double_rdl', 'Double Kettlebell Romanian Deadlift', 'hinge', 'kettlebell', ['hamstrings', 'glutes'], ['lowerBack', 'forearms'], [
    'Bells in front of your thighs, soft knees.',
    'Push your hips back until the hamstrings are deeply stretched.',
    'A slow 3-second lowering makes light bells count.',
  ], { kb: 'double' }),
  x('kb_sl_rdl', 'Single-Leg Kettlebell RDL', 'hinge', 'kettlebell', ['hamstrings', 'glutes'], ['lowerBack', 'abs'], [
    'Bell in the hand opposite the working leg.',
    'Hinge on one leg, back leg reaching long behind you.',
    'Reps are per leg.',
  ], { kb: 'single' }),

  // ---------- Pull ----------
  x('kb_double_row', 'Double Kettlebell Bent-Over Row', 'row', 'kettlebell', ['back'], ['rearDelts', 'biceps', 'lowerBack'], [
    'Hinge to about 45° with a flat back, bells hanging.',
    'Row both bells to your lower ribs.',
    'Let them hang long at the bottom for a stretch.',
  ], { kb: 'double' }),
  x('kb_row_1h', 'One-Arm Kettlebell Row', 'row', 'kettlebell', ['back'], ['rearDelts', 'biceps'], [
    'Free hand on a chair or your knee, back flat.',
    'Pull the bell toward your hip.',
    'Reps are per arm.',
  ], { kb: 'single', kbStart: 'heavy' }),
  x('kb_gorilla_row', 'Kettlebell Gorilla Row', 'row', 'kettlebell', ['back'], ['rearDelts', 'biceps', 'abs'], [
    'Wide stance, hinged low, a bell between your feet on each side.',
    'Row one bell while pressing the other into the floor, then switch.',
    'Reps are per arm.',
  ], { kb: 'double' }),
  x('kb_rear_row', 'Kettlebell Rear Delt Row', 'rear_delt', 'kettlebell', ['rearDelts'], ['back', 'traps'], [
    'Hinge forward, bell in one hand, arm hanging.',
    'Row toward your upper chest with the elbow flared wide.',
    'Squeeze the back of the shoulder; reps are per arm.',
  ], { kb: 'single' }),
  x('kb_pullover', 'Kettlebell Pullover', 'lat_iso', 'kettlebell', ['back'], ['chest'], [
    'Lie on the floor holding the bell by the horns over your chest.',
    'Lower it behind your head with soft elbows until your lats stretch.',
    'Pull it back over your chest.',
  ], { kb: 'single' }),

  // ---------- Arms & shoulders ----------
  x('kb_curl', 'Double Kettlebell Curl', 'curl', 'kettlebell', ['biceps'], ['forearms'], [
    'Hold the bells by the handles, palms forward.',
    'Curl both up without swinging, elbows pinned.',
    'Take 3 seconds on the way down.',
  ], { kb: 'double' }),
  x('kb_oh_ext', 'Kettlebell Overhead Triceps Extension', 'triceps_overhead', 'kettlebell', ['triceps'], [], [
    'Hold the bell by the horns behind your head, elbows pointing up.',
    'Lower deep for a full stretch, then extend.',
    'Keep your ribs down; don\'t arch.',
  ], { kb: 'single' }),
  x('kb_upright_row', 'Kettlebell Upright Row', 'lateral', 'kettlebell', ['sideDelts'], ['traps', 'biceps'], [
    'Both hands on the handle, arms long.',
    'Lead with the elbows, pulling to mid-chest height.',
    'Keep elbows no higher than your shoulders.',
  ], { kb: 'single' }),

  // ---------- Core ----------
  x('kb_tgu', 'Turkish Get-Up', 'abs', 'kettlebell', ['abs'], ['frontDelts', 'glutes', 'triceps'], [
    'Eyes on the bell, arm locked the whole time.',
    'Roll to elbow, to hand, bridge, sweep the leg through, kneel, stand. Then reverse it.',
    'One rep is up and back down. Alternate sides each set.',
  ], { kb: 'single', hardness: 0.5, kbMix: true }),
  x('kb_windmill', 'Kettlebell Windmill', 'abs', 'kettlebell', ['abs'], ['glutes', 'hamstrings', 'frontDelts'], [
    'Bell locked overhead, feet turned about 45° away from it.',
    'Push your hip out and slide the free hand down your leg, eyes on the bell.',
    'Reps are per side.',
  ], { kb: 'single' }),
];

// Exercises that need nothing but kettlebells (and the floor).
const KB_FRIENDLY = new Set(['pushup', 'sissy_squat']);
export const isKettlebellOnly = (e) => e.equip === 'kettlebell' || KB_FRIENDLY.has(e.id);

export const EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

// Smallest sensible jump for each kind of equipment.
const INCREMENTS = {
  lb: { barbell: 5, ez: 5, smith: 5, dumbbell: 5, cable: 5, machine: 10, plate: 10, bodyweight: 5, kettlebell: 9 },
  kg: { barbell: 2.5, ez: 2.5, smith: 2.5, dumbbell: 2, cable: 2.5, machine: 5, plate: 5, bodyweight: 2.5, kettlebell: 4 },
};

export function increment(ex, unit) {
  return INCREMENTS[unit][ex.equip] ?? (unit === 'kg' ? 2.5 : 5);
}

// Swap options: same movement first, then other exercises that hit the same primary muscle.
export function alternativesFor(exId, excludeIds = []) {
  const ex = EX[exId];
  if (!ex) return { same: [], related: [] };
  const skip = new Set([exId, ...excludeIds]);
  // Kettlebell moves only swap for other kettlebell-only moves, and gym moves for gym moves.
  const kbOnly = isKettlebellOnly(ex);
  const pool = EXERCISES.filter((e) => !skip.has(e.id) && (kbOnly ? isKettlebellOnly(e) : e.equip !== 'kettlebell'));
  const same = pool.filter((e) => e.group === ex.group);
  const related = pool.filter((e) => e.group !== ex.group && e.primary.some((m) => ex.primary.includes(m)));
  return { same, related };
}
