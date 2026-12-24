# Everyday Athlete

A small, installable training journal with a repeating 14-day plan, daily checklists, exercise targets and notes, optional sessions, session swaps, sport logging, benchmarks and history. Adapted from the original standalone `athletic-tracker.html`.

## How it works day to day

- **The plan.** Fourteen days that repeat, built for conditioning and fat loss on a calorie deficit, while staying ready for tennis. Each week has three lifting days of six exercises each (enough to hold on to muscle), one court-conditioning day, one longer aerobic day, a recovery day and a rest day. Cardio is main work: easy cardio after lower and upper days, intervals after full-body days, a circuit after Upper B. That is about 125 minutes a week, or about 155 with the optional walk. Full-body days hinge with kettlebell swings. Progress counts next-morning joint response alongside weights.
- **Plyometrics in stages.** Athletic days have an optional Plyometrics block that follows a stage: landing mechanics, low hops, lateral bounds to a stick, then repeated and reactive work. Today suggests moving up after two sessions in a row with no shin or knee symptoms and a normal next morning, and moving back after a flare; set the stage yourself under Plan. Impact work stays off until it is switched on in Settings, and pauses on its own while a body check in the last 3 days shows symptoms getting worse.
- **Plan changes keep history.** Each logged day keeps the plan it was done on: plan days 0–13 in entry keys are the first plan, 14–27 the tennis plan (from the journal's `planV2` date) and 28–41 the conditioning plan (from `planV3`). An older journal switches the day after its last log. History, suggestions and custom targets follow an exercise by name, so weights carry over.
- **Today.** Tick an exercise when it is done; tap its name to log weight, reps and effort. Your last result for that exercise sits under its name and can be reused with one tap. Weighted lifts are logged set by set: pick how many sets and reps, and each set has its own weight. From the second session on, each set shows a suggested weight (see Progress → How to progress for the rule) that you can fill in with one tap or type over. Optional blocks never hold up the day's ring, and a skipped block can be restored.
- **Swap an exercise.** Open an exercise and tap Swap exercise for three alternatives that work the same muscles (no trap bar? Barbell, dumbbell or Romanian deadlift). The swap holds on later days wherever the plan has that exercise, until you switch back. Each exercise keeps its own history and weight suggestions, so a swap to a lift you already do picks up where that lift left off, and days already logged keep what you did. The alternatives live in `swaps.js`.
- **Warm-up and cooldown.** Training days (not recovery or rest days) show a suggested warm-up above the workout and a cooldown below it, picked from the areas that day's exercises work: a few easy minutes, moving stretches and lighter ramp-up sets before; held stretches and slow breathing after. Skipping a session changes the picks. Tick them off if you like; they never count toward the ring. The rule lives in `stretch.js`.
- **Protein and calories.** Day totals are on the Kitchen tab (ticked meals add to them; Anything else? adds extras or takes typed totals), with one Food row on Today. Tap Shake (+25 g, 150 kcal), Meal (+40 g, 550 kcal) or Snack (+15 g, 200 kcal) to add to the day's totals (each tap can be undone), or type the totals directly. Bars show where each total sits against its target range; in range reads green, extra protein still counts as reached, and calories over the range turn red. Clearing a box leaves that day unset rather than zero. Targets default to 160–170 g protein and 1,800–2,100 kcal and can be changed in Settings → Nutrition targets. Progress shows how many of the last 7 and 14 days reached the low end of the protein range, and how many of those days had protein logged. Food never marks a training day as logged.
- **Kitchen.** Works like a training day. The week strip picks the day; the top shows how many of the five meals are eaten and bars for protein and calories. Meals lists breakfast, lunch, dinner and two snacks from this week's menu (lunch and dinner swap between the two preps day by day). Tap a meal for what to do (take a container from the fridge, reheat 2–3 minutes) and press Eaten, or tick it from the list; its calories and protein go into the day, and unticking takes them back. Had something else? swaps it for an eating-out order, another menu item or a rough estimate. Anything else? holds extra food, typed totals and Apple Health. This week holds the menu picks, the shopping list and prep day, each opening like an exercise. Today keeps one Food row that opens the Kitchen.
- **This week (menu, shopping, prep).** A short menu to cook from: pick 1 of 5 breakfasts, 2 of 6 lunch and dinner preps and 2 of 6 snacks for the week, or tap Choose for me (it avoids last week's picks). Each item shows its calories and protein per portion, and the page shows a full day on your menu against your targets. Below come a shopping list for the whole week, grouped by aisle with pantry staples set apart, and a prep-day checklist that starts one pot of rice and runs the oven and stove together: cook on Sunday, and again on Wednesday evening at three quarters for Thursday to Saturday. Tick items as you buy and cook them; Start a new week clears the ticks. Your picks fill each day's meals. Macros are computed from ingredient weights (USDA figures), so they're close but not exact. The menu and ingredients live in `kitchen.js`.
- **Eating out.** In Kitchen, any meal can be swapped (Had something else?) for an eating-out order: your usual Popeyes, McDonald's, Domino's, Thai and Indian orders, each beside a lighter order from the same place that fits one meal.  Chain figures are their published nutrition; Thai and Indian are marked as estimates for a typical restaurant portion. Once a day has calories and protein logged and protein is still short, Kitchen says how much is left and which snack fits best in the calories that remain, with a button to add it.
- **Apple Health calories.** An iPhone Shortcut (steps in Settings → Apple Health) sums today's Active Energy from Health and copies it; tap Paste under Kitchen → Anything else? → Active calories, or type the number. The day's calorie ceiling then starts at the low end of your range and adds half of the active calories above 300, up to the high end (1,800 kcal on a quiet day, 2,100 from 900 active kcal with the default range). The rest-of-day tip uses that ceiling. A link ending `?active=540` (optionally `&date=YYYY-MM-DD`) also works, but it opens in Safari, whose storage is separate from the Home Screen app, so Paste is the way for the installed app. Nothing is written back to Health.
- **Week strip.** A tick means the main work is done, a ring shows how far along it is, a dashed ring is a day that passed unlogged. Swipe the strip or use the arrows to change week.
- **Plan.** Tap a day to open it. Tap the swap arrows on a day, then another day, to trade them; swaps can be undone, and days with logs stay put.
- **Progress.** Days trained this week, a four-week grid, a trend line per lift, benchmarks against your goals, and history.
- Light and dark themes follow the device setting.

No build step, runtime dependencies, account, analytics, database or paid services. GitHub Pages serves only static application files. Workout and nutrition data stay in browser local storage (`everyday-athlete-v1`), and both are in exported backups.

## Use on your phone

Open the published HTTPS website. On iPhone/iPad, use Safari → Share → Add to Home Screen; enable Open as Web App if offered. On Android, use Install app in Chrome's menu or the install button in Settings when available.

Open the installed app online once. Settings must say **Ready offline** before relying on offline access. Logging, notes, the plan, history and backups work offline afterward.

## Keep your journal safe

- Settings → Export backup downloads a JSON file. Store it somewhere private, outside this repository.
- Settings → Import backup accepts original v1 backups and new backups. It validates the file and asks before replacing your current journal; it does not merge histories.
- Each browser, installed app, device and site origin can have separate storage. Export/import to move data. Data from the original downloaded HTML does not automatically move to the hosted app.
- Removing an app or clearing browser storage may remove the journal. The storage protection button is a best-effort request, not a backup.
- Failed saves are visibly flagged. Export before closing if a save fails. An unreadable existing journal is kept untouched, with a recovery download option.
- Simultaneous edits from another tab trigger a conflict warning instead of silently overwriting that tab's data. Export the unsaved tab's work, then reload.
- Changing weight units converts the display and preserves the original recorded value. Custom text targets are not converted.
- Browser storage and exported backups are not encrypted by this application. There is no automatic device sync.

## Development and checks

```sh
python3 -m http.server 8000
# Open http://localhost:8000/ (not the file preview).
node --test tests/*.test.cjs
```

Fonts are self-hosted in `fonts/` (Besley Bold for headings, Atkinson Hyperlegible Next variable for text, about 110 KB together) under the SIL Open Font License; the licence texts sit beside them. They are cached for offline use like the rest of the app shell.

Tests use synthetic data only. `data.js` validates and migrates the existing v1 format. `plyo.js` holds the plyometric stages and the rule that moves them, `kitchen.js` holds the menu, ingredient macros, week picks, shopping list and prep order, `nutrition.js` holds the protein and calorie rules (targets, input checks, range status and 7/14-day hit counts), `suggest.js` holds the weight-suggestion rule `stretch.js` the warm-up and cooldown picks, and `swaps.js` the exercise alternatives. `app.js` holds the plan and the interface: views are rendered as strings, and every control is wired through `data-act` / `data-in` / `data-change` attributes handled by one delegated listener, so the page's Content Security Policy allows no inline scripts. `style.css` keeps all colours and type in custom properties at the top. `pwa.js` manages installation and updates. `sw.js` caches only the static app shell in a scope-specific cache; it does not cache journals or backups.

When changing any cached file, bump `VERSION` in `sw.js`. New versions wait until **Update app** is selected, after a successful journal save. Cache cleanup is limited to this app's scope.

## Free GitHub Pages deployment

Use a public repository for GitHub Free. Publish `main`, root folder `/`, through repository Settings → Pages → Deploy from a branch. The included `.nojekyll` keeps this a plain static site. All URLs are relative, including the manifest and worker scope, so a repository subpath is supported.

Publish only the listed app files, icons, README and synthetic tests. Never commit exported journals, recovery copies, personal health notes, credentials or the original conversation. Backup patterns are excluded in `.gitignore`; still review staged files before pushing.

GitHub documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

PWA installation documentation: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
