'use strict';

// The Kitchen: a short menu, the week's picks, a grocery list and a prep-day checklist.
// Pure data and functions only; app.js draws them and data.js validates what is stored.
// Macros are computed from ingredient weights, so changing a recipe keeps its numbers honest.
globalThis.AthleteKitchen = (() => {
  // Per 100 g as bought (raw meat, dry rice and pasta), rounded from USDA FoodData Central
  // and typical labels. `each` is the weight of one piece, for items bought by count.
  // `pantry` items are assumed on hand: listed for a check, never as shopping.
  const F = (kcal, protein, aisle, more = {}) => Object.freeze({kcal, protein, aisle, ...more});
  const FOODS = Object.freeze({
    'Chicken breast': F(120, 22.5, 'Meat and fish'),
    'Chicken thigh, boneless skinless': F(121, 19.7, 'Meat and fish'),
    'Ground turkey, 93% lean': F(150, 18.7, 'Meat and fish'),
    'Ground beef, 95% lean': F(137, 21.4, 'Meat and fish'),
    'Salmon fillet': F(208, 20.4, 'Meat and fish'),
    'Turkey breakfast sausage': F(170, 17, 'Meat and fish'),
    'Beef jerky': F(410, 33, 'Snacks'),
    'Eggs': F(143, 12.6, 'Dairy and eggs', {each: 50, piece: 'egg'}),
    'Liquid egg whites': F(52, 10.9, 'Dairy and eggs'),
    'Nonfat Greek yogurt': F(59, 10.3, 'Dairy and eggs'),
    'Low-fat cottage cheese': F(81, 10.5, 'Dairy and eggs'),
    'Skim milk': F(34, 3.4, 'Dairy and eggs'),
    'String cheese': F(286, 25, 'Dairy and eggs', {each: 28, piece: 'stick'}),
    'Shredded part-skim mozzarella': F(254, 24, 'Dairy and eggs'),
    'Feta': F(264, 14.2, 'Dairy and eggs'),
    'Whey protein powder': F(400, 80, 'Snacks', {scoop: 30}),
    'Rolled oats': F(379, 13.2, 'Grains and bread'),
    'Granola': F(471, 10, 'Grains and bread'),
    'Jasmine rice': F(360, 6.7, 'Grains and bread'),
    'High-protein pasta': F(355, 17.9, 'Grains and bread'),
    'Whole wheat bread': F(247, 13, 'Grains and bread', {each: 32, piece: 'slice'}),
    'Flour tortillas, 8 inch': F(300, 8, 'Grains and bread', {each: 49, piece: 'tortilla'}),
    'Black beans, canned': F(91, 6, 'Cans and sauces'),
    'Kidney beans, canned': F(84, 5.4, 'Cans and sauces'),
    'Crushed tomatoes': F(32, 1.6, 'Cans and sauces'),
    'Salsa': F(36, 1.5, 'Cans and sauces'),
    'Teriyaki sauce': F(89, 5.9, 'Cans and sauces'),
    'Honey': F(304, 0.3, 'Cans and sauces'),
    'Broccoli florets': F(34, 2.8, 'Produce'),
    'Spinach': F(23, 2.9, 'Produce'),
    'Onion': F(40, 1.1, 'Produce'),
    'Bell pepper': F(26, 1, 'Produce'),
    'Potatoes': F(77, 2, 'Produce'),
    'Green beans': F(31, 1.8, 'Produce'),
    'Bananas': F(89, 1.1, 'Produce', {each: 118, piece: 'banana'}),
    'Apples': F(52, 0.3, 'Produce', {each: 182, piece: 'apple'}),
    'Frozen berries': F(51, 0.5, 'Frozen'),
    'Frozen shelled edamame': F(121, 11.9, 'Frozen'),
    'Olive oil': F(884, 0, 'Pantry', {pantry: true}),
    'Low-sodium soy sauce': F(53, 8, 'Pantry', {pantry: true}),
    'Garlic': F(149, 6.4, 'Pantry', {pantry: true}),
    'Spices': F(0, 0, 'Pantry', {pantry: true})
  });
  const AISLES = ['Produce', 'Meat and fish', 'Dairy and eggs', 'Grains and bread', 'Cans and sauces', 'Frozen', 'Snacks', 'Pantry'];

  // Each recipe lists ingredients for `serves` portions. Steps carry the station they use
  // (rice, oven, stove, cold), so a prep session can run the oven and stove together.
  const R = o => Object.freeze(o);
  const RECIPES = Object.freeze([
    R({id: 'burrito', slot: 'breakfast', name: 'Egg white and turkey sausage burritos', serves: 7, keeps: 'Freezer, 2 months',
      how: 'Microwave from frozen, 2 minutes.',
      items: [['Liquid egg whites', 1400], ['Turkey breakfast sausage', 420], ['Flour tortillas, 8 inch', 343], ['Shredded part-skim mozzarella', 140], ['Salsa', 210], ['Spices', 0]],
      steps: [['stove', 'Brown the sausage in a large pan, then pour in the egg whites and scramble until just set. Season.'],
        ['cold', 'Fill 7 tortillas with egg, sausage, cheese and salsa. Roll tight, wrap in foil and freeze.']]}),
    R({id: 'oats', slot: 'breakfast', name: 'Overnight protein oats with berries', serves: 7, keeps: 'Fridge, 4 days (make 4, then 3)',
      how: 'Eat cold from the jar.',
      items: [['Rolled oats', 280], ['Whey protein powder', 210], ['Nonfat Greek yogurt', 700], ['Skim milk', 840], ['Frozen berries', 560]],
      steps: [['cold', 'Stir oats, whey, yogurt and milk in jars (40 g oats, 1 scoop, 100 g yogurt, 120 ml milk each). Top with berries and refrigerate.']]}),
    R({id: 'yogurt', slot: 'breakfast', name: 'Greek yogurt bowl with whey and granola', serves: 7, keeps: 'Assemble each morning',
      how: '250 g yogurt, half a scoop of whey, 30 g granola, a handful of berries.',
      items: [['Nonfat Greek yogurt', 1750], ['Whey protein powder', 105], ['Granola', 210], ['Frozen berries', 560]],
      steps: [['cold', 'Nothing to cook. Check you have a week of yogurt, granola and berries.']]}),
    R({id: 'muffins', slot: 'breakfast', name: 'Egg muffin cups with spinach and feta, plus toast', serves: 7, keeps: 'Fridge, 4 days; freezes',
      how: '3 cups, microwaved 45 seconds, with 2 slices of toast.',
      items: [['Eggs', 525], ['Liquid egg whites', 1050], ['Spinach', 210], ['Feta', 105], ['Whole wheat bread', 448], ['Spices', 0]],
      steps: [['oven', 'Heat the oven to 350°F. Whisk eggs and egg whites, add chopped spinach and feta, pour into 2 greased muffin trays (21 cups) and bake 20–22 minutes.']]}),
    R({id: 'shake', slot: 'breakfast', name: 'Shake, banana and string cheese', serves: 7, keeps: 'No cooking: the fallback',
      how: '1½ scoops of whey in water, a banana and a string cheese.',
      items: [['Whey protein powder', 315], ['Bananas', 826], ['String cheese', 196]],
      steps: []}),

    R({id: 'burritoBowl', slot: 'prep', name: 'Chicken burrito bowl with rice, black beans and salsa', serves: 4, keeps: 'Fridge, 4 days',
      items: [['Chicken breast', 680], ['Jasmine rice', 220], ['Black beans, canned', 400], ['Salsa', 240], ['Olive oil', 20], ['Spices', 0]],
      steps: [['oven', 'Toss the chicken with oil, cumin, chili powder and salt. Roast at 425°F for 20–25 minutes, to 165°F inside.'],
        ['portion', 'Slice the chicken. Split rice, beans, chicken and salsa evenly into containers.']]}),
    R({id: 'teriyaki', slot: 'prep', name: 'Teriyaki chicken thigh with rice and broccoli', serves: 4, keeps: 'Fridge, 4 days',
      items: [['Chicken thigh, boneless skinless', 720], ['Jasmine rice', 240], ['Broccoli florets', 600], ['Teriyaki sauce', 120], ['Olive oil', 20]],
      steps: [['oven', 'Roast the thighs at 425°F for 20 minutes, brush with teriyaki, roast 5 more. Roast the broccoli on a second tray at the same time.'],
        ['portion', 'Slice the chicken. Split rice, broccoli and chicken evenly into containers.']]}),
    R({id: 'beefBroccoli', slot: 'prep', name: 'Lean beef and broccoli rice bowl', serves: 4, keeps: 'Fridge, 4 days',
      items: [['Ground beef, 95% lean', 680], ['Jasmine rice', 240], ['Broccoli florets', 600], ['Low-sodium soy sauce', 60], ['Garlic', 10], ['Olive oil', 20]],
      steps: [['stove', 'Brown the beef with garlic in a large pan. Add broccoli and soy sauce, cover and steam 4 minutes.'],
        ['portion', 'Split rice and beef with broccoli evenly into containers.']]}),
    R({id: 'bolognese', slot: 'prep', name: 'Turkey bolognese with high-protein pasta', serves: 4, keeps: 'Fridge, 4 days; freezes',
      items: [['Ground turkey, 93% lean', 640], ['High-protein pasta', 260], ['Crushed tomatoes', 600], ['Onion', 160], ['Garlic', 10], ['Spices', 0]],
      steps: [['stove', 'Brown the turkey with onion and garlic, add the tomatoes and simmer 15 minutes. Boil the pasta 1 minute short of the packet time.'],
        ['portion', 'Toss pasta with sauce and split evenly into containers.']]}),
    R({id: 'chili', slot: 'prep', name: 'Turkey and bean chili', serves: 4, keeps: 'Fridge, 4 days; freezes',
      items: [['Ground turkey, 93% lean', 720], ['Kidney beans, canned', 680], ['Crushed tomatoes', 600], ['Onion', 200], ['Bell pepper', 200], ['Shredded part-skim mozzarella', 60], ['Spices', 0]],
      steps: [['stove', 'Brown the turkey with onion and pepper in a large pot. Add beans, tomatoes, chili powder and cumin; simmer 25 minutes.'],
        ['portion', 'Split evenly into containers; top each with 15 g cheese when reheating.']]}),
    R({id: 'salmon', slot: 'prep', name: 'Sheet-pan salmon, potatoes and green beans', serves: 4, keeps: 'Fridge, 3 days',
      items: [['Salmon fillet', 600], ['Potatoes', 600], ['Green beans', 480], ['Nonfat Greek yogurt', 400], ['Olive oil', 20], ['Spices', 0]],
      steps: [['oven', 'Roast cubed potatoes with oil at 425°F for 15 minutes, add salmon and green beans to the tray and roast 12 more.'],
        ['cold', 'Stir the yogurt with dill, lemon and salt for a sauce.'],
        ['portion', 'Split salmon, potatoes, beans and sauce evenly into containers. Eat these first: salmon keeps 3 days.']]}),

    R({id: 'shakeSnack', slot: 'snack', name: 'Protein shake with water', serves: 1, items: [['Whey protein powder', 30]], steps: []}),
    R({id: 'cottage', slot: 'snack', name: 'Low-fat cottage cheese, 1 cup', serves: 1, items: [['Low-fat cottage cheese', 226]], steps: []}),
    R({id: 'eggsCheese', slot: 'snack', name: 'Two hard-boiled eggs and a string cheese', serves: 1, items: [['Eggs', 100], ['String cheese', 28]],
      steps: [['stove', 'Hard-boil the eggs for the week: 11 minutes, then cold water.']]}),
    R({id: 'yogurtHoney', slot: 'snack', name: 'Greek yogurt with a drizzle of honey', serves: 1, items: [['Nonfat Greek yogurt', 170], ['Honey', 10]], steps: []}),
    R({id: 'edamame', slot: 'snack', name: 'Shelled edamame, 1 cup', serves: 1, items: [['Frozen shelled edamame', 155]], steps: []}),
    R({id: 'jerky', slot: 'snack', name: 'Beef jerky, 2 oz, and an apple', serves: 1, items: [['Beef jerky', 57], ['Apples', 182]], steps: []})
  ]);
  const byId = id => RECIPES.find(r => r.id === id) ?? null;

  // How to eat one portion on the day: [what to do, how much or how long, a short cue].
  const HEAT = ['Reheat', '2–3 min', 'Microwave with the lid loose, stir halfway, until hot all through.'];
  const BOX = ['Take one container from the fridge', '1 portion', ''];
  const EAT = Object.freeze({
    burrito: [['Take one burrito from the freezer', '1 burrito', 'Keep it in its foil until you heat it.'], ['Unwrap and microwave', '2 min', 'Wrap in a damp paper towel; turn it over halfway.']],
    oats: [['Take one jar from the fridge', '1 jar', 'Stir; add a splash of milk if it is thick.']],
    yogurt: [['Yogurt in a bowl', '250 g', 'About a cup.'], ['Stir in whey', '½ scoop', 'Stir well first so it doesn’t clump.'], ['Top with granola and berries', '30 g + a handful', '']],
    muffins: [['Take three egg cups from the fridge', '3 cups', ''], ['Microwave', '45 sec', ''], ['Toast two slices of bread', '2 slices', '']],
    shake: [['Shake whey with water', '1½ scoops', 'About 400 ml of cold water.'], ['A banana and a string cheese', '1 each', '']],
    burritoBowl: [BOX, HEAT],
    teriyaki: [BOX, HEAT],
    beefBroccoli: [BOX, HEAT],
    bolognese: [BOX, ['Reheat', '2–3 min', 'Add a splash of water so the pasta doesn’t dry out; stir halfway.']],
    chili: [BOX, HEAT, ['Top with cheese', '15 g', 'A small handful, after heating.']],
    salmon: [BOX, ['Reheat gently', '90 sec at half power', 'Salmon dries out on full power. Or eat it cold.'], ['Add the yogurt sauce', 'after heating', '']],
    shakeSnack: [['Shake whey with water', '1 scoop', 'About 300 ml of cold water.']],
    cottage: [['Cottage cheese', '1 cup', 'About 225 g. Pepper or a little fruit on top is fine.']],
    eggsCheese: [['Two hard-boiled eggs', '2 eggs', 'From the batch boiled on prep day.'], ['A string cheese', '1 stick', '']],
    yogurtHoney: [['Greek yogurt', '170 g', 'One single-serve cup.'], ['Drizzle of honey', '1½ tsp', '']],
    edamame: [['Microwave shelled edamame', '1 cup, 2 min', 'Straight from frozen, a pinch of salt.']],
    jerky: [['Beef jerky', '2 oz', 'About 57 g.'], ['An apple', '1', '']]
  });

  // Usual delivery orders, each with a lighter order from the same place that fits one meal
  // (about 550 kcal). `checked` figures come from the chain's published nutrition (as listed
  // by nutrition sites in Dec 2026); the rest are estimates for a typical restaurant portion.
  const O = (name, kcal, protein) => Object.freeze({name, kcal, protein});
  const OUT = Object.freeze([
    Object.freeze({id: 'popeyes', place: 'Popeyes', checked: true,
      usual: O('Classic chicken sandwich and regular Cajun fries', 960, 31),
      swap: O('5 blackened tenders and green beans', 330, 47)}),
    Object.freeze({id: 'mcdonalds', place: 'McDonald’s', checked: true,
      usual: O('Big Mac and medium fries', 900, 30),
      swap: O('Quarter Pounder with cheese, no fries, diet drink', 520, 30)}),
    Object.freeze({id: 'dominos', place: 'Domino’s', checked: true,
      usual: O('3 slices medium hand-tossed pepperoni', 600, 24),
      swap: O('2 slices, plus a protein shake at home', 520, 40)}),
    Object.freeze({id: 'thai', place: 'Thai', checked: false,
      usual: O('Chicken curry with a full plate of rice', 1000, 35),
      swap: O('Same curry, half the rice, extra chicken', 650, 45)}),
    Object.freeze({id: 'indian', place: 'Indian', checked: false,
      usual: O('Butter chicken, rice and naan', 1300, 45),
      swap: O('Tandoori chicken and rice, no naan', 650, 50)})
  ]);
  // An order by its log id, `place:usual` or `place:swap`.
  function order(id) {
    const [p, which] = String(id).split(':'), o = OUT.find(x => x.id === p);
    return o && (which === 'usual' || which === 'swap') ? {...o[which], place: o.place, checked: o.checked} : null;
  }

  // What still fits in a day after what is logged: calories left under the top of the range,
  // protein still needed to reach the bottom, and the snacks that close the gap without going
  // over, best protein per calorie first. `prefer` (this week's snack picks) come first on ties.
  function rest(food, t, prefer = []) {
    const kcalLeft = t.kcalMax - (food?.kcal ?? 0), proteinLeft = Math.max(0, t.proteinMin - (food?.protein ?? 0));
    const fits = RECIPES.filter(r => r.slot === 'snack').map(r => ({id: r.id, name: r.name, ...macros(r)}))
      .filter(s => s.kcal <= kcalLeft)
      .sort((a, b) => b.protein / b.kcal - a.protein / a.kcal || prefer.includes(b.id) - prefer.includes(a.id));
    return {kcalLeft, proteinLeft, fits};
  }
  // How many portions a week of picks needs: a breakfast a day, two preps covering lunch and
  // dinner (7 each), and two snacks a day (7 each).
  const WEEK = Object.freeze({breakfast: 7, prep: 7, snack: 7});
  const COUNT = Object.freeze({breakfast: 1, prep: 2, snack: 2});

  // Calories and protein in one portion, rounded to whole numbers.
  function macros(r) {
    let kcal = 0, protein = 0;
    for (const [f, g] of r.items) { kcal += FOODS[f].kcal * g / 100; protein += FOODS[f].protein * g / 100; }
    return {kcal: Math.round(kcal / r.serves), protein: Math.round(protein / r.serves)};
  }

  // Keep only known ids, in the right slot, without repeats, up to the slot's count.
  function clean(picks) {
    const out = {breakfast: [], prep: [], snack: []};
    for (const slot of Object.keys(out))
      for (const id of picks?.[slot] ?? []) {
        const r = byId(id);
        if (r && r.slot === slot && !out[slot].includes(id) && out[slot].length < COUNT[slot]) out[slot].push(id);
      }
    return out;
  }
  const complete = picks => Object.keys(COUNT).every(s => clean(picks)[s].length === COUNT[s]);

  // Fill the empty places in a week's picks. It avoids last week's picks where it can,
  // so the menu turns over without anyone having to plan it. `rand` returns 0 ≤ x < 1.
  function choose(picks, last, rand = Math.random) {
    const out = clean(picks), prev = clean(last);
    for (const slot of Object.keys(COUNT)) {
      const pool = RECIPES.filter(r => r.slot === slot && !out[slot].includes(r.id)).map(r => r.id);
      const fresh = pool.filter(id => !prev[slot].includes(id));
      while (out[slot].length < COUNT[slot]) {
        const from = fresh.length ? fresh : pool;
        const id = from.splice(Math.floor(rand() * from.length), 1)[0];
        pool.splice(pool.indexOf(id), 1);
        out[slot].push(id);
      }
    }
    return out;
  }

  // A full day on the menu: one of each pick, both preps (lunch and dinner) and both snacks.
  function day(picks) {
    const p = clean(picks), t = {kcal: 0, protein: 0};
    for (const id of [...p.breakfast, ...p.prep, ...p.snack]) { const m = macros(byId(id)); t.kcal += m.kcal; t.protein += m.protein; }
    return t;
  }

  // Everything to buy for the week, grouped by aisle, pantry staples kept apart.
  // Pieces round up to whole items; weights round up to the next 50 g.
  function groceries(picks) {
    const p = clean(picks), need = new Map();
    for (const slot of Object.keys(COUNT))
      for (const id of p[slot]) {
        const r = byId(id);
        for (const [f, g] of r.items) need.set(f, (need.get(f) ?? 0) + g * WEEK[slot] / r.serves);
      }
    const list = [...need].map(([name, grams]) => ({name, grams, ...amount(name, grams), aisle: FOODS[name].aisle, pantry: !!FOODS[name].pantry}));
    const order = n => AISLES.indexOf(n);
    list.sort((a, b) => order(a.aisle) - order(b.aisle) || a.name.localeCompare(b.name));
    return list;
  }
  function amount(name, grams) {
    const f = FOODS[name];
    if (f.pantry) return {qty: ''};
    if (f.each) { const n = Math.ceil(grams / f.each - 0.05); return {qty: `${n} ${f.piece}${n === 1 ? '' : 's'}`}; }
    const g = Math.ceil(grams / 50) * 50;
    return {qty: g >= 1000 ? `${(g / 1000).toFixed(g % 1000 ? 2 : 0).replace(/0$/, '')} kg` : `${g} g`};
  }

  // The prep session: two batches, Sunday for Sunday to Wednesday and Wednesday evening
  // for Thursday to Saturday, since cooked food keeps 3–4 days. Steps run in station order
  // so the rice, oven and stove work at the same time. Each step has a stable id for ticking.
  const STATIONS = ['rice', 'oven', 'stove', 'cold', 'portion'];
  function prep(picks) {
    const p = clean(picks), steps = [];
    for (const slot of Object.keys(COUNT))
      for (const id of p[slot]) byId(id).steps.forEach(([station, text], i) => steps.push({id: `${id}:${i}`, recipe: id, slot, station, text}));
    // One pot of rice for every recipe that needs it, started first.
    const rice = p.prep.reduce((g, id) => g + (byId(id).items.find(([f]) => f === 'Jasmine rice')?.[1] ?? 0), 0);
    if (rice) steps.push({id: 'rice', recipe: null, slot: 'prep', station: 'rice', text: `Rinse and cook ${rice} g dry rice (about ${Math.round(rice / 185 * 4) / 4} cups) in one pot.`});
    steps.sort((a, b) => STATIONS.indexOf(a.station) - STATIONS.indexOf(b.station));
    return steps;
  }

  return {FOODS, AISLES, RECIPES, EAT, OUT, order, rest, WEEK, COUNT, STATIONS, byId, macros, clean, complete, choose, day, groceries, prep};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteKitchen;
