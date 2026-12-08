'use strict';

// Suggested weights for each set, from the last time an exercise was logged.
//
// The rule, in plain words:
// 1. Each set starts from the same set last time (or the last set, if you now do more sets).
// 2. Effort 8 out of 10 (about 2 reps left in the tank) is the aim. Last time felt easier,
//    so the weight goes up; harder, so it comes down. Each point of effort is about 2–3%.
// 3. More reps per set means less weight, fewer reps means more, about 2–3% per rep.
//    Steps 2 and 3 use the common Epley estimate: weight × (1 + reps / 30).
// 4. Timed holds and carries skip step 3: one weight step up if it felt easy (6 or less),
//    one step down if it was very hard (9 or 10).
// 5. Round to the nearest 5 lb or 2.5 kg. Every suggestion can be typed over.
globalThis.AthleteSuggest = (() => {
  const AIM_RIR = 2;
  const num = v => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) ? n : null; };
  const stepFor = unit => unit === 'kg' ? 2.5 : 5;
  const toUnit = (load, from, to) => {
    const n = num(load); if (n == null) return null;
    if (!from || from === to) return n;
    return to === 'kg' ? n / 2.2046226218 : n * 2.2046226218;
  };
  // Reps left in reserve for a reported effort: 10 means none left, 8 means about two.
  const reserve = effort => { const e = num(effort); return e == null ? AIM_RIR : Math.max(0, Math.min(5, 10 - e)); };

  // "3 × 6–8" → 3 sets of 6; "2 × 8/leg" → 2 × 8; "3 × 30 sec" → timed; "12 reps" → 1 × 12.
  function parseTarget(target) {
    const s = String(target ?? '');
    const m = s.match(/(\d+)\s*[×x]\s*(\d+)/i);
    const timed = /\bsec|\bmin/i.test(s);
    if (m) return {sets: Math.min(10, +m[1]) || 3, reps: +m[2] || 8, timed};
    const r = s.match(/(\d+)/);
    return {sets: 1, reps: r ? +r[1] : 8, timed};
  }

  // The sets of an earlier entry, in the current unit: [{w, r}]. Older entries hold one weight
  // and "3 x 8" as text; those count as that many identical sets.
  function setsOf(entry, unit, fallbackReps) {
    if (!entry) return [];
    const planned = num(entry.reps);
    if (Array.isArray(entry.sets) && entry.sets.some(x => num(x.load) > 0)) {
      return entry.sets.map(x => ({w: toUnit(x.load, entry.unit, unit), r: num(x.reps) ?? planned ?? fallbackReps}))
        .filter(x => x.w > 0 && x.r > 0);
    }
    const w = toUnit(entry.load, entry.unit, unit);
    if (!(w > 0)) return [];
    const t = parseTarget(entry.actual);
    const given = /\d/.test(entry.actual ?? '');
    return Array.from({length: given ? t.sets : 1}, () => ({w, r: given ? t.reps : planned ?? fallbackReps}));
  }

  function round(n, unit) {
    const step = stepFor(unit);
    return Math.max(step, Math.round(n / step) * step);
  }

  // prev: the last logged entry for this exercise. plan: {sets, reps, timed}. Returns null
  // when there is nothing to go on, otherwise one load per planned set and the inputs used.
  function suggest(prev, plan, unit) {
    const before = setsOf(prev, unit, plan.targetReps ?? plan.reps);
    if (!before.length) return null;
    const rir = reserve(prev.effort), step = stepFor(unit);
    const loads = Array.from({length: plan.sets}, (_, i) => {
      const {w, r} = before[Math.min(i, before.length - 1)];
      if (plan.timed) return round(w + (rir >= 4 ? step : rir <= 1 ? -step : 0), unit);
      const oneRep = w * (1 + (r + rir) / 30);
      return round(oneRep / (1 + (plan.reps + AIM_RIR) / 30), unit);
    });
    return {loads, before, rir, effort: num(prev.effort)};
  }

  // One sentence on where the numbers came from.
  function explain(result, plan) {
    if (!result) return '';
    const {before, rir, effort} = result;
    const parts = [];
    if (effort == null) parts.push('No effort was logged, so it assumes the weight was about right');
    else if (rir > AIM_RIR) parts.push(`Effort ${effort} left room to spare, so the weight goes up`);
    else if (rir < AIM_RIR) parts.push(`Effort ${effort} was close to your limit, so the weight eases off`);
    else parts.push(`Effort ${effort} was right on target`);
    const lastReps = [...new Set(before.map(x => x.r))];
    if (!plan.timed && (lastReps.length > 1 || lastReps[0] !== plan.reps)) parts.push(`adjusted for ${plan.reps} reps a set`);
    return parts.join(', ') + '.';
  }

  return {parseTarget, setsOf, suggest, explain, reserve, stepFor, AIM_RIR};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteSuggest;
