'use strict';

// Suggested warm-up and cooldown for a day, chosen from the muscles that day's exercises work.
//
// The rule, in plain words:
// 1. Every exercise in today's sessions (skipped ones left out) counts toward the areas it works;
//    optional sessions and core work count half.
// 2. Warm-up: a few minutes of easy movement to raise your pulse, then dynamic moves (moving, not
//    holding) for the areas worked most, then lighter ramp-up sets if the day has a weighted lift.
// 3. Cooldown: held stretches for the same areas, then a minute of slow breathing.
// 4. Each pick lowers the weight of the areas it covers, so the routine spreads over the whole day
//    instead of stacking three hamstring stretches.
// Recovery and rest days have none: the mobility session already is one.
globalThis.AthleteStretch = (() => {
  const AREA = {
    hips: 'hips', quads: 'quads', hams: 'hamstrings', glutes: 'glutes', calves: 'calves',
    shins: 'shins', adductors: 'inner thighs', chest: 'chest', back: 'back', shoulders: 'shoulders',
    tspine: 'upper back', core: 'core', forearms: 'forearms'
  };
  // Areas each planned exercise works, by name. Unknown names simply add nothing.
  const WORKS = {
    'Barbell squat': ['quads','glutes','hips','adductors'],
    'Romanian deadlift': ['hams','glutes','back'],
    'Bulgarian split squat': ['quads','hips','glutes'],
    'Standing calf raise': ['calves'],
    'Tibialis raise': ['shins'],
    'Wall sit': ['quads'],
    'Barbell bench press': ['chest','shoulders'],
    'Pull-up / assisted pull-up': ['back','shoulders'],
    'Dumbbell shoulder press': ['shoulders','tspine'],
    'Dumbbell row': ['back'],
    'Face pull': ['shoulders','tspine'],
    'Farmer carry': ['core','back'],
    'Trap-bar deadlift': ['quads','hams','glutes','back'],
    'Reverse lunge': ['quads','hips','glutes'],
    'Hip thrust': ['glutes','hips'],
    'Lateral lunge': ['adductors','hips'],
    'Bent-knee calf raise': ['calves'],
    'Single-leg balance': ['calves'],
    'Incline dumbbell press': ['chest','shoulders'],
    'Chin-up / lat pulldown': ['back','shoulders'],
    'Single-arm cable row': ['back'],
    'Landmine press': ['shoulders','chest'],
    'Cable external rotation': ['shoulders'],
    'Pallof press': ['core'],
    'Goblet squat': ['quads','hips','adductors'],
    'Dumbbell bench press': ['chest','shoulders'],
    'Single-leg Romanian deadlift': ['hams','glutes'],
    'Seated cable row': ['back'],
    'Suitcase carry': ['core'],
    'Hanging knee raise': ['core','back'],
    'Push-up': ['chest','shoulders'],
    'Bodyweight squat': ['quads','hips'],
    'Plank': ['core'],
    'Dead bug': ['core'],
    'Shadowboxing': ['shoulders','tspine'],
    'Kettlebell deadlift': ['hams','glutes'],
    'Step-up': ['quads','glutes'],
    'Mountain climber': ['core','hips'],
    'Side plank': ['core'],
    'Bird dog': ['core','back'],
    'Stationary bike': ['quads','hips'],
    'Easy aerobic session': ['quads','calves','hips'],
    'Easy walk': ['calves','hips'],
    'Bike intervals': ['quads','hips'],
    'Knee-to-wall mobility': ['calves'],
    'Rotational medicine ball throw': ['tspine','hips','core'],
    'Lateral bound': ['adductors','glutes','calves'],
    'Pogo jump': ['calves','shins'],
    'Standing broad jump': ['quads','glutes','calves'],
    'Lateral shuffle and stop': ['adductors','calves'],
    // Swap alternatives (swaps.js)
    'Dumbbell front squat': ['quads','glutes','core'],
    'Leg press': ['quads','glutes','adductors'],
    'Barbell deadlift': ['hams','glutes','back','quads'],
    'Dumbbell deadlift': ['hams','glutes','quads','back'],
    'Dumbbell Romanian deadlift': ['hams','glutes','back'],
    'Good morning': ['hams','back','glutes'],
    'Kickstand Romanian deadlift': ['hams','glutes'],
    'Kettlebell swing': ['glutes','hams','hips'],
    'Split squat': ['quads','glutes','hips'],
    'Walking lunge': ['quads','glutes','hips'],
    'Lateral step-up': ['quads','glutes','adductors'],
    'Glute bridge': ['glutes','hams'],
    'Single-leg hip thrust': ['glutes','hips'],
    'Cable pull-through': ['glutes','hams'],
    'Cossack squat': ['adductors','hips','quads'],
    'Copenhagen plank': ['adductors','core'],
    'Box squat': ['quads','glutes','hips'],
    'Sumo squat': ['quads','adductors','glutes'],
    'Spanish squat hold': ['quads'],
    'Split squat hold': ['quads','hips'],
    'Goblet squat hold': ['quads','adductors'],
    'Single-leg calf raise': ['calves'],
    'Seated calf raise': ['calves'],
    'Calf raise on a step': ['calves'],
    'Single-leg bent-knee calf raise': ['calves'],
    'Squat-hold calf raise': ['calves','quads'],
    'Seated toe raise': ['shins'],
    'Banded dorsiflexion': ['shins'],
    'Heel walk': ['shins'],
    'Single-leg balance, eyes closed': ['calves'],
    'Single-leg balance on a cushion': ['calves'],
    'Single-leg reach': ['calves','glutes'],
    'Ankle rocks': ['calves'],
    'Banded ankle mobilization': ['calves'],
    'Calf stretch on a step': ['calves'],
    'Machine chest press': ['chest','shoulders'],
    'Weighted push-up': ['chest','shoulders','core'],
    'Incline barbell press': ['chest','shoulders'],
    'Low-to-high cable fly': ['chest','shoulders'],
    'Barbell overhead press': ['shoulders','tspine','core'],
    'Arnold press': ['shoulders','tspine'],
    'Half-kneeling dumbbell press': ['shoulders','chest','core'],
    'Incline push-up': ['chest','shoulders'],
    'Knee push-up': ['chest','shoulders'],
    'Dumbbell floor press': ['chest','shoulders'],
    'Lat pulldown': ['back','shoulders'],
    'Inverted row': ['back','shoulders'],
    'Single-arm lat pulldown': ['back','shoulders'],
    'Chest-supported row': ['back','tspine'],
    'Rear-delt fly': ['shoulders','tspine'],
    'Band pull-apart': ['shoulders','tspine'],
    'Band external rotation': ['shoulders'],
    'Side-lying external rotation': ['shoulders'],
    'Front-rack carry': ['core','back'],
    'Overhead carry': ['core','shoulders'],
    'Cable chop': ['core','tspine'],
    'Band Pallof press': ['core'],
    'Reverse crunch': ['core'],
    'Lying leg raise': ['core','hips'],
    'Hollow hold': ['core'],
    'Bear plank': ['core','shoulders'],
    'Long-lever plank': ['core'],
    'Side plank from knees': ['core'],
    'Pallof hold': ['core'],
    'Heel tap': ['core'],
    'Back extension': ['back','glutes','core'],
    'Superman': ['back','core'],
    'Bear crawl': ['core','shoulders','hips'],
    'Plank shoulder tap': ['core','shoulders'],
    'Battle ropes': ['shoulders','tspine','core'],
    'Band punches': ['shoulders','chest'],
    'Rowing machine': ['quads','back','shoulders'],
    'Elliptical': ['quads','hips'],
    'Air bike': ['quads','hips','shoulders'],
    'Medicine ball scoop toss': ['hips','tspine','core'],
    'Landmine rotation': ['tspine','core','hips'],
    'Skater hop': ['adductors','glutes','calves'],
    'Lateral line hop': ['calves','adductors'],
    'Lateral step and stick': ['adductors','glutes'],
    'Jump rope': ['calves','shins'],
    'Ankle hop': ['calves','shins'],
    'Line hop': ['calves','shins'],
    'Box jump': ['quads','glutes','calves'],
    'Squat jump': ['quads','glutes','calves'],
    'Hurdle hop': ['quads','glutes','calves'],
    'Carioca': ['adductors','calves','hips'],
    'Lateral band walk': ['glutes','adductors'],
    'Ladder drill': ['calves','adductors'],
    // Tennis and joint-support work, staged plyometrics and their alternatives (plan from Dec 2026)
    'Hamstring slider curl': ['hams','glutes'],
    'Side-lying hip adduction': ['adductors'],
    'Adductor ball squeeze': ['adductors'],
    'Nordic hamstring curl': ['hams'],
    'Stability ball leg curl': ['hams','glutes'],
    'Lying leg curl': ['hams'],
    'Wrist curl and reverse wrist curl': ['forearms'],
    'Eccentric wrist extension': ['forearms'],
    'Forearm rotation with hammer': ['forearms'],
    'Band wrist flexion and extension': ['forearms'],
    'Wrist roller': ['forearms','shoulders'],
    'Band forearm rotation': ['forearms'],
    'Prone Y-T raise': ['shoulders','tspine'],
    'Band Y raise': ['shoulders','tspine'],
    'Single-leg balance reach': ['calves','glutes'],
    'Split-step reaction': ['calves','adductors'],
    'Crossover step and recover': ['adductors','hips','calves'],
    'Deceleration run-in to stick': ['quads','glutes','hips'],
    'Drop squat to stick': ['quads','glutes'],
    'Medicine ball chest pass': ['chest','shoulders'],
    'Incline plyo push-up': ['chest','shoulders'],
    'Snap-down to stick': ['quads','calves'],
    'Low box drop to stick': ['quads','glutes','calves'],
    'Pogo hop': ['calves','shins'],
    'Lateral bound to stick': ['adductors','glutes','calves'],
    'Skater hop to stick': ['adductors','glutes','calves'],
    'Continuous lateral bound': ['adductors','glutes','calves'],
    'Reactive hop to cue': ['calves','shins']
  };
  const move = (name, dose, cue, areas) => ({name, dose, cue, areas});
  const PULSE = move('Easy bike, row or brisk walk', '3–5 min', 'Easy enough to talk. Just get warm.', []);
  const RAMP = move('Ramp-up sets', '1–2 light sets', 'Before your first lift: about half, then three-quarters of your working weight, few reps.', []);
  const BREATHE = move('Slow breathing, lying down', '1 min', 'In through the nose for 4, out for 6. Lets your heart rate settle.', []);
  const DYNAMIC = [
    move('World’s greatest stretch', '4/side', 'Lunge, elbow to instep, then rotate and reach up.', ['hips','quads','tspine','hams']),
    move('Leg swings', '10/leg each way', 'Front to back, then side to side. Hold a wall; let the swing grow.', ['hips','hams','adductors']),
    move('Bodyweight squat', '8 slow reps', 'Sit deep, pause a beat at the bottom.', ['quads','glutes','adductors','hips']),
    move('Walking lunge with reach', '5/leg', 'Reach both arms up as the back knee lowers.', ['quads','hips']),
    move('Glute bridge', '10 reps', 'Squeeze at the top for a second.', ['glutes','hams']),
    move('Inchworm', '5 reps', 'Walk hands out to a plank and back, knees soft.', ['hams','shoulders','core']),
    move('Ankle rocks', '10/side', 'Half-kneeling, drive the front knee over the toes, heel down.', ['calves']),
    move('Heel and toe walks', '20 steps each', 'Walk on heels, then on toes.', ['shins','calves']),
    move('Lateral lunge shift', '6/side', 'Shift side to side in a wide stance, chest up.', ['adductors','hips']),
    move('Arm circles', '10 each way', 'Small to big, forward then back.', ['shoulders']),
    move('Band pull-apart', '15 reps', 'Arms straight, squeeze shoulder blades together. No band: reverse flyes.', ['shoulders','tspine','back']),
    move('Scapular push-up', '10 reps', 'Arms straight; let the chest sink, then push the floor away.', ['chest','shoulders']),
    move('Cat-cow', '8 slow reps', 'On hands and knees, round then arch the back.', ['back','tspine','core']),
    move('Open book', '6/side', 'Lying on your side, knees bent, open the top arm across.', ['tspine','chest']),
    move('Dead bug', '6/side', 'Low back pressed down, slow and controlled.', ['core']),
    move('Wrist circles and finger spreads', '10 each way', 'Loosen the wrists before gripping; open and close the hands.', ['forearms'])
  ];
  const STATIC = [
    move('Half-kneeling hip flexor stretch', '30–45 s/side', 'Tuck the pelvis and squeeze the back glute.', ['hips','quads']),
    move('Standing quad stretch', '30 s/side', 'Heel toward glute, knees together.', ['quads']),
    move('Lying hamstring stretch', '30–45 s/side', 'Towel around the foot, leg straight, ease it up.', ['hams']),
    move('Figure-4 glute stretch', '30–45 s/side', 'On your back, ankle over knee, pull the thigh in.', ['glutes','hips']),
    move('Wall calf stretch', '30 s/side, straight then bent knee', 'Heel down. Bending the knee reaches the deeper calf.', ['calves']),
    move('Kneeling shin stretch', '20–30 s', 'Sit back on your heels, tops of feet flat. Ease in; skip if it presses on the knees.', ['shins']),
    move('Frog rock-back', '30–45 s', 'On hands and knees, knees wide, sit the hips back.', ['adductors','hips']),
    move('Doorway chest stretch', '30 s/side', 'Forearm on the frame, step through gently.', ['chest','shoulders']),
    move('Child’s pose with side reach', '30 s/side', 'Walk both hands to one side to reach the lats.', ['back','tspine']),
    move('Cross-body shoulder stretch', '30 s/side', 'Pull the arm across below the chin.', ['shoulders']),
    move('Thread the needle', '30 s/side', 'On hands and knees, slide one arm under and rest the shoulder down.', ['tspine','shoulders']),
    move('Sphinx', '30–45 s', 'On your forearms, let the belly sink and breathe.', ['core']),
    move('Wrist flexor and extensor stretch', '20–30 s each', 'Arm straight, gently pull the fingers back, then down.', ['forearms'])
  ];

  // How much each area was worked: a point per exercise that works it, half for an optional
  // session (it may not happen) and half for core (it rarely needs a long stretch).
  function load(blocks) {
    const w = {};
    for (const b of blocks) for (const it of b.items) for (const a of WORKS[it.name] ?? [])
      w[a] = (w[a] ?? 0) + (b.optional ? 0.5 : 1) * (a === 'core' ? 0.5 : 1);
    return w;
  }
  // Greedy cover: take the move that matches the most work, then halve what it covered. Dividing by
  // the root of a move's area count keeps broad moves from always beating a targeted stretch.
  function pick(library, weights, n) {
    const w = {...weights}, out = [], pool = [...library];
    while (out.length < n && pool.length) {
      let best = -1, score = 0;
      pool.forEach((m, i) => { const s = m.areas.reduce((t, a) => t + (w[a] ?? 0), 0) / Math.sqrt(m.areas.length); if (s > score) { score = s; best = i; } });
      if (best < 0) break;
      const [m] = pool.splice(best, 1);
      out.push(m);
      for (const a of m.areas) if (w[a]) w[a] /= 2;
    }
    return out;
  }
  // The most worked areas, in plain words.
  function areas(weights, n = 3) {
    return Object.entries(weights).sort((a, b) => b[1] - a[1]).slice(0, n).map(([a]) => AREA[a]);
  }
  // Rough time: a held stretch on both sides takes longer than a dynamic move.
  const minutes = list => Math.round(list.reduce((t, m) => t + (m === PULSE ? 4 : m === RAMP ? 2 : STATIC.includes(m) ? 1.5 : 1), 0));

  // blocks: the day's sessions that are on, as planned ({items, optional, mobility}). A mobility
  // block means a recovery day. Returns null when the day needs no routine.
  function routine(blocks) {
    if (!blocks.length || blocks.some(b => b.mobility)) return null;
    const items = blocks.flatMap(b => b.items);
    const weights = load(blocks);
    if (!Object.keys(weights).length) return null;
    const strength = items.some(it => it.kind === 'load');
    const cardioOnly = items.every(it => it.kind === 'cardio' || it.kind === 'interval');
    const warm = [PULSE, ...pick(DYNAMIC, weights, cardioOnly ? 2 : 4), ...(strength ? [RAMP] : [])];
    const cool = [...pick(STATIC, weights, cardioOnly ? 3 : 5), BREATHE];
    return {
      focus: areas(weights),
      warm: {moves: warm, minutes: minutes(warm)},
      cool: {moves: cool, minutes: minutes(cool)}
    };
  }

  return {routine, load, WORKS, AREA, DYNAMIC, STATIC};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteStretch;
