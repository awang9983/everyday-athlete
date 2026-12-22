'use strict';

// Protein and calorie logging: targets, input checks, range status and hit counts.
// Pure functions only; app.js draws them and data.js validates what is stored.
globalThis.AthleteFood = (() => {
  const DEFAULTS = Object.freeze({proteinMin: 160, proteinMax: 170, kcalMin: 1800, kcalMax: 2100});
  // Upper bounds well past any real day, to catch typos without blocking big days.
  const LIMITS = Object.freeze({protein: 1000, kcal: 20000});
  // One tap adds both numbers. Rough, round figures; type over the totals for exact ones.
  const QUICK = Object.freeze([
    Object.freeze({id: 'shake', label: 'Shake', protein: 25, kcal: 150}),
    Object.freeze({id: 'meal', label: 'Meal', protein: 40, kcal: 550}),
    Object.freeze({id: 'snack', label: 'Snack', protein: 15, kcal: 200})
  ]);
  const KINDS = ['protein', 'kcal'];

  // A typed amount: '' means unset (null). Anything else must be a whole, non-negative number in range.
  // Returns {ok:true, value} or {ok:false}. Decimals round to the nearest whole unit.
  function parse(kind, raw) {
    if (!KINDS.includes(kind)) return {ok: false};
    const s = String(raw ?? '').trim();
    if (s === '') return {ok: true, value: null};
    if (!/^\d+(\.\d+)?$/.test(s)) return {ok: false};
    const n = Math.round(Number(s));
    if (!Number.isFinite(n) || n < 0 || n > LIMITS[kind]) return {ok: false};
    return {ok: true, value: n};
  }

  // Where a day's total sits against a range: unset, under, in or over.
  function status(value, min, max) {
    if (value == null) return 'unset';
    if (value < min) return 'under';
    if (value > max) return 'over';
    return 'in';
  }

  // Targets are whole numbers with min ≤ max, each within the input limits.
  function validTargets(t) {
    if (!t || typeof t !== 'object') return false;
    return KINDS.every(k => {
      const lo = t[k + 'Min'], hi = t[k + 'Max'];
      return [lo, hi].every(v => Number.isInteger(v) && v >= 0 && v <= LIMITS[k]) && lo <= hi;
    });
  }

  // Days counted back from `end` (YYYY-MM-DD, inclusive), oldest first.
  function lastDays(end, n) {
    const [y, m, d] = end.split('-').map(Number);
    return Array.from({length: n}, (_, i) => new Date(Date.UTC(y, m - 1, d - (n - 1 - i))).toISOString().slice(0, 10));
  }

  // How many of the last n days reached `min` grams of protein.
  // A day with no protein logged is unset: it is not a hit, and it is not counted as logged.
  function proteinHits(food, end, n, min) {
    let hit = 0, logged = 0;
    for (const d of lastDays(end, n)) {
      const p = food?.[d]?.protein;
      if (p == null) continue;
      logged++;
      if (p >= min) hit++;
    }
    return {hit, logged, days: n};
  }

  // Active calories from Apple Health (via an iPhone Shortcut) move the day's calorie ceiling:
  // from the low end of the range, add half of the active calories above 300, up to the high end.
  // Only half counts because watch estimates of active burn tend to run high, and the first 300
  // is everyday movement the range already assumes. Without a number, the range stands as set.
  const ACTIVE_MAX = 10000, ACTIVE_FREE = 300;
  function budget(t, active) {
    if (active == null) return {...t};
    const top = Math.min(t.kcalMax, t.kcalMin + Math.max(0, Math.round((active - ACTIVE_FREE) / 2)));
    return {...t, kcalMax: Math.max(t.kcalMin, top)};
  }
  // Read active calories out of pasted or linked text: the first number in it, such as
  // "540", "540.6" or "Active Energy 540 kcal". Thousands separators are allowed.
  function readActive(raw) {
    const m = String(raw ?? '').replace(/(\d),(?=\d{3}\b)/g, '$1').match(/\d+(\.\d+)?/);
    if (!m) return null;
    const n = Math.round(Number(m[0]));
    return Number.isFinite(n) && n >= 0 && n <= ACTIVE_MAX ? n : null;
  }

  return {DEFAULTS, LIMITS, QUICK, ACTIVE_MAX, parse, status, validTargets, lastDays, proteinHits, budget, readActive};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteFood;
