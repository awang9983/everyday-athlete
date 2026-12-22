'use strict';

// Staged plyometrics, moved by how shins, knees and the next morning respond.
// Pure functions only; app.js draws them and stores the stage as S.plyoStage (0–3).
globalThis.AthletePlyo = (() => {
  const drill = (name, target, kind = 'reps', tip = '') => Object.freeze({name, target, kind, tip});
  const STAGES = Object.freeze([
    Object.freeze({title: 'Landing mechanics', drills: [
      drill('Snap-down to stick', '3 × 5', 'reps', 'Rise on toes, snap down into an athletic stance and freeze. Quiet feet.'),
      drill('Low box drop to stick', '3 × 4', 'reps', 'Step off a 15–30 cm box, land on both feet, knees over toes, hold 2 sec.')
    ]}),
    Object.freeze({title: 'Low hops', drills: [
      drill('Pogo hop', '3 × 15', 'reps', 'Small, springy hops off the balls of the feet. Stop if landings get loud.'),
      drill('Lateral line hop', '3 × 10 sec', 'time', 'Quick, low hops side to side over a line.')
    ]}),
    Object.freeze({title: 'Lateral bounds to a stick', drills: [
      drill('Lateral bound to stick', '3 × 4/side', 'reps', 'Push sideways off one leg, land on the other and hold 2 sec.'),
      drill('Skater hop to stick', '3 × 4/side', 'reps', 'Diagonal skater jump; stick the landing before the next.')
    ]}),
    Object.freeze({title: 'Repeated and reactive', drills: [
      drill('Continuous lateral bound', '3 × 6/side', 'reps', 'Bound side to side without pausing; stay low and balanced.'),
      drill('Reactive hop to cue', '4 × 8 sec', 'time', 'Small hops; change direction on a call, beep or pointed hand.')
    ]})
  ]);
  const BAD = ['Increasing', 'Pain'];
  const WORSE = 'Symptoms persist / worsen';
  const flagged = d => !!d && (BAD.includes(d.shin) || BAD.includes(d.knee) || d.next === WORSE);
  // A clean session needs a full check-in: shins and knees none or stable, and an ordinary next morning.
  const clean = d => !!d && ['None', 'Mild / stable'].includes(d.shin) && ['None', 'Mild / stable'].includes(d.knee) && ['Normal', 'Sore but improving'].includes(d.next);

  // Impact work pauses while symptoms are present: a body check within the last 3 days, on or before
  // `date`, flags increasing or painful shins or knees, or a worse next morning. The newest check wins.
  function paused(days, date) {
    const recent = Object.keys(days || {}).filter(d => d <= date && d >= back(date, 2)).sort().reverse();
    for (const d of recent) {
      const l = days[d];
      if (!l.shin && !l.knee && !l.next) continue;
      return flagged(l);
    }
    return false;
  }
  function back(date, n) {
    const [y, m, d] = date.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
  }

  // What to do with the stage, from the day logs of plyometric sessions, newest first.
  // down: the last session made symptoms worse. up: the last two were clean and there is a next stage.
  // hold: anything else, including a session without a full check-in.
  function advice(sessions, stage) {
    const [last, before] = sessions;
    if (!last) return {move: 'hold', why: 'start'};
    if (flagged(last)) return {move: stage > 0 ? 'down' : 'hold', why: 'worse'};
    if (!clean(last)) return {move: 'hold', why: 'unchecked'};
    if (stage >= STAGES.length - 1) return {move: 'hold', why: 'top'};
    if (clean(before)) return {move: 'up', why: 'clean'};
    return {move: 'hold', why: 'once'};
  }

  return {STAGES, paused, advice, flagged, clean};
})();
if (typeof module !== 'undefined') module.exports = globalThis.AthletePlyo;
