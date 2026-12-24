'use strict';

// One validated format for existing v1 journals, local saves and portable backups.
globalThis.AthleteData = (() => {
  const MAX_BYTES = 4 * 1024 * 1024;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const fail = () => { throw new Error('This file is not a supported Everyday Athlete backup.'); };
  const object = o => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) fail();
    if (Object.keys(o).some(k => ['__proto__', 'prototype', 'constructor'].includes(k))) fail();
    return o;
  };
  const text = (v, max = 20000) => {
    if (typeof v !== 'string' || v.length > max) fail();
    return v;
  };
  const value = (v, max = 1000) => {
    if (typeof v === 'number' && Number.isFinite(v)) v = String(v);
    return text(v, max);
  };
  const integer = (v, min, max) => {
    if (!Number.isInteger(v) || v < min || v > max) fail();
    return v;
  };
  const bool = v => { if (typeof v !== 'boolean') fail(); return v; };
  const choice = (v, options) => { if (!options.includes(v)) fail(); return v; };
  const date = s => {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) fail();
    const d = new Date(s + 'T12:00:00Z');
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== s || s < '1900-01-01' || s > '2199-12-31') fail();
    return s;
  };
  // Items per block for each plan day: 0–13 the first plan, 14–27 the tennis plan,
  // 28–41 the conditioning plan (app.js PLAN_V1, PLAN_V2, PLAN_V3).
  const lengths = [[6,1],[8,3],[6,1],[5],[6,1],[1,5],[],[6,5],[1,3],[6,8],[5],[6,1],[1,5],[],
                   [8,1],[5,2],[8,1],[5],[8,1],[1,5],[],[8,3],[5,2],[8,8],[5],[8,1],[1,5],[],
                   [6,1],[5,2],[6,1],[5,1],[6,1],[1,5],[],[6,1],[5,2],[6,6],[5,1],[6,1],[1,5],[]];
  const CYCLE = 14;
  // Which plan a date is on: 0 the first, 1 the tennis plan, 2 the conditioning plan.
  const versionOn = (s, d) => d >= s.planV3 ? 2 : d >= s.planV2 ? 1 : 0;
  const entryKey = k => {
    if (!/^\d{1,2}:[23]:[0-7]$/.test(k)) fail();
    const [p,b,i] = k.split(':').map(Number);
    if (!lengths[p] || !lengths[p][b-2] || i >= lengths[p][b-2]) fail();
    return k;
  };
  // Nutrition lives beside the training days, not inside them, so logging food never marks a training day as logged.
  // Kept in step with nutrition.js (DEFAULTS and LIMITS); a test checks they match.
  const FOOD_DEFAULTS = Object.freeze({proteinMin: 160, proteinMax: 170, kcalMin: 1800, kcalMax: 2100});
  const FOOD_LIMITS = Object.freeze({protein: 1000, kcal: 20000});
  const empty = start => ({start: date(start), days: {}, swaps: {}, subs: {}, targets: {}, bench: [], impact: false, runLevel: 0, unit: 'lb', food: {}, foodTargets: {...FOOD_DEFAULTS}, planV2: date(start), planV3: date(start), plyoStage: 0, kitchen: emptyKitchen(), active: {}, meals: {}});
  // The Kitchen: this week's menu picks, last week's (so Choose for me can rotate), and the
  // grocery items and prep steps ticked off. Recipe ids are kept as plain short text: an id the
  // menu no longer has is simply ignored where it is shown.
  const SLOTS = ['breakfast', 'prep', 'snack'];
  const emptyKitchen = () => ({picks: {breakfast: [], prep: [], snack: []}, last: {breakfast: [], prep: [], snack: []}, bought: [], prepped: []});
  function list(v, max) {
    if (!Array.isArray(v) || v.length > max) fail();
    return [...new Set(v.map(x => text(x, 100)))];
  }
  function kitchenOf(raw, out) {
    const k = object(raw.kitchen ?? emptyKitchen());
    for (const part of ['picks', 'last']) {
      const p = object(k[part] ?? {});
      for (const slot of SLOTS) out.kitchen[part][slot] = list(p[slot] ?? [], 4);
    }
    out.kitchen.bought = list(k.bought ?? [], 200);
    out.kitchen.prepped = list(k.prepped ?? [], 200);
  }
  // Journals from before nutrition tracking have no food fields: they get none logged and the default targets.
  function foodOf(raw, out) {
    for (const [d, f] of Object.entries(object(raw.food ?? {}))) {
      date(d); object(f);
      const day = {};
      for (const k of ['protein', 'kcal']) if (own(f, k) && f[k] !== null) day[k] = integer(f[k], 0, FOOD_LIMITS[k]);
      if (Object.keys(day).length) out.food[d] = day;
    }
    // Meals by day and slot: what was picked, whether it was eaten, and (once eaten) the
    // numbers that went into the day's totals, so unticking takes back exactly that.
    const SLOT_KEYS = ['breakfast', 'lunch', 'dinner', 'snack1', 'snack2'];
    for (const [d, day] of Object.entries(object(raw.meals ?? {}))) {
      date(d); object(day);
      const outDay = {};
      for (const [slot, m] of Object.entries(day)) {
        if (!SLOT_KEYS.includes(slot)) fail();
        object(m);
        const meal = {pick: text(m.pick, 100), eaten: bool(m.eaten ?? false)};
        if (meal.eaten) { meal.kcal = integer(m.kcal, 0, FOOD_LIMITS.kcal); meal.protein = integer(m.protein, 0, FOOD_LIMITS.protein); }
        outDay[slot] = meal;
      }
      if (Object.keys(outDay).length) out.meals[d] = outDay;
    }
    // Active calories by day, from Apple Health through a Shortcut, or typed.
    for (const [d, v] of Object.entries(object(raw.active ?? {}))) out.active[date(d)] = integer(v, 0, 10000);
    const t = object(raw.foodTargets ?? FOOD_DEFAULTS);
    for (const k of ['protein', 'kcal']) {
      const lo = integer(t[k + 'Min'] ?? FOOD_DEFAULTS[k + 'Min'], 0, FOOD_LIMITS[k]);
      const hi = integer(t[k + 'Max'] ?? FOOD_DEFAULTS[k + 'Max'], 0, FOOD_LIMITS[k]);
      if (lo > hi) fail();
      out.foodTargets[k + 'Min'] = lo; out.foodTargets[k + 'Max'] = hi;
    }
  }
  function normalize(raw) {
    object(raw);
    const out = empty(raw.start);
    out.unit = choice(raw.unit ?? 'lb', ['lb','kg']);
    out.impact = bool(raw.impact ?? false);
    out.runLevel = integer(raw.runLevel ?? 0, 0, 6);
    for (const [d, l] of Object.entries(object(raw.days))) {
      date(d); object(l);
      const day = {entries: {}, notes: '', sport: '', sportMin: '', sportEffort: '', shin: '', knee: '', next: '', skipped: {}, rounds: {}};
      for (const k of ['notes','sportMin']) if (own(l,k)) day[k] = value(l[k], k === 'notes' ? 20000 : 100);
      const choices = {
        sport: ['', 'Tennis','Pickleball','Both','Other'], sportEffort: ['', 'Easy','Moderate','Hard'],
        shin: ['', 'None','Mild / stable','Increasing','Pain'], knee: ['', 'None','Mild / stable','Increasing','Pain'],
        next: ['', 'Normal','Sore but improving','Symptoms persist / worsen']
      };
      for (const [k, values] of Object.entries(choices)) if (own(l,k)) day[k] = choice(l[k], values);
      for (const [k, e] of Object.entries(object(l.entries ?? {}))) {
        entryKey(k); object(e);
        const entry = {};
        if (own(e,'done')) entry.done = bool(e.done);
        for (const field of ['load','actual','effort','note']) if (own(e,field)) entry[field] = value(e[field], field === 'note' ? 20000 : 1000);
        if (own(e,'reps')) entry.reps = value(e.reps, 100);
        if (own(e,'as')) entry.as = text(e.as, 100);
        if (own(e,'sets')) {
          if (!Array.isArray(e.sets) || e.sets.length > 20) fail();
          entry.sets = e.sets.map(x => {
            object(x);
            const set = {};
            for (const f of ['load','reps']) if (own(x,f)) set[f] = value(x[f], 100);
            return set;
          });
        }
        entry.unit = choice(e.unit ?? out.unit, ['lb','kg']);
        day.entries[k] = entry;
      }
      for (const k of ['warm','cool']) if (own(l,k)) day[k] = bool(l[k]);
      for (const [k,v] of Object.entries(object(l.skipped ?? {}))) { if (!['2','3'].includes(k)) fail(); day.skipped[k] = bool(v); }
      for (const [k,v] of Object.entries(object(l.rounds ?? {}))) { if (!['2','3'].includes(k)) fail(); day.rounds[k] = integer(Number(v),1,4); }
      out.days[d] = day;
    }
    // The tennis plan starts on planV2 and the conditioning plan on planV3. A journal from before either one
    // switches the day after its last log, so every logged day keeps the plan it was done on; later day swaps
    // move to the matching new day.
    const logged = Object.keys(out.days).filter(d => hasLog(out.days[d]) || Object.keys(out.days[d].entries).length).sort();
    const upcoming = logged.length ? next(logged.at(-1)) : out.start;
    const hadV2 = own(raw, 'planV2'), hadV3 = own(raw, 'planV3');
    if (hadV3 && !hadV2) fail();
    out.planV2 = hadV2 ? date(raw.planV2) : upcoming;
    out.planV3 = hadV3 ? date(raw.planV3) : upcoming > out.planV2 ? upcoming : out.planV2;
    if (out.planV3 < out.planV2) fail();
    out.plyoStage = integer(raw.plyoStage ?? 0, 0, 3);
    for (const [d, i] of Object.entries(object(raw.swaps))) {
      const v = integer(i, 0, lengths.length - 1), now = versionOn(out, date(d));
      const was = hadV3 ? now : hadV2 && d >= out.planV2 ? 1 : 0;
      if (Math.floor(v / CYCLE) !== was) fail();
      out.swaps[d] = v % CYCLE + CYCLE * now;
    }
    for (const [d, l] of Object.entries(out.days)) for (const k of Object.keys(l.entries))
      if (Math.floor(Number(k.split(':')[0]) / CYCLE) !== versionOn(out, d)) fail();
    // Exercise swaps that hold from now on: planned name → the name done in its place.
    for (const [k, v] of Object.entries(object(raw.subs ?? {}))) out.subs[text(k, 100)] = text(v, 100);
    for (const [k, v] of Object.entries(object(raw.targets))) out.targets[entryKey(k)] = text(v,1000);
    if (!Array.isArray(raw.bench) || raw.bench.length > 10000) fail();
    out.bench = raw.bench.map(b => {
      object(b);
      if (!Array.isArray(b.values) || b.values.length !== 9) fail();
      return {date: date(b.date), values: b.values.map(v => value(v,100))};
    });
    foodOf(raw, out);
    kitchenOf(raw, out);
    return out;
  }
  function parseBackup(raw) {
    if (typeof raw !== 'string' || new TextEncoder().encode(raw).length > MAX_BYTES) throw new Error('Choose a backup smaller than 4 MB.');
    const obj = object(JSON.parse(raw));
    if (obj.version !== 1 || (obj.app && obj.app !== 'everyday-athlete')) fail();
    return normalize(obj.data);
  }
  function backup(data) {
    const content = JSON.stringify({app:'everyday-athlete',version:1,exportedAt:new Date().toISOString(),data:normalize(data)},null,2);
    if (new TextEncoder().encode(content).length > MAX_BYTES) throw new Error('This backup exceeds the 4 MB import limit.');
    return content;
  }
  function loadInUnit(entry, unit) {
    if (entry.load == null || entry.load === '') return '';
    if (!entry.unit || entry.unit === unit) return entry.load;
    const n = Number(entry.load);
    if (!Number.isFinite(n)) return entry.load;
    return String(Math.round((unit === 'kg' ? n / 2.2046226218 : n * 2.2046226218) * 100) / 100);
  }
  function hasLog(l) {
    return !!l && (!!l.warm || !!l.cool || !!l.notes || !!l.sport || !!l.sportMin || !!l.sportEffort || !!l.shin || !!l.knee || !!l.next ||
      Object.values(l.entries ?? {}).some(e => e.done || e.load || e.actual || e.effort || e.note || e.reps || e.sets?.length) || Object.values(l.skipped ?? {}).some(Boolean) || Object.keys(l.rounds ?? {}).length > 0);
  }
  function next(s) {
    const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  return {MAX_BYTES,FOOD_DEFAULTS,FOOD_LIMITS,empty,normalize,parseBackup,backup,loadInUnit,hasLog,date,versionOn};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthleteData;
