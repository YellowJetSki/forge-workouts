# Forge

A single-user workout tracker and planner, built as an installable offline web app (PWA).

- **Two 6-day splits you can switch between** on the Plan tab, each training every muscle twice a
  week with ~10–20 hard sets. A days lean heavy (strength), B days lean on moderate loads and isolation.
  - **Push / Pull / Legs**: the least overlap between days.
  - **Arnold split** (chest & back, legs, shoulders & arms): opposing exercises are alternated
    set-for-set to save time, with legs placed between the upper days to limit overlap.
  - **Kettlebell circuits**: a home program for the bells you own (set them in Profile; default
    2 × 36 lb + 1 × 50 lb). Strength days built on double-bell complexes, muscle-building circuits
    taken close to failure, and Simple & Sinister practice days. With fixed bells, progression goes
    reps → next bell you own → an extra set → slower lowering.
- **Workouts run in order, not on fixed weekdays.** Do a different day and the rest of the week
  re-flows from it, so nothing gets skipped. Switching splits starts you on the day that overlaps
  least with your last workout.
- **Recommended weight and reps** for every exercise using double progression: add reps at the
  same weight until every set hits the top of the range, then add the smallest weight jump.
  It also suggests lighter weights when you fall below the range, and a reset after a 3-session stall.
- **Swap any exercise mid-workout** for one that trains the same muscles (today only, or saved to your plan).
- **Rest timer, warm-up ramps, plate calculator**, weekly sets-per-muscle tracker, strength charts.
- **XP, levels, week streaks, PRs and achievements.**
- **Works offline.** All data lives in the browser's local storage on your device. Export a backup from Profile.

The research behind the program is summarised in the app under **Plan → Why this plan works**.

## Install on your phone

Open the site, then:

- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** tap **Install** in the banner, or ⋮ → Install app.

## Run locally

Any static file server works, for example:

```bash
python -m http.server 8642
```

Then open http://localhost:8642.

## Shipping an update

The service worker serves the app from cache. After changing any file, bump `VERSION` in
`sw.js` (and `VERSION` in `js/app.js`) so installed copies pick up the new version.
