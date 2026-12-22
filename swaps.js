'use strict';

// Three alternatives for each planned exercise, for days without the right equipment or when
// something doesn't feel right. Picked by hand to work the same main muscles as the original
// (stretch.js WORKS lists the areas; tests check the overlap). No network, no cost.
//
// An alternative is a name, or [name, kind, target] when it is logged differently from the
// original (a timed hold in place of reps). Leaving kind out keeps the original's kind and target.
// Cardio, intervals and the mobility session have no swaps: they already say "bike, elliptical
// or swim".
globalThis.AthleteSwap = (() => {
  const ALTS = {
    // Lower body
    'Barbell squat': ['Goblet squat', 'Dumbbell front squat', 'Leg press'],
    'Goblet squat': ['Barbell squat', 'Dumbbell front squat', 'Leg press'],
    'Trap-bar deadlift': ['Barbell deadlift', 'Dumbbell deadlift', 'Romanian deadlift'],
    'Romanian deadlift': ['Dumbbell Romanian deadlift', 'Single-leg Romanian deadlift', 'Good morning'],
    'Single-leg Romanian deadlift': ['Romanian deadlift', 'Dumbbell Romanian deadlift', 'Kickstand Romanian deadlift'],
    'Kettlebell deadlift': ['Dumbbell deadlift', 'Kettlebell swing', 'Romanian deadlift'],
    'Bulgarian split squat': ['Reverse lunge', 'Split squat', 'Step-up'],
    'Reverse lunge': ['Walking lunge', 'Split squat', 'Step-up'],
    'Step-up': ['Reverse lunge', 'Split squat', 'Lateral step-up'],
    'Hip thrust': ['Glute bridge', 'Single-leg hip thrust', 'Cable pull-through'],
    'Lateral lunge': ['Cossack squat', 'Lateral step-up', ['Copenhagen plank', 'time', '2 × 20 sec/side']],
    'Bodyweight squat': ['Box squat', 'Sumo squat', 'Split squat'],
    'Wall sit': ['Spanish squat hold', 'Split squat hold', 'Goblet squat hold'],
    // Lower leg
    'Standing calf raise': ['Single-leg calf raise', 'Seated calf raise', 'Calf raise on a step'],
    'Bent-knee calf raise': ['Seated calf raise', 'Single-leg bent-knee calf raise', 'Squat-hold calf raise'],
    'Tibialis raise': ['Seated toe raise', 'Banded dorsiflexion', ['Heel walk', 'time', '2 × 30 sec']],
    'Single-leg balance': ['Single-leg balance, eyes closed', 'Single-leg balance on a cushion', ['Single-leg reach', 'reps', '2 × 8/leg']],
    'Knee-to-wall mobility': ['Ankle rocks', 'Banded ankle mobilization', 'Calf stretch on a step'],
    // Push
    'Barbell bench press': ['Dumbbell bench press', 'Machine chest press', ['Weighted push-up', 'load', '3 × 6–10']],
    'Dumbbell bench press': ['Barbell bench press', 'Incline dumbbell press', ['Push-up', 'reps']],
    'Incline dumbbell press': ['Incline barbell press', 'Dumbbell bench press', 'Low-to-high cable fly'],
    'Dumbbell shoulder press': ['Landmine press', 'Barbell overhead press', 'Arnold press'],
    'Landmine press': ['Half-kneeling dumbbell press', 'Dumbbell shoulder press', 'Arnold press'],
    'Push-up': ['Incline push-up', 'Knee push-up', ['Dumbbell floor press', 'load']],
    // Pull
    'Pull-up / assisted pull-up': ['Lat pulldown', 'Chin-up / lat pulldown', ['Inverted row', 'reps']],
    'Chin-up / lat pulldown': ['Pull-up / assisted pull-up', 'Single-arm lat pulldown', ['Inverted row', 'reps']],
    'Dumbbell row': ['Seated cable row', 'Chest-supported row', 'Single-arm cable row'],
    'Single-arm cable row': ['Dumbbell row', 'Seated cable row', 'Chest-supported row'],
    'Seated cable row': ['Dumbbell row', 'Chest-supported row', ['Inverted row', 'reps']],
    'Face pull': ['Rear-delt fly', 'Band pull-apart', 'Cable external rotation'],
    'Cable external rotation': ['Band external rotation', 'Side-lying external rotation', 'Face pull'],
    // Carries and core
    'Farmer carry': ['Suitcase carry', 'Front-rack carry', 'Overhead carry'],
    'Suitcase carry': ['Farmer carry', 'Overhead carry', ['Side plank', 'time']],
    'Pallof press': ['Cable chop', 'Band Pallof press', ['Dead bug', 'reps']],
    'Hanging knee raise': ['Reverse crunch', 'Lying leg raise', 'Dead bug'],
    'Plank': ['Hollow hold', 'Bear plank', 'Long-lever plank'],
    'Side plank': ['Side plank from knees', 'Copenhagen plank', 'Pallof hold'],
    'Dead bug': ['Bird dog', 'Reverse crunch', 'Heel tap'],
    'Bird dog': ['Dead bug', 'Back extension', 'Superman'],
    'Mountain climber': ['Bear crawl', 'Plank shoulder tap', 'Hollow hold'],
    // Conditioning
    'Shadowboxing': ['Battle ropes', 'Band punches', 'Rowing machine'],
    'Stationary bike': ['Rowing machine', 'Elliptical', 'Air bike'],
    // Power (impact drills)
    'Rotational medicine ball throw': ['Medicine ball scoop toss', 'Landmine rotation', 'Cable chop'],
    'Lateral bound': ['Skater hop', 'Lateral line hop', 'Lateral step and stick'],
    'Pogo jump': ['Jump rope', 'Ankle hop', 'Line hop'],
    'Standing broad jump': ['Box jump', 'Squat jump', 'Hurdle hop'],
    'Lateral shuffle and stop': ['Carioca', 'Lateral band walk', 'Ladder drill'],
    // Tennis and joint-support work (plan from Dec 2026)
    'Copenhagen plank': ['Side-lying hip adduction', 'Adductor ball squeeze', 'Cossack squat'],
    'Hamstring slider curl': ['Nordic hamstring curl', 'Stability ball leg curl', 'Lying leg curl'],
    'Wrist curl and reverse wrist curl': ['Band wrist flexion and extension', 'Wrist roller', 'Eccentric wrist extension'],
    'Eccentric wrist extension': ['Wrist curl and reverse wrist curl', 'Band wrist flexion and extension', 'Forearm rotation with hammer'],
    'Forearm rotation with hammer': ['Band forearm rotation', 'Wrist roller', 'Eccentric wrist extension'],
    'Prone Y-T raise': ['Band Y raise', 'Band pull-apart', 'Rear-delt fly'],
    'Single-leg balance reach': ['Single-leg reach', 'Single-leg balance on a cushion', 'Single-leg balance, eyes closed'],
    'Split-step reaction': ['Ladder drill', 'Ankle hop', 'Jump rope'],
    'Crossover step and recover': ['Carioca', 'Lateral shuffle and stop', 'Lateral band walk'],
    'Deceleration run-in to stick': ['Drop squat to stick', 'Split squat', 'Reverse lunge'],
    'Medicine ball chest pass': ['Push-up', 'Band punches', 'Incline plyo push-up'],
    'Kettlebell swing': ['Kettlebell deadlift', 'Hip thrust', 'Cable pull-through']
  };
  const TIPS = {
    'Barbell deadlift': 'Bar over mid-foot, shins close, push the floor away. Start a little lighter than your trap-bar weight.',
    'Dumbbell deadlift': 'Dumbbells at your sides or in front of the shins; hinge and stand tall.',
    'Romanian deadlift': 'Hinge at hips with soft knees and a neutral back.',
    'Kickstand Romanian deadlift': 'Back toes down for balance; most weight on the front leg.',
    'Good morning': 'Bar on the upper back, soft knees, hinge until the hamstrings stop you.',
    'Split squat': 'Both feet on the floor, drop the back knee straight down.',
    'Cossack squat': 'Wide stance, sit into one hip, other leg straight with toes up.',
    'Spanish squat hold': 'Band behind the knees anchored in front; sit back with shins vertical.',
    'Seated toe raise': 'Weight on the knees, lift the toes high and lower slowly.',
    'Heel walk': 'Walk on your heels, toes up.',
    'Single-leg reach': 'Stand on one leg and reach the other foot forward, sideways and back.',
    'Weighted push-up': 'Plate on the upper back or a band across it.',
    'Inverted row': 'Under a bar or rings, body straight, pull the chest up.',
    'Chest-supported row': 'Chest on an incline bench, row without swinging.',
    'Copenhagen plank': 'Top leg on a bench, lift the hips; bend the knee to make it easier.',
    'Overhead carry': 'Lock the arm overhead, ribs down, walk tall.',
    'Front-rack carry': 'Weights at the shoulders, elbows up, walk tall.',
    'Cable chop': 'Rotate through the hips and upper back, arms long.',
    'Band Pallof press': 'Resist rotation as you press away from chest.'
  };
  const SKIP = new Set(['cardio', 'interval']);

  // The three alternatives for an exercise ({name, kind, target, tip}), or [] when it has none.
  function options(ex) {
    if (!ex || SKIP.has(ex.kind)) return [];
    return (ALTS[ex.name] ?? []).map(a => {
      const [name, kind, target] = Array.isArray(a) ? a : [a];
      return {name, kind: kind ?? ex.kind, target: target ?? ex.target, tip: TIPS[name] ?? ''};
    });
  }
  // The exercise to do in place of ex under the given name: one of its alternatives, or the
  // original when the name is its own or no longer in the list (the logged name still shows).
  function resolve(ex, name) {
    if (!ex || !name || name === ex.name) return ex;
    const alt = options(ex).find(a => a.name === name) ?? {name, kind: ex.kind, target: ex.target, tip: ''};
    return {...ex, ...alt, swappedFrom: ex.name};
  }
  return {ALTS, options, resolve};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteSwap;
