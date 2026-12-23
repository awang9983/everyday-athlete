'use strict';
/* ---------- The plan. Entry keys in data.js mirror this shape; change both together. ---------- */
const ex=(name,target,kind='reps',tip='')=>({name,target,kind,tip});
const E={
 lowerA:[ex('Barbell squat','3 × 6–8','load','Brace, sit between hips; use a pain-free range.'),ex('Romanian deadlift','3 × 8–10','load','Hinge at hips with soft knees and a neutral back.'),ex('Bulgarian split squat','2 × 8/leg','load','Keep front foot planted; control descent.'),ex('Standing calf raise','3 × 15','load','Rise slowly, lower under control.'),ex('Tibialis raise','2 × 15–20','reps','Heels planted; lift toes toward shins.'),ex('Wall sit','2 × 30–45 sec','time','Back against wall; choose a comfortable knee angle.')],
 upperA:[ex('Barbell bench press','3 × 6–8','load'),ex('Pull-up / assisted pull-up','3 × 6–10','load'),ex('Dumbbell shoulder press','3 × 8–10','load'),ex('Dumbbell row','3 × 8–10','load'),ex('Face pull','2 × 15','load'),ex('Farmer carry','3 × 30 sec','load','Walk tall, weights at sides.')],
 lowerB:[ex('Trap-bar deadlift','3 × 5–6','load'),ex('Reverse lunge','3 × 8/leg','load'),ex('Hip thrust','3 × 10','load'),ex('Lateral lunge','2 × 8/side','load'),ex('Bent-knee calf raise','3 × 15','load','Keep knees bent to emphasize soleus.'),ex('Single-leg balance','2 × 30 sec/leg','time')],
 upperB:[ex('Incline dumbbell press','3 × 8–10','load'),ex('Chin-up / lat pulldown','3 × 8–10','load'),ex('Single-arm cable row','3 × 10','load'),ex('Landmine press','3 × 8/side','load'),ex('Cable external rotation','2 × 15','load'),ex('Pallof press','3 × 10/side','load','Resist rotation as you press away from chest.')],
 full:[ex('Goblet squat','3 × 10','load'),ex('Dumbbell bench press','3 × 10','load'),ex('Single-leg Romanian deadlift','3 × 8/leg','load'),ex('Seated cable row','3 × 10','load'),ex('Suitcase carry','3 × 30 sec/side','load'),ex('Hanging knee raise','3 × 10','reps')],
 circuitA:[ex('Push-up','12–15 reps'),ex('Bodyweight squat','15–20 reps'),ex('Plank','30–45 sec','time'),ex('Reverse lunge','8/leg'),ex('Wall sit','30–45 sec','time'),ex('Dead bug','10/side'),ex('Standing calf raise','20 reps'),ex('Shadowboxing','45 sec','time')],
 circuitB:[ex('Kettlebell deadlift','12 reps','load'),ex('Push-up','12 reps'),ex('Step-up','10/leg'),ex('Mountain climber','30 sec','time'),ex('Farmer carry','40 sec','load'),ex('Side plank','25 sec/side','time'),ex('Bird dog','10/side'),ex('Stationary bike','60 sec','time')],
 core:[ex('Plank','2 × 30 sec','time'),ex('Side plank','2 × 25 sec/side','time'),ex('Dead bug','2 × 10/side')],
 resilience:[ex('Tibialis raise','2 × 15–20'),ex('Standing calf raise','2 × 15'),ex('Bent-knee calf raise','2 × 15'),ex('Single-leg balance','2 × 30 sec/leg','time'),ex('Knee-to-wall mobility','10/side')],
 mobility:[ex('90/90 hip rotations','10 total'),ex('Knee-to-wall mobility','10/side'),ex('Thoracic rotations','10/side'),ex('Couch stretch','30–45 sec/side','time'),ex('Deep squat hold','30 sec if comfortable','time')],
 power:[ex('Rotational medicine ball throw','3 × 6/side','load'),ex('Lateral bound','3 × 5/side'),ex('Pogo jump','3 × 15'),ex('Standing broad jump','3 × 4'),ex('Lateral shuffle and stop','4 × 10 sec','time')]
};
const cardio=(n)=>[ex('Easy aerobic session',`${n} min · conversational effort`,'cardio','Bike, elliptical or swim initially; jogging only after return-to-impact criteria are met.')];
const intervals=[ex('Bike intervals','5 min warm-up; 6 × (30s hard / 90s easy); 5 min cool-down','interval','Peak effort 7–8/10, not all-out. Replace with intense racket sport if applicable.')];
const block=(title,items,opts={})=>({title,items,...opts});
// Blocks marked first are shown ahead of the others. Their index (and so their saved entry keys) never changes.
const shown=p=>p.slice(2).map((b,j)=>({b,n:j+2})).sort((x,y)=>(y.b.first?1:0)-(x.b.first?1:0));
// The first plan (Dec 2026 and before). Days logged on it keep it, so history reads as it was done.
const PLAN_V1=[
 ['Lower A','Lower-body strength',block('Lower-body strength A',E.lowerA),block('Easy cardio',cardio(20),{optional:true})],
 ['Circuit A','Muscular endurance',block('Conditioning circuit A',E.circuitA,{circuit:true}),block('Core endurance',E.core,{optional:true})],
 ['Upper A','Upper-body strength',block('Upper-body strength A',E.upperA),block('Easy cardio',cardio(25),{optional:true})],
 ['Recovery','Recovery & mobility',block('Mobility / easy walk',E.mobility,{mobility:true})],
 ['Full body','Strength & intervals',block('Full-body strength',E.full),block('Cardio intervals',intervals,{optional:true,hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',cardio(30)),block('Lower-leg resilience',E.resilience,{optional:true})],
 ['Rest','Rest day'],
 ['Lower B','Lower-body strength',block('Lower-body strength B',E.lowerB),block('Explosiveness — before lifting',E.power,{optional:true,impact:true,first:true})],
 ['Aerobic','Aerobic & core',block('Aerobic endurance',cardio(25)),block('Core endurance',E.core,{optional:true})],
 ['Upper B','Strength & endurance',block('Upper-body strength B',E.upperB),block('Conditioning circuit B',E.circuitB,{circuit:true,optional:true})],
 ['Recovery','Recovery & mobility',block('Mobility / easy walk',E.mobility,{mobility:true})],
 ['Full body','Strength & intervals',block('Full-body strength',E.full),block('Cardio intervals',intervals,{optional:true,hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',cardio(35)),block('Lower-leg resilience',E.resilience,{optional:true})],
 ['Rest','Rest day']
];
/* The tennis plan: strength stays the base (lower, upper, full body each week), the fourth session is athletic
   conditioning with staged plyometrics, and joint-support work is added for shoulders, elbows and knees. Existing
   lifts keep their places in each block; new work is added after them. */
const X={
 lowerA:[...E.lowerA,ex('Hamstring slider curl','2 × 8–10','reps','Hips up, slide the heels out slowly, pull back in. Protects the knee and hamstring.'),ex('Copenhagen plank','2 × 15–20 sec/side','time','Start with the knee on the bench (short lever). Inner-thigh strength for lateral movement.')],
 upperA:[...E.upperA,ex('Wrist curl and reverse wrist curl','2 × 15 each','load','Light dumbbell, slow on the way down. Builds elbow tolerance for tennis.'),ex('Prone Y-T raise','2 × 8 each','reps','Face down on an incline bench, thumbs up; squeeze the shoulder blades. Light or no weight.')],
 full:[...E.full,ex('Single-leg balance reach','2 × 5/leg','reps','Reach the free foot forward, to the side and back; knee tracks over the toes.'),ex('Forearm rotation with hammer','2 × 12/side','load','Hold a hammer or dumbbell at one end; rotate palm up to palm down slowly.')],
 lowerB:[...E.lowerB,ex('Hamstring slider curl','2 × 8–10','reps'),ex('Copenhagen plank','2 × 15–20 sec/side','time')],
 upperB:[...E.upperB,ex('Eccentric wrist extension','2 × 15','load','Lift with both hands, lower slowly with one. The standard loading for tennis elbow.'),ex('Prone Y-T raise','2 × 8 each','reps')],
 primer:[ex('Rotational medicine ball throw','3 × 6/side','load'),ex('Medicine ball chest pass','3 × 6','load','Explosive push from the chest into a wall; catch and reset.'),ex('Kettlebell swing','3 × 10','load','Hinge, snap the hips; the bell floats to chest height.')],
 athleticA:[ex('Lateral shuffle and stop','4 × 10 sec','time','Stay low; stop on the outside foot, knee over toes.'),ex('Split-step reaction','4 × 5 reactions','reps','Small hop as a timer beeps or a partner points, then two quick steps that way.'),ex('Deceleration run-in to stick','3 × 4','reps','Jog 5 steps, stop within 2–3 steps in an athletic stance, hold 2 sec.'),ex('Rotational medicine ball throw','3 × 6/side','load'),ex('Bike intervals','5 min warm-up; 6 × (30s hard / 90s easy); 5 min cool-down','interval','Peak 7–8/10. Skip after hard tennis the day before.')],
 athleticB:[ex('Crossover step and recover','4 × 5/side','reps','Cross over to chase a wide ball, plant, push back to the middle.'),ex('Split-step reaction','4 × 5 reactions','reps'),ex('Deceleration run-in to stick','3 × 4','reps'),ex('Medicine ball chest pass','3 × 6','load'),ex('Easy aerobic session','20 min · conversational effort','cardio','Bike or elliptical. Low impact.')]
};
// Two slots whose drill comes from the plyometric stage (plyo.js), so the block grows with you.
const plyoSlot=n=>({name:`Plyometric drill ${n}`,target:'',kind:'reps',tip:'',plyo:n});
const plyo=()=>block('Plyometrics',[plyoSlot(1),plyoSlot(2)],{optional:true,impact:true,first:true,plyo:true});
const PLAN_V2=[
 ['Lower A','Lower-body strength',block('Lower-body strength A',X.lowerA),block('Easy cardio',cardio(20),{optional:true})],
 ['Athletic A','Court conditioning',block('Athletic conditioning A',X.athleticA),plyo()],
 ['Upper A','Upper-body strength',block('Upper-body strength A',X.upperA),block('Easy cardio',cardio(25),{optional:true})],
 ['Recovery','Recovery & mobility',block('Mobility / easy walk',E.mobility,{mobility:true})],
 ['Full body','Strength & intervals',block('Full-body strength',X.full),block('Cardio intervals',intervals,{optional:true,hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',cardio(30)),block('Lower-leg resilience',E.resilience,{optional:true})],
 ['Rest','Rest day'],
 ['Lower B','Lower-body strength',block('Lower-body strength B',X.lowerB),block('Power primer — before lifting',X.primer,{optional:true,first:true})],
 ['Athletic B','Court conditioning',block('Athletic conditioning B',X.athleticB),plyo()],
 ['Upper B','Strength & endurance',block('Upper-body strength B',X.upperB),block('Conditioning circuit B',E.circuitB,{circuit:true,optional:true})],
 ['Recovery','Recovery & mobility',block('Mobility / easy walk',E.mobility,{mobility:true})],
 ['Full body','Strength & intervals',block('Full-body strength',X.full),block('Cardio intervals',intervals,{optional:true,hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',cardio(35)),block('Lower-leg resilience',E.resilience,{optional:true})],
 ['Rest','Rest day']
];
/* The conditioning plan, for fitness and fat loss on a calorie deficit: six exercises on a lifting day to hold on to
   muscle, then cardio that counts as main work instead of an extra. Full days hinge with kettlebell swings in place
   of single-leg Romanian deadlifts. Items are picked by name from the plans above, so history follows them. */
const pick=(list,...names)=>names.map(n=>list.find(e=>e.name===n));
const steady=(n,tip='Bike, elliptical, rower or incline walk. You should be able to talk in sentences. Add 5 min when it feels easy two weeks running.')=>[ex('Easy aerobic session',`${n} min · conversational effort`,'cardio',tip)];
const C={
 lowerA:pick(X.lowerA,'Barbell squat','Romanian deadlift','Bulgarian split squat','Standing calf raise','Hamstring slider curl','Copenhagen plank'),
 upperA:pick(X.upperA,'Barbell bench press','Pull-up / assisted pull-up','Dumbbell shoulder press','Dumbbell row','Face pull','Wrist curl and reverse wrist curl'),
 full:[...pick(E.full,'Goblet squat','Dumbbell bench press'),ex('Kettlebell swing','3 × 15','load','Hinge, snap the hips; the bell floats to chest height. Both feet planted.'),...pick(E.full,'Seated cable row','Suitcase carry','Hanging knee raise')],
 lowerB:pick(X.lowerB,'Trap-bar deadlift','Reverse lunge','Hip thrust','Lateral lunge','Bent-knee calf raise','Hamstring slider curl'),
 upperB:pick(X.upperB,'Incline dumbbell press','Chin-up / lat pulldown','Single-arm cable row','Landmine press','Cable external rotation','Eccentric wrist extension'),
 circuit:pick(E.circuitB,'Kettlebell deadlift','Push-up','Step-up','Mountain climber','Farmer carry','Stationary bike'),
 athleticB:[...X.athleticB.slice(0,4),...steady(25)],
 resilience:[...E.resilience.filter(e=>e.name!=='Single-leg balance'),...pick(X.full,'Single-leg balance reach')]
};
const walk=()=>block('Easy walk',[ex('Easy walk','30 min · relaxed','cardio','Outside or on a treadmill. It burns calories without costing recovery.')],{optional:true});
const PLAN_V3=[
 ['Lower A','Lower body & easy cardio',block('Lower-body strength A',C.lowerA),block('Easy cardio',steady(20))],
 ['Athletic A','Court conditioning',block('Athletic conditioning A',X.athleticA),plyo()],
 ['Upper A','Upper body & easy cardio',block('Upper-body strength A',C.upperA),block('Easy cardio',steady(20))],
 ['Recovery','Recovery & mobility',block('Mobility',E.mobility,{mobility:true}),walk()],
 ['Full body','Full body & intervals',block('Full-body strength',C.full),block('Cardio intervals',intervals,{hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',steady(40)),block('Lower-leg resilience',C.resilience,{optional:true})],
 ['Rest','Rest day'],
 ['Lower B','Lower body & easy cardio',block('Lower-body strength B',C.lowerB),block('Easy cardio',steady(20))],
 ['Athletic B','Court conditioning',block('Athletic conditioning B',C.athleticB),plyo()],
 ['Upper B','Upper body & circuit',block('Upper-body strength B',C.upperB),block('Conditioning circuit',C.circuit,{circuit:true})],
 ['Recovery','Recovery & mobility',block('Mobility',E.mobility,{mobility:true}),walk()],
 ['Full body','Full body & intervals',block('Full-body strength',C.full),block('Cardio intervals',intervals,{hard:true})],
 ['Aerobic','Aerobic endurance',block('Aerobic endurance',steady(45)),block('Lower-leg resilience',C.resilience,{optional:true})],
 ['Rest','Rest day']
];
// Plan days 0–13 are the first plan, 14–27 the tennis plan, 28–41 the conditioning plan. Entry keys carry the day,
// so each log keeps its plan.
const CYCLE=14;
const plan=[...PLAN_V1,...PLAN_V2,...PLAN_V3];
const tests=[['Plank','sec',120],['Wall sit','sec',120],['Strict push-ups','reps',40],['Strict pull-ups','reps',12],['Side plank','sec/side',60],['Single-leg calf raises','reps/leg',30],['Continuous easy cardio','min',60],['Single-leg balance','sec/leg',60],['Farmer carry','sec at 25% bodyweight per hand',60]];
const runLevels=['1 min run / 2 min walk × 6','2 min run / 2 min walk × 6','3 min run / 1 min walk × 6','5 min run / 1 min walk × 5','10 min run / 1 min walk × 3','20–30 min easy continuous','40–60 min easy continuous'];

/* ---------- Dates, escaping, small helpers ---------- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const date=s=>new Date(s+'T12:00:00');
const plus=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((date(a)-date(b))/86400000);
const fmt=(s,o={weekday:'short',month:'short',day:'numeric'})=>date(s).toLocaleDateString(undefined,o);
const fmtShort=s=>fmt(s,{month:'short',day:'numeric'});
const monday=s=>plus(s,-((date(s).getDay()+6)%7));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>String(s).replace(/[^\w:-]/g,'_');
const SHORT={'Athletic A':'Court','Athletic B':'Court','Lower A':'Lower','Lower B':'Lower','Upper A':'Upper','Upper B':'Upper','Circuit A':'Circuit','Full body':'Full',Recovery:'Easy',Aerobic:'Cardio',Rest:'Rest'};

/* ---------- Storage: one journal, never silently overwritten ---------- */
const KEY='everyday-athlete-v1';
let storageOK=true, recoveryRaw=null, storageConflict=false, persistedRaw=null;
let S=AthleteData.empty(today());
try {
  persistedRaw=localStorage.getItem(KEY);
  if(persistedRaw !== null) {
    try { S=AthleteData.normalize(JSON.parse(persistedRaw)); }
    catch { recoveryRaw=persistedRaw; }
  }
} catch { storageOK=false; }
function updateSaveStatus(message) {
  const node=document.querySelector('#saveStatus');
  const trouble=!storageOK||storageConflict;
  node.className=trouble?'system-banner warning':'sr-only';
  node.textContent=message||(!storageOK?'Changes are only in memory. Storage is unavailable or full. Export a backup before closing.':storageConflict?'Another tab changed this journal. Export your current work, then reload to use the saved copy.':'Saved on this device');
}
function save() {
  if(recoveryRaw!==null||storageConflict) { updateSaveStatus(); return false; }
  try {
    if(localStorage.getItem(KEY)!==persistedRaw) { storageConflict=true;updateSaveStatus();return false; }
    const raw=JSON.stringify(S);
    localStorage.setItem(KEY,raw);
    persistedRaw=raw;storageOK=true;updateSaveStatus();return true;
  } catch { storageOK=false;updateSaveStatus();return false; }
}
window.addEventListener('storage',e=>{
  if(e.key===KEY || e.key===null) { storageConflict=true;updateSaveStatus(); }
});

/* ---------- View state ---------- */
let selected=today(),tab='today',weekOffset=0,planOffset=0,openK=null,chooseK=false;
let openEx=null,swapFrom=null,justDone=null,swapMenu=null;
const app=document.querySelector('#app');

function toast(message,undo) {
  const box=document.querySelector('#snack'),button=document.querySelector('#toastUndo');
  document.querySelector('#toast').textContent=message;
  document.querySelector('#announce').textContent=message+(undo?'. Undo available.':'');
  button.hidden=!undo;toast.undo=undo||null;box.hidden=false;
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>{box.hidden=true;toast.undo=null},undo?6500:2400);
}
const buzz=()=>{try{const n=globalThis.navigator;if(n?.userActivation?.hasBeenActive!==false)n?.vibrate?.(12)}catch{}};

/* ---------- Journal access ---------- */
const BLANK=Object.freeze({entries:{},notes:'',sport:'',sportMin:'',sportEffort:'',shin:'',knee:'',next:'',skipped:{},rounds:{}});
// Reading a day never creates it; only writing does.
const peek=(s=selected)=>S.days[s]??BLANK;
function dayLog(s=selected){return S.days[s]??(S.days[s]={entries:{},notes:'',sport:'',sportMin:'',sportEffort:'',shin:'',knee:'',next:'',skipped:{},rounds:{}})}
function tidy(s=selected){if(S.days[s]&&!AthleteData.hasLog(S.days[s]))delete S.days[s]}
function baseIdx(s){return ((diff(s,S.start)%CYCLE)+CYCLE)%CYCLE+CYCLE*AthleteData.versionOn(S,s)}
function idx(s){return S.swaps[s]??baseIdx(s)}
function session(s){return plan[idx(s)]}
function key(b,i){return `${idx(selected)}:${b}:${i}`}
// A custom target for a slot. One set for the same exercise in the same block of the same day of an earlier plan
// carries over (newest plan first) until it is changed.
function tgt(k){
  if(S.targets[k]!=null)return S.targets[k];
  const [p,b,i]=k.split(':').map(Number),name=plan[p]?.[b]?.items?.[i]?.name;
  for(let q=p-CYCLE;name&&q>=0;q-=CYCLE){
    const n=plan[q][b]?.items?.findIndex(e=>e.name===name)??-1,old=S.targets[`${q}:${b}:${n}`];
    if(n>=0&&old!=null)return old;
  }
  return undefined;
}
// Back to the plan's target, also when a carried-over one from an earlier plan would show instead.
function clearTarget(k,def){delete S.targets[k];if(tgt(k)!=null&&tgt(k)!==def)S.targets[k]=def}
function getEntry(b,i){return peek().entries[key(b,i)]??{}}
/* ---------- Exercise swaps: a logged entry keeps the name it was done as ---------- */
// The exercise in a slot on a day: what its logged entry says it was, else the swap in place now.
function item(s,b,i){
  const base=session(s)[b]?.items?.[i];if(!base)return base;
  const e=peek(s).entries[`${idx(s)}:${b}:${i}`];
  if(base.plyo)return plyoDrill(base,e?.as);
  return AthleteSwap.resolve(base,e?e.as:S.subs[base.name]);
}
/* ---------- Plyometrics: a stage at a time, moved by how shins, knees and the next morning respond ---------- */
// A plyometric slot is the current stage's drill, or the drill a logged entry was done as.
function plyoDrill(base,as){
  const all=AthletePlyo.STAGES.flatMap(st=>st.drills);
  const d=(as&&all.find(x=>x.name===as))||AthletePlyo.STAGES[S.plyoStage].drills[base.plyo-1];
  return {...base,...d,plyo:base.plyo};
}
// Impact work is off when the switch is off, or paused while a recent body check shows symptoms.
const impactPaused=(s=selected)=>AthletePlyo.paused(S.days,s);
const isLocked=(b,s=selected)=>!!b.impact&&(!S.impact||impactPaused(s));
// Day logs of past plyometric sessions (a plyometric drill ticked), newest first.
function plyoSessions(before=today()){
  return Object.keys(S.days).filter(d=>d<=before).sort().reverse().map(d=>S.days[d])
    .filter(l=>Object.entries(l.entries||{}).some(([k,e])=>e.done&&exItem(k,e)?.plyo));
}
function plyoView(){
  const stage=S.plyoStage,st=AthletePlyo.STAGES[stage],a=AthletePlyo.advice(plyoSessions(),stage);
  const next=AthletePlyo.STAGES[stage+1],prev=AthletePlyo.STAGES[stage-1];
  const say={
    up:`Your last two sessions were symptom-free with a normal next morning. Ready for stage ${stage+2}: ${next?.title.toLowerCase()}.`,
    down:`Symptoms went up after the last session. Go back to stage ${stage}: ${prev?.title.toLowerCase()}.`,
    hold:{start:'Log shins, knees and the morning after each session (Body check, below). Two clean sessions unlock the next stage.',
      worse:'Symptoms went up after the last session. Stay at this stage and keep it easy until they settle.',
      unchecked:'Fill in the body check for your sessions. A stage moves up only after two clean ones in a row.',
      once:'One clean session so far. One more and the next stage opens.',
      top:'Top stage. Keep quality high; drop back a stage after a symptom flare.'}[a.why]
  }[a.move];
  const go=a.move==='up'?stage+1:a.move==='down'?stage-1:null;
  return `<div class="plyo-stage"><p class="kind">Stage ${stage+1} of ${AthletePlyo.STAGES.length}: ${esc(st.title)}</p>
    <p class="plyo-advice${a.move==='down'?' is-warn':''}">${esc(say)}${go!=null?` <button type="button" class="link" data-act="plyoStage" data-v="${go}" data-fid="plyoGo">Move to stage ${go+1}</button>`:''}</p></div>`;
}
// The entry for a slot today, created on first write and stamped with a swapped exercise's name.
function entryAt(b,i){
  const l=dayLog(),id=key(b,i);
  if(!l.entries[id]){const it=item(selected,b,i);l.entries[id]=it.swappedFrom||it.plyo?{as:it.name}:{}}
  return l.entries[id];
}
// Swap the exercise in a slot from the selected day on, everywhere the plan has it. An entry already
// logged in that slot moves to the new name with it (you did the new one); Undo puts both back.
function swapExercise(b,i,name){
  const base=session(selected)[b].items[i],id=key(b,i),s=selected,had=S.days[s]?.entries?.[id];
  const before={sub:S.subs[base.name],entry:had&&JSON.parse(JSON.stringify(had))};
  const put=(sub,entry)=>{
    if(!sub||sub===base.name)delete S.subs[base.name];else S.subs[base.name]=sub;
    const l=dayLog(s);if(entry&&!blankEntry(entry))l.entries[id]=entry;else delete l.entries[id];
    tidy(s);save();render();
  };
  const keep=had&&{...had,as:name};if(keep&&(!name||name===base.name))delete keep.as;
  swapMenu=null;put(name,keep);
  toast(name&&name!==base.name?`${name} in place of ${base.name} from now on`:`Back to ${base.name}`,()=>put(before.sub,before.entry));
}
function setEntry(b,i,k,v){
  const l=dayLog(),id=key(b,i),e=entryAt(b,i);
  e[k]=v;if(k==='load')e.unit=S.unit;
  if(blankEntry(e))delete l.entries[id];
  tidy();save();
}
const blankEntry=e=>!e.done&&!e.load&&!e.actual&&!e.effort&&!e.note&&!e.reps&&!e.sets?.length;
/* ---------- Sets: one weight per set, and suggestions for each ---------- */
// How many sets and reps are planned for this exercise today: what you set here, else what you did
// last time, else the target ("3 × 6–8" → 3 × 6). Circuits default to the day's rounds.
function setPlan(b,i){
  const blk=session(selected)[b],ex=item(selected,b,i),k=key(b,i),a=getEntry(b,i),prev=lastRecord(ex,k);
  const t=AthleteSuggest.parseTarget(tgt(k)??ex.target);
  const before=AthleteSuggest.setsOf(prev,S.unit,t.reps);
  const sets=a.sets?.length||(blk.circuit?peek().rounds?.[b]||2:0)||prev?.sets?.length||before.length||t.sets;
  const reps=Number(a.reps)||Number(prev?.reps)||before[0]?.r||t.reps;
  return {sets:Math.max(1,Math.min(10,sets)),reps:Math.max(1,Math.min(300,reps)),timed:t.timed,targetReps:t.reps,prev};
}
// A set's weight in the current unit, or null when it has none.
function setLoad(a,s){
  const x=a.sets?.[s];if(!x||x.load==null||x.load==='')return null;
  const n=Number(AthleteData.loadInUnit({load:x.load,unit:a.unit},S.unit));
  return Number.isFinite(n)?n:null;
}
// The entry's overall load is its heaviest set, so trends and older views keep working.
function syncLoad(e){
  const loads=(e.sets||[]).map(x=>x.load).filter(v=>v!=null&&v!=='').map(Number).filter(Number.isFinite);
  if(loads.length)e.load=trim(Math.max(...loads));else delete e.load;
}
function editSets(b,i,fn){
  const plan=setPlan(b,i),l=dayLog(),id=key(b,i),e=entryAt(b,i);
  if(!Array.isArray(e.sets)){const w=AthleteData.loadInUnit(e,S.unit);e.sets=Array.from({length:plan.sets},()=>w?{load:w}:{})}
  else if(e.unit&&e.unit!==S.unit)for(const x of e.sets)if(x.load)x.load=AthleteData.loadInUnit({load:x.load,unit:e.unit},S.unit);
  e.unit=S.unit;
  fn(e,plan);
  // Keep the planned reps with logged sets, so the summary and next time's suggestion know them.
  if(!e.reps&&e.sets.some(x=>x.load||x.reps))e.reps=String(plan.reps);
  syncLoad(e);
  if(blankEntry(e))delete l.entries[id];
  tidy();save();
}
const slot=(e,s)=>{while(e.sets.length<=s)e.sets.push({});return e.sets[s]};
function field(k,v,s=selected){dayLog(s)[k]=v;tidy(s);save()}
function count(s){
  const l=S.days[s],p=session(s);let total=0,done=0,req=0,reqDone=0;
  for(let b=2;b<p.length;b++){
    if(l?.skipped?.[b]||isLocked(p[b],s))continue;
    p[b].items.forEach((_,i)=>{
      const hit=!!l?.entries?.[`${idx(s)}:${b}:${i}`]?.done;
      total++;if(hit)done++;
      if(!p[b].optional){req++;if(hit)reqDone++}
    });
  }
  if(!req){req=total;reqDone=done}
  return {total,done,req,reqDone};
}
function dayState(s){
  const c=count(s);
  const state=!c.total?'rest':c.reqDone>=c.req?'done':c.done?'partial':s<today()&&s>=S.start?'missed':'open';
  return {...c,state,pct:c.req?Math.round(100*c.reqDone/c.req):0};
}
// The exercise an entry was logged as: the plan's, or the swap it was done in place of.
function exItem(k,e){const [p,b,i]=k.split(':').map(Number),it=plan[p]?.[b]?.items?.[i];return it?.plyo?plyoDrill(it,e?.as):e?.as?AthleteSwap.resolve(it,e.as):it}
function exName(k,e){return exItem(k,e)?.name}
const useful=e=>!!e&&!!(e.load||e.actual||e.effort||e.sets?.some(x=>x.load||x.reps));
// Most recent earlier record of this exercise (same name and kind), wherever in the plan it was done.
// A swapped exercise has its own history: what was logged as it, never the exercise it replaced.
function lastRecord(ex,k){
  const days=Object.keys(S.days).filter(d=>d<selected).sort().reverse();
  const same=(q,e)=>{const it=exItem(q,e);return it?.name===ex.name&&it.kind===ex.kind};
  for(const d of days){
    const es=S.days[d].entries||{};
    const hit=useful(es[k])&&same(k,es[k])?es[k]:Object.entries(es).find(([q,e])=>useful(e)&&same(q,e))?.[1];
    if(hit)return {date:d,...hit};
  }
}
function summary(e){
  const sets=(e.sets||[]).map(x=>({w:x.load?AthleteData.loadInUnit({load:x.load,unit:e.unit},S.unit):'',r:x.reps||e.reps||''})).filter(x=>x.w||x.r);
  if(sets.length){
    const ws=new Set(sets.map(x=>x.w)),rs=new Set(sets.map(x=>x.r)),r=sets[0].r,w=sets[0].w;
    const body=ws.size===1&&rs.size===1?(r?`${sets.length} × ${r}${w?` at ${w} ${S.unit}`:''}`:`${sets.length} ${sets.length===1?'set':'sets'} at ${w} ${S.unit}`)
      :rs.size===1?`${sets.map(x=>x.w||'–').join(', ')} ${S.unit}${r?` × ${r}`:''}`
      :`${sets.map(x=>`${x.w||'–'}×${x.r||'?'}`).join(', ')} ${S.unit}`;
    return [body,e.effort?`effort ${e.effort}`:''].filter(Boolean).join(' · ');
  }
  const load=AthleteData.loadInUnit(e,S.unit);
  return [load?`${load} ${S.unit}`:'',e.actual||'',e.effort?`effort ${e.effort}`:''].filter(Boolean).join(' · ');
}

/* ---------- Drawing helpers ---------- */
const ICON={
  today:'<circle cx="12" cy="12" r="8.25"/><path d="M8.4 12.3l2.5 2.5 4.7-5.2"/>',
  plan:'<rect x="3.75" y="5.25" width="16.5" height="14.5" rx="2.5"/><path d="M3.75 10.25h16.5M8.25 3.25v4M15.75 3.25v4"/>',
  progress:'<path d="M3.75 17.5l5.25-6 4 3.25 6.75-8.5"/><path d="M15.25 6.25h4.5v4.5"/>',
  kitchen:'<path d="M4 11.25h16a8 8 0 01-16 0z"/><path d="M9 7.5c0-1.5 1.5-1.5 1.5-3M13.5 7.5c0-1.5 1.5-1.5 1.5-3"/>',
  settings:'<path d="M4 7.5h8.5M17.5 7.5H20M4 16.5h2.5M11.5 16.5H20"/><circle cx="15" cy="7.5" r="2.5"/><circle cx="9" cy="16.5" r="2.5"/>',
  check:'<path d="M5.5 12.75l4.25 4.25L18.5 7.5"/>',
  chev:'<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',
  left:'<path d="M14.5 6.5L9 12l5.5 5.5"/>',
  right:'<path d="M9.5 6.5L15 12l-5.5 5.5"/>',
  swap:'<path d="M7.5 19.5v-15M7.5 4.5L4 8M7.5 4.5L11 8M16.5 4.5v15M16.5 19.5L13 16M16.5 19.5L20 16"/>',
  lock:'<rect x="5.25" y="10.75" width="13.5" height="9" rx="2"/><path d="M8.25 10.75V8.25a3.75 3.75 0 017.5 0v2.5"/>',
  minus:'<path d="M6 12h12"/>',
  plus:'<path d="M6 12h12M12 6v12"/>',
  trash:'<path d="M5 7.5h14M9.5 7.5V5.25h5V7.5M7 7.5l.75 11.25h8.5L17 7.5"/>'
};
const icon=(n,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
function ring(pct,size){
  const r=(size-4)/2,c=size/2,p=Math.max(0,Math.min(100,pct));
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="ring-track" cx="${c}" cy="${c}" r="${r}"/>${p?`<circle class="ring-fill" cx="${c}" cy="${c}" r="${r}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-p}" transform="rotate(-90 ${c} ${c})"/>`:''}</svg>`;
}
function mark(st,size=26){
  if(st.state==='rest')return '<span class="mark rest" aria-hidden="true"></span>';
  if(st.state==='done')return `<span class="mark done" aria-hidden="true">${icon('check')}</span>`;
  return `<span class="mark ${st.state}" aria-hidden="true">${ring(st.pct,size)}</span>`;
}
const stateWord=st=>({rest:'rest day',done:'complete',partial:`${st.reqDone} of ${st.req} done`,missed:'not logged',open:'to do'}[st.state]);
// Tap-to-pick group; tapping the chosen option again clears it.
function seg(act,k,options,value,label,extra=''){
  return `<div class="seg" role="group" aria-label="${esc(label)}">${options.map(([v,t])=>`<button type="button" data-act="${act}" data-k="${esc(k)}" data-v="${esc(v)}" ${extra} data-fid="${safe(act+':'+k+':'+v)}" aria-pressed="${String(value)===String(v)}">${esc(t??v)}</button>`).join('')}</div>`;
}
const mast=(right='')=>`<header class="mast"><span class="wordmark">Everyday Athlete</span>${right}</header>`;

/* ---------- Today ---------- */
function weekStart(){return plus(monday(selected),weekOffset*7)}
function weekNav(){
  const start=weekStart();
  return `<div class="weeknav"><button type="button" class="iconbtn" data-act="week" data-n="-1" data-fid="week:-1" aria-label="Previous week">${icon('left')}</button><span class="weekrange">${esc(fmtShort(start))} – ${esc(fmtShort(plus(start,6)))}</span><button type="button" class="iconbtn" data-act="week" data-n="1" data-fid="week:1" aria-label="Next week">${icon('right')}</button></div>`;
}
function calendar(){
  const start=weekStart(),now=today();
  return `<div class="week">${Array.from({length:7},(_,i)=>{
    const s=plus(start,i),p=session(s),st=dayState(s);
    return `<button type="button" class="day${s===selected?' is-selected':''}${s===now?' is-today':''}" data-act="day" data-s="${s}" data-fid="day:${s}" ${s===now?'aria-current="date"':''} aria-pressed="${s===selected}" aria-label="${esc(fmt(s))}: ${esc(p[1])}, ${esc(stateWord(st))}"><span class="day-w">${esc(fmt(s,{weekday:'short'}))}</span><span class="day-n">${date(s).getDate()}</span>${mark(st,22)}<span class="day-l">${esc(SHORT[p[0]]??p[0])}</span></button>`;
  }).join('')}</div>`;
}
function morningPrompt(){
  const y=plus(today(),-1),l=S.days[y];
  if(selected!==today()||!l||l.next||!(count(y).done||l.sport))return '';
  return `<section class="prompt"><p><strong>Morning check.</strong> How do you feel after ${esc(fmt(y,{weekday:'long'}))}’s ${esc(session(y)[1].toLowerCase())}?</p>${seg('morning','next',NEXT,'','How you feel this morning')}</section>`;
}
const SYMPTOM=[['None','None'],['Mild / stable','Mild'],['Increasing','Increasing'],['Pain','Pain']];
const NEXT=[['Normal','Normal'],['Sore but improving','Sore, easing'],['Symptoms persist / worsen','Not settling']];
function todayView(){
  const p=session(selected),l=peek(),st=dayState(selected),n=diff(selected,S.start),now=today();
  const away=selected!==now||weekOffset!==0;
  const opt=st.done-st.reqDone,extra=opt?`, plus ${opt} optional`:'';
  const status=st.state==='rest'?'Nothing to tick off. Walk or stretch if it feels good.'
    :st.state==='done'?`Done${extra}. Nice work.`
    :`${st.reqDone} of ${st.req} done${extra}`;
  const fresh=!Object.values(S.days).some(AthleteData.hasLog);
  return `${mast(weekNav())}
  ${calendar()}
  ${morningPrompt()}
  <section class="hero is-${st.state}">
    <h1>${esc(p[1])}</h1>
    <div class="hero-line">
      ${st.total?mark(st,24):''}
      <p class="hero-status" aria-live="polite"><strong>${esc(status)}</strong>${st.total?` <span>${n>=0?`Day ${idx(selected)%14+1} of 14`:'Before your start date'}</span>`:''}</p>
      ${away?'<button type="button" class="link" data-act="today" data-fid="today">Back to today</button>':''}
    </div>
  </section>
  ${fresh&&st.total?'<p class="hint">Tick an exercise when it’s done. Tap its name to log weight, reps and effort.</p>':''}
  ${routineView('warm',l)}
  ${shown(p).map(({b,n})=>blockView(b,n,l)).join('')}
  ${routineView('cool',l)}
  ${extras(l)}`;
}
/* ---------- Warm-up and cooldown: suggested from the day's exercises, never part of the ring ---------- */
// The sessions that are on today: skipped and locked blocks don't shape the routine.
function routineFor(s=selected){
  const p=session(s),l=peek(s);
  const blocks=p.slice(2).map((b,j)=>({...b,items:b.items.map((_,i)=>item(s,j+2,i))}));
  return AthleteStretch.routine(blocks.filter((b,j)=>!l.skipped?.[j+2]&&!isLocked(b,s)));
}
const ROUTINE={warm:['Warm-up','Before you start'],cool:['Cooldown','When you finish']};
function routineView(r,l){
  const plan=routineFor();if(!plan)return '';
  const part=plan[r],[title,when]=ROUTINE[r],open=openEx===r,done=!!l[r];
  const focus=plan.focus.join(', ');
  return `<section class="block routine routine-${r}">
    <div class="block-head"><div><h2>${title}</h2><p class="kind">Suggested · ${when.toLowerCase()}</p></div></div>
    <ul class="exlist"><li class="ex${done?' is-done':''}${open?' is-open':''}${justDone===r?' just':''}">
      <div class="ex-row">
        <button type="button" class="tick" data-act="routineDone" data-r="${r}" data-fid="tick:${r}" aria-pressed="${done}" aria-label="Done: ${title.toLowerCase()}">${icon('check')}</button>
        <button type="button" class="ex-main" data-act="open" data-r="${r}" data-fid="open:${r}" aria-expanded="${open}">
          <span class="ex-text"><span class="ex-name">${part.moves.length} moves · about ${part.minutes} min</span><span class="ex-target">For your ${esc(focus)}</span></span>${icon('chev','chev')}
        </button>
      </div>
      ${open?`<div class="ex-log"><ol class="moves">${part.moves.map(m=>`<li><span class="move-head"><strong>${esc(m.name)}</strong><span>${esc(m.dose)}</span></span><span class="move-cue">${esc(m.cue)}</span></li>`).join('')}</ol>
        <p class="why">${r==='warm'?'Moving stretches warm up what today works. Save the long holds for after.':'Hold each stretch gently, no bouncing. Mild tension, never pain.'}</p>
        <button type="button" class="btn primary wide" data-act="routineDone" data-r="${r}" data-fid="finish:${r}">${done?'Close':'Done'}</button></div>`:''}
    </li></ul>
  </section>`;
}
function blockView(b,j,l){
  const skipped=!!l.skipped?.[j],locked=isLocked(b);
  const kind=[b.optional?'Optional':'Main session',b.circuit&&'circuit',b.hard&&'hard effort',b.impact&&'impact'].filter(Boolean).join(' · ');
  const echo=j===2&&b.title===session(selected)[1];
  const head=`<div class="block-head"><div><h2${echo?' class="sr-only"':''}>${esc(b.title)}</h2><p class="kind">${esc(kind)}</p></div>${locked?'':`<button type="button" class="link" data-act="skip" data-b="${j}" data-fid="skip:${j}" aria-label="${skipped?'Restore':'Skip'} ${esc(b.title)}">${skipped?'Restore':'Skip'}</button>`}</div>`;
  if(locked)return `<section class="block is-off">${head}<p class="lockline">${icon('lock')}<span>${S.impact
    ?'Impact work is paused: a body check in the last 3 days shows shin or knee symptoms getting worse, or a worse next morning. It reopens once a check shows them settled.'
    :'Impact drills are locked. Stay with low-impact cardio until symptoms have settled and recurring pressure has been assessed. <button type="button" class="link" data-act="go" data-tab="settings">Unlock in Settings</button>'}</span></p></section>`;
  if(skipped)return `<section class="block is-off">${head}<p class="quiet">Skipped or swapped for something else.</p></section>`;
  const rounds=b.circuit?`<div class="rounds"><span class="label" id="rounds-${j}">Rounds</span>${seg('rounds',j,[[1],[2],[3],[4]],l.rounds?.[j]||2,'Rounds')}<p class="quiet">Rest 20–40 s between moves, 90–120 s between rounds.</p></div>`:'';
  return `<section class="block">${head}${b.plyo?plyoView():''}${rounds}<ul class="exlist">${b.items.map((_,i)=>exerciseView(item(selected,j,i),j,i)).join('')}</ul></section>`;
}
function exerciseView(e,b,i){
  const a=getEntry(b,i),k=key(b,i),id=`${b}:${i}`,open=openEx===id,target=tgt(k)??e.target;
  const prev=lastRecord(e,k),mine=summary(a),was=prev?summary(prev):'';
  const sub=mine?`<span class="ex-logged">${esc(mine)}</span>`:was?`<span class="ex-last">Last time ${esc(was)}</span>`:'';
  return `<li class="ex${a.done?' is-done':''}${open?' is-open':''}${justDone===id?' just':''}">
    <div class="ex-row">
      <button type="button" class="tick" data-act="done" data-b="${b}" data-i="${i}" data-fid="tick:${id}" aria-pressed="${!!a.done}" aria-label="Done: ${esc(e.name)}">${icon('check')}</button>
      <button type="button" class="ex-main" data-act="open" data-b="${b}" data-i="${i}" data-fid="open:${id}" aria-expanded="${open}">
        <span class="ex-text"><span class="ex-name">${esc(e.name)}</span><span class="ex-target">${esc(target)}${e.swappedFrom?` · in place of ${esc(e.swappedFrom)}`:''}</span>${sub}</span>${icon('chev','chev')}
      </button>
    </div>
    ${open?logger(e,b,i,a,k,target,prev,was):''}
  </li>`;
}
function logger(e,b,i,a,k,target,prev,was){
  const id=`${b}:${i}`,ds=`data-b="${b}" data-i="${i}"`;
  const actual={load:'Sets × reps',time:'Seconds held',cardio:'Minutes',interval:'Intervals done'}[e.kind]||'Reps done';
  const custom=tgt(k)!=null&&tgt(k)!==e.target;
  return `<div class="ex-log">
    ${swapView(e,b,i)}
    ${e.tip?`<p class="tip">${esc(e.tip)}</p>`:''}
    ${was?`<button type="button" class="last" data-act="copyLast" ${ds} data-fid="copy:${id}"><span class="last-text"><small>Last time, ${esc(fmtShort(prev.date))}</small><strong>${esc(was)}</strong></span><span class="last-use">Use again</span></button>`:''}
    ${e.kind==='load'?setsView(b,i,a):`<div class="f"><label for="actual-${id}">${actual}</label><input id="actual-${id}" type="text" maxlength="1000" autocomplete="off" value="${esc(a.actual)}" placeholder="${esc(prev?.actual||target)}" data-in="entry" data-k="actual" ${ds} data-fid="actual:${id}"></div>`}
    <div class="f"><span class="label">Effort <small>${e.kind==='load'?'hardest set, ':''}1 easy · 10 all-out</small></span><div class="scale" role="group" aria-label="Effort out of 10">${Array.from({length:10},(_,n)=>`<button type="button" data-act="effort" data-v="${n+1}" ${ds} data-fid="effort:${id}:${n+1}" aria-pressed="${String(a.effort)===String(n+1)}">${n+1}</button>`).join('')}</div></div>
    <div class="f"><label for="note-${id}">Note</label><input id="note-${id}" type="text" maxlength="20000" autocomplete="off" value="${esc(a.note)}" placeholder="Form, substitution, how it felt" data-in="entry" data-k="note" ${ds} data-fid="note:${id}"></div>
    <div class="f"><label for="target-${id}">Target from now on</label><div class="withlink"><input id="target-${id}" type="text" maxlength="1000" autocomplete="off" value="${esc(target)}" data-change="target" data-key="${k}" data-def="${esc(e.target)}" data-fid="target:${id}">${custom?`<button type="button" class="link" data-act="resetTarget" data-key="${k}" data-fid="reset:${id}">Reset</button>`:''}</div></div>
    <button type="button" class="btn primary wide" data-act="finish" ${ds} data-fid="finish:${id}">${a.done?'Close':'Done'}</button>
  </div>`;
}
// Three alternatives for the same muscles, each with its own last-time line.
function swapView(e,b,i){
  const base=session(selected)[b].items[i],opts=AthleteSwap.options(base),id=`${b}:${i}`,ds=`data-b="${b}" data-i="${i}"`,open=swapMenu===id;
  if(!opts.length)return '';
  const works=n=>(AthleteStretch.WORKS[n]??[]).map(a=>AthleteStretch.AREA[a]).join(', ');
  const choice=(x,from)=>{
    const prev=lastRecord(x,key(b,i)),was=prev?summary(prev):'',on=x.name===e.name;
    return `<li><button type="button" class="alt" data-act="useAlt" data-v="${esc(from?'':x.name)}" ${ds} data-fid="alt:${id}:${esc(x.name)}" aria-pressed="${on}">
      <strong>${esc(x.name)}${from?' <small>(the plan’s)</small>':''}</strong><small>${works(x.name)?`Works ${esc(works(x.name))}`:''}${was?` · last ${esc(was)}`:''}</small></button></li>`;
  };
  return `<div class="swapline"><button type="button" class="link" data-act="swapMenu" ${ds} data-fid="swapMenu:${id}" aria-expanded="${open}">${icon('swap','inline')} ${e.swappedFrom?'Swapped · change':'Swap exercise'}</button>
    ${open?`<ul class="alts">${opts.map(x=>choice(x)).join('')}${e.swappedFrom?choice(base,true):''}</ul><p class="why">Same muscles, different kit. The swap holds on later days too, and each exercise keeps its own weights and suggestions. Days already logged keep what you did.</p>`:''}</div>`;
}
function setsView(b,i,a){
  const id=`${b}:${i}`,ds=`data-b="${b}" data-i="${i}"`,u=esc(S.unit),plan=setPlan(b,i);
  const sug=AthleteSuggest.suggest(plan.prev,plan,S.unit),per=plan.timed?'Seconds':'Reps';
  const counter=(act,label,value,less,more)=>`<div class="f"><span class="label" id="${act}-${id}">${label}</span><div class="stepper counter"><button type="button" data-act="${act}" data-n="-1" ${ds} data-fid="${act}-:${id}" aria-label="${less}">${icon('minus')}</button><output aria-labelledby="${act}-${id}" aria-live="polite">${value}</output><button type="button" data-act="${act}" data-n="1" ${ds} data-fid="${act}+:${id}" aria-label="${more}">${icon('plus')}</button></div></div>`;
  const rows=Array.from({length:plan.sets},(_,s)=>{
    const x=a.sets?.[s]??{},w=setLoad(a,s),hint=sug?trim(sug.loads[s]):'';
    return `<li class="set"><span class="set-n">${s+1}</span>
      <div class="stepper"><button type="button" data-act="step" data-n="-1" data-s="${s}" ${ds} data-fid="less:${id}:${s}" aria-label="Less weight, set ${s+1}">${icon('minus')}</button><input type="number" inputmode="decimal" min="0" step="any" value="${w==null?'':esc(trim(w))}" placeholder="${esc(hint||'0')}" aria-label="Set ${s+1} weight in ${u}${hint?`, suggested ${esc(hint)}`:''}" data-in="set" data-k="load" data-s="${s}" ${ds} data-fid="load:${id}:${s}"><button type="button" data-act="step" data-n="1" data-s="${s}" ${ds} data-fid="more:${id}:${s}" aria-label="More weight, set ${s+1}">${icon('plus')}</button></div>
      <span class="set-x" aria-hidden="true">×</span>
      <input class="set-reps" type="number" inputmode="numeric" min="0" step="1" value="${esc(x.reps)}" placeholder="${plan.reps}" aria-label="Set ${s+1} ${per.toLowerCase()} done" data-in="set" data-k="reps" data-s="${s}" ${ds} data-fid="reps:${id}:${s}">
    </li>`;
  }).join('');
  const why=sug?`Suggested from ${esc(fmtShort(plan.prev.date))}: ${esc(AthleteSuggest.explain(sug,plan))}`:'Log weights and effort today, and next time each set gets a suggested weight.';
  return `<div class="log-grid two">${counter('setCount','Sets',plan.sets,'Fewer sets','More sets')}${counter('repStep',`${per} per set`,plan.reps,`Fewer ${per.toLowerCase()}`,`More ${per.toLowerCase()}`)}</div>
    <div class="f"><div class="sets-head"><span class="label">Weight (${u}) × ${per.toLowerCase()}, each set</span>${sug?`<button type="button" class="link" data-act="fillSuggested" ${ds} data-fid="fill:${id}">Use suggestions</button>`:''}</div>
    <ol class="sets">${rows}</ol><p class="why">${why}</p></div>`;
}
/* ---------- Nutrition ---------- */
const FOOD_UNIT={protein:'g',kcal:'kcal'};
const foodKind=k=>k.startsWith('protein')?'protein':'kcal';
const num=n=>Number(n).toLocaleString('en-US');
function setFood(s,k,v){
  const f=S.food[s]??(S.food[s]={});
  if(v==null)delete f[k];else f[k]=v;
  if(!Object.keys(f).length)delete S.food[s];
}
// One line per total: the number, a bar with the target range marked on it, and where it stands.
function fuelRow(k,label,v){
  const t=dayTargets(selected),min=t[k+'Min'],max=t[k+'Max'],u=FOOD_UNIT[k],st=AthleteFood.status(v,min,max);
  // Extra protein is fine; extra calories are not.
  const tone=st==='in'||(st==='over'&&k==='protein')?'good':st==='over'?'over':st;
  const words=st==='unset'?`Target ${num(min)}–${num(max)} ${u}`
    :st==='under'?`${num(min-v)} ${u} to reach ${num(min)}–${num(max)}`
    :st==='in'?`In range (${num(min)}–${num(max)} ${u})`
    :k==='protein'?`Target reached (${num(min)}–${num(max)} ${u})`:`${num(v-max)} ${u} over ${num(max)}`;
  const top=Math.max(max*1.25,v??0),pct=x=>Math.min(100,100*x/top).toFixed(1);
  return `<div class="fuel is-${tone}">
    <div class="fuel-top"><label for="food-${k}">${label} <small>(${u})</small></label>
    <input id="food-${k}" type="number" inputmode="numeric" min="0" max="${AthleteFood.LIMITS[k]}" step="1" value="${v??''}" placeholder="–" data-change="food" data-k="${k}" data-fid="food:${k}"></div>
    <div class="fuel-bar" aria-hidden="true"><span class="fuel-band" style="left:${pct(min)}%;width:${(pct(max)-pct(min)).toFixed(1)}%"></span>${v?`<span class="fuel-fill" style="width:${pct(v)}%"></span>`:''}</div>
    <p class="fuel-words">${esc(words)}</p>
  </div>`;
}
// The day's ranges: the calorie ceiling follows Apple Health active calories when there are some.
const dayTargets=s=>AthleteFood.budget(S.foodTargets,S.active[s]??null);
function activeRow(){
  const a=S.active[selected]??null,t=dayTargets(selected);
  return `<div class="fuel active-row">
    <div class="fuel-top"><label for="food-active">Active calories <small>(Apple Health)</small></label>
    <span class="withbtn"><button type="button" class="btn" data-act="pasteActive" data-fid="pasteActive">Paste</button><input id="food-active" type="number" inputmode="numeric" min="0" max="${AthleteFood.ACTIVE_MAX}" step="1" value="${a??''}" placeholder="–" data-change="active" data-fid="food:active"></span></div>
    <p class="fuel-words">${a==null?'Run your Health Shortcut, then tap Paste (setup in Settings). Without it, the calorie range stands as set.'
      :`Calorie budget today: ${num(t.kcalMin)}–${num(t.kcalMax)} kcal. ${t.kcalMax===S.foodTargets.kcalMax?'That is the top of your range.':`Half of your active calories above 300 is added to ${num(S.foodTargets.kcalMin)}, up to ${num(S.foodTargets.kcalMax)}.`}`}</p>
  </div>`;
}
function setActive(s,v,from){
  const before=S.active[s];
  if(v==null)delete S.active[s];else S.active[s]=v;
  save();render();
  if(v!=null)toast(`${from}: ${num(v)} active kcal for ${s===today()?'today':fmtShort(s)}`,()=>{if(before==null)delete S.active[s];else S.active[s]=before;save();render()});
}
async function pasteActive(){
  let text='';
  try{text=await navigator.clipboard.readText()}catch(e){toast('Couldn’t read the clipboard. Type the number instead.');return}
  const v=AthleteFood.readActive(text);
  if(v==null){toast('No active calories on the clipboard. Run the Shortcut first.');return}
  setActive(selected,v,'Pasted from Health');
}
// The Shortcut can also open the app's address with ?active=540 (and &date=YYYY-MM-DD).
// That lands in whichever browser opens the link, so the Home Screen app uses Paste instead.
function activeFromLink(){
  if(typeof location==='undefined'||!location.search)return;
  const q=new URLSearchParams(location.search);
  if(!q.has('active'))return;
  const v=AthleteFood.readActive(q.get('active')),d=q.get('date');
  const s=d&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:today();
  history.replaceState?.(null,'',location.pathname);
  if(v==null){toast('That link had no active calories in it.');return}
  selected=s;setActive(s,v,'From Health');
}
const outTag=o=>o.checked?'':' (estimate)';
// Once calories are logged and protein is short: what still fits, best protein per calorie first.
function restTip(f){
  if(f.kcal==null||f.protein==null)return '';
  const t=dayTargets(selected),r=AthleteKitchen.rest(f,t,AthleteKitchen.clean(S.kitchen.picks).snack);
  if(!r.proteinLeft)return '';
  const best=r.fits[0];
  if(!best)return `<p class="notice plain-note">${r.proteinLeft} g protein to go and no snack fits under ${num(t.kcalMax)} kcal today. A protein shake (+24 g, 120 kcal) is the smallest step over, and protein matters more than a few calories.</p>`;
  return `<p class="notice plain-note">${r.proteinLeft} g protein to go, ${num(r.kcalLeft)} kcal left. Best fit: ${esc(best.name.toLowerCase())} (+${best.protein} g, ${best.kcal} kcal). <button type="button" class="link" data-act="quickFood" data-id="menu:${best.id}" data-fid="rest:${best.id}">Add it</button></p>`;
}

/* ---------- Eat: one day's meals ---------- */
// Five places in a day. Lunch and dinner alternate between the two preps day by day, so
// both get eaten while fresh. A slot holds what was planned unless you pick something else.
const SLOTS=[['breakfast','Breakfast','breakfast'],['lunch','Lunch','prep'],['dinner','Dinner','prep'],['snack1','Snack','snack'],['snack2','Snack','snack']];
const dayNum=s=>Math.round(date(s).getTime()/864e5);
function planned(s,slot){
  const p=AthleteKitchen.clean(S.kitchen.picks),odd=dayNum(s)%2;
  const id={breakfast:p.breakfast[0],lunch:p.prep[odd%p.prep.length],dinner:p.prep[(odd+1)%p.prep.length],snack1:p.snack[0],snack2:p.snack[1]}[slot];
  return id?`menu:${id}`:null;
}
// What a pick is: a menu recipe, an eating-out order or a rough estimate.
function itemOf(pick){
  if(!pick)return null;
  if(pick.startsWith('menu:')){const r=AthleteKitchen.byId(pick.slice(5));return r&&{name:r.name,...AthleteKitchen.macros(r)}}
  if(pick.startsWith('out:')){const o=AthleteKitchen.order(pick.slice(4));return o&&{name:`${o.place}: ${o.name}`,kcal:o.kcal,protein:o.protein,estimate:!o.checked}}
  if(pick.startsWith('quick:')){const q=AthleteFood.QUICK.find(x=>x.id===pick.slice(6));return q&&{name:`${q.label} (rough estimate)`,kcal:q.kcal,protein:q.protein,estimate:true}}
  return null;
}
const mealOf=(s,slot)=>S.meals[s]?.[slot]??null;
const pickOf=(s,slot)=>mealOf(s,slot)?.pick??planned(s,slot);
// Eaten meals add to the day's totals; untick takes back exactly what was added.
function addTotals(s,kcal,protein){
  // Back down to nothing reads as unset, so an untick leaves no logged zero behind.
  for(const [k,v] of [['kcal',kcal],['protein',protein]]){const n=Math.min(AthleteFood.LIMITS[k],(S.food[s]?.[k]??0)+v);setFood(s,k,n>0?n:null)}
}
function setMeal(s,slot,m){
  const day=S.meals[s]??(S.meals[s]={});
  if(m)day[slot]=m;else delete day[slot];
  if(!Object.keys(day).length)delete S.meals[s];
}
function eatSlot(slot){
  const s=selected,m=mealOf(s,slot),pick=pickOf(s,slot),it=itemOf(pick);
  if(m?.eaten){
    addTotals(s,-m.kcal,-m.protein);
    setMeal(s,slot,pick===planned(s,slot)?null:{pick,eaten:false});
  }else{
    if(!it){openK=`meal:${slot}`;render();return}
    addTotals(s,it.kcal,it.protein);
    setMeal(s,slot,{pick,eaten:true,kcal:it.kcal,protein:it.protein});
    buzz();
  }
  save();render();
}
function chooseSlot(slot,pick){
  const s=selected,m=mealOf(s,slot),it=itemOf(pick);if(!it)return;
  if(m?.eaten){addTotals(s,it.kcal-m.kcal,it.protein-m.protein);setMeal(s,slot,{pick,eaten:true,kcal:it.kcal,protein:it.protein})}
  else setMeal(s,slot,pick===planned(s,slot)?null:{pick,eaten:false});
  save();render();
}

/* ---------- Kitchen: a day of food, like a day of training ---------- */
// Rows open and close like exercises: one open at a time (openK), and inside a meal,
// "Had something else" shows the alternatives (chooseK).
function kRow(id,{tick,name,sub,body,pressed=false,label}){
  const open=openK===id;
  return `<li class="ex${pressed?' is-done':''}${open?' is-open':''}${justDone===id?' just':''}">
    <div class="ex-row">
      ${tick?`<button type="button" class="tick" ${tick} data-fid="tick:${esc(id)}" aria-pressed="${pressed}" aria-label="${esc(label??name)}">${icon('check')}</button>`:''}
      <button type="button" class="ex-main${tick?'':' notick'}" data-act="openK" data-id="${esc(id)}" data-fid="openK:${esc(id)}" aria-expanded="${open}">
        <span class="ex-text"><span class="ex-name">${esc(name)}</span><span class="ex-target">${sub}</span></span>${icon('chev','chev')}
      </button>
    </div>
    ${open?`<div class="ex-log">${body()}</div>`:''}
  </li>`;
}
const moves=list=>`<ol class="moves">${list.map(([n,d,c])=>`<li><span class="move-head"><strong>${esc(n)}</strong><span>${esc(d)}</span></span>${c?`<span class="move-cue">${esc(c)}</span>`:''}</li>`).join('')}</ol>`;
function alternatives(slot,type,current){
  const K=AthleteKitchen,p=K.clean(S.kitchen.picks)[type],rest=K.RECIPES.filter(r=>r.slot===type&&!p.includes(r.id)).map(r=>r.id);
  const opt=(pick,label,sub)=>`<li><button type="button" class="menu-item" data-act="chooseSlot" data-slot="${slot}" data-id="${esc(pick)}" data-fid="choose:${slot}:${esc(pick)}" aria-pressed="${pick===current}"><span class="tickmark">${icon('check')}</span><span class="ex-text"><span class="ex-name">${esc(label)}</span><span class="ex-target">${esc(sub)}</span></span></button></li>`;
  const rec=id=>{const r=K.byId(id),m=K.macros(r);return opt(`menu:${id}`,r.name,`${m.kcal} kcal · ${m.protein} g`)};
  const group=(title,items)=>items.length?`<p class="aisle">${title}</p><ul class="menu">${items.join('')}</ul>`:'';
  return `<div class="alts">
    ${group('Ate out',type==='snack'?[]:K.OUT.flatMap(o=>['swap','usual'].map(w=>opt(`out:${o.id}:${w}`,`${o.place}: ${o[w].name}`,`${num(o[w].kcal)} kcal · ${o[w].protein} g${w==='swap'?' · lighter':''}${o.checked?'':' · estimate'}`))))}
    ${group(p.length?'Something else from the menu':'From the menu',[...p.filter(id=>`menu:${id}`!==current),...rest].map(rec))}
    ${group('Not sure what it was',AthleteFood.QUICK.map(q=>opt(`quick:${q.id}`,`${q.label}, rough estimate`,`${q.kcal} kcal · ${q.protein} g`)))}
  </div>`;
}
function mealRow(slot,label,type){
  const s=selected,m=mealOf(s,slot),pick=pickOf(s,slot),it=itemOf(pick),eaten=!!m?.eaten,id=`meal:${slot}`;
  const kcal=eaten?m.kcal:it?.kcal,protein=eaten?m.protein:it?.protein;
  const sub=it?`${esc(label)} · ${num(kcal)} kcal · ${protein} g protein${it.estimate?' · estimate':''}`:`${esc(label)} · nothing planned yet`;
  return kRow(id,{tick:`data-act="eatSlot" data-slot="${slot}"`,pressed:eaten,name:it?.name??'Choose what to eat',sub,label:`Eaten: ${label}`,body:()=>{
    const r=pick?.startsWith('menu:')&&AthleteKitchen.byId(pick.slice(5));
    const how=r?AthleteKitchen.EAT[r.id]:it?[[it.name,`${num(kcal)} kcal`,'Tick it when you’ve eaten.']]:[];
    const alt=chooseK||!it;
    return `${how.length?moves(how):''}
      ${it?`<p class="why">${num(kcal)} kcal · ${protein} g protein${it.estimate?' (estimate)':''}</p>`:'<p class="why">Nothing on the menu for this meal yet. Pick this week’s menu under This week, or choose below.</p>'}
      ${it?`<button type="button" class="btn primary wide" data-act="eatSlot" data-slot="${slot}" data-close="1" data-fid="eaten:${slot}">${eaten?'Close':'Eaten'}</button>`:''}
      ${it?`<p class="center"><button type="button" class="link" data-act="chooseK" data-fid="chooseK:${slot}" aria-expanded="${alt}">${alt?'Hide other choices':'Had something else?'}</button></p>`:''}
      ${alt?alternatives(slot,type,pick):''}`}});
}
function foodWeek(){
  const start=weekStart(),now=today();
  return `<div class="week">${Array.from({length:7},(_,i)=>{
    const s=plus(start,i),n=SLOTS.filter(([slot])=>mealOf(s,slot)?.eaten).length,pr=S.food[s]?.protein;
    const st={state:n===5?'done':n?'partial':'open',pct:n/5};
    return `<button type="button" class="day${s===selected?' is-selected':''}${s===now?' is-today':''}" data-act="foodDay" data-s="${s}" data-fid="fday:${s}" ${s===now?'aria-current="date"':''} aria-pressed="${s===selected}" aria-label="${esc(fmt(s))}: ${n} of 5 meals"><span class="day-w">${esc(fmt(s,{weekday:'short'}))}</span><span class="day-n">${date(s).getDate()}</span>${mark(st,22)}<span class="day-l">${pr!=null?`${pr} g`:'–'}</span></button>`;
  }).join('')}</div>`;
}
function bars(){
  const f=S.food[selected]??{},t=dayTargets(selected);
  const bar=(k,label)=>{const v=f[k]??null,min=t[k+'Min'],max=t[k+'Max'],st=AthleteFood.status(v,min,max),tone=st==='in'||(st==='over'&&k==='protein')?'good':st==='over'?'over':st;
    const top=Math.max(max*1.15,v??0),pct=x=>Math.min(100,100*x/top).toFixed(1);
    return `<div class="fuel mini is-${tone}"><p class="fuel-head"><span>${label}</span><span><b>${v==null?0:num(v)}</b> of ${num(min)}${min!==max?`–${num(max)}`:''} ${FOOD_UNIT[k]}</span></p>
      <div class="fuel-bar" aria-hidden="true"><span class="fuel-band" style="left:${pct(min)}%;width:${(pct(max)-pct(min)).toFixed(1)}%"></span>${v?`<span class="fuel-fill" style="width:${pct(v)}%"></span>`:''}</div></div>`};
  return bar('protein','Protein')+bar('kcal','Calories');
}
function weekRows(){
  const K=AthleteKitchen,k=S.kitchen,p=K.clean(k.picks),full=K.complete(p),any=p.breakfast.length+p.prep.length+p.snack.length>0;
  const short=id=>K.byId(id).name.split(/,| with /)[0];
  const menu=kRow('menu',{name:'This week’s menu',sub:any?esc([...p.breakfast,...p.prep,...p.snack].map(short).join(' · ')):'Not picked yet. Tap to choose, or let the app pick.',body:()=>{
    const day=K.day(p);
    return `${full?`<p class="why first">A day on this menu: ${num(day.kcal)} kcal and ${num(day.protein)} g protein.</p>`:''}
    <div class="btnrow tight">${full?'':`<button type="button" class="btn primary" data-act="chooseMenu" data-fid="chooseMenu">${any?'Fill the rest for me':'Choose for me'}</button>`}${any?'<button type="button" class="btn" data-act="newWeek" data-fid="newWeek">Start a new week</button>':''}</div>
    ${Object.keys(K.COUNT).map(slot=>`<p class="aisle">${SLOT_NAME[slot][0]} · pick ${K.COUNT[slot]}</p><ul class="menu">${K.RECIPES.filter(r=>r.slot===slot).map(r=>{const m=K.macros(r),on=p[slot].includes(r.id),last=K.clean(k.last)[slot].includes(r.id);
      return `<li><button type="button" class="menu-item" data-act="pickMeal" data-id="${r.id}" data-fid="pick:${r.id}" aria-pressed="${on}"><span class="tickmark">${icon('check')}</span><span class="ex-text"><span class="ex-name">${esc(r.name)}</span><span class="ex-target">${m.kcal} kcal · ${m.protein} g${last?' · last week':''}</span></span></button></li>`}).join('')}</ul>`).join('')}
    <p class="why">Close to, not exactly, the real numbers: computed from ingredient weights with USDA figures.</p>`}});
  const shop=K.groceries(p),buy=shop.filter(g=>!g.pantry),pantry=shop.filter(g=>g.pantry),got=new Set(k.bought),have=buy.filter(g=>got.has(g.name)).length;
  const shopRow=!buy.length?'':kRow('shop',{tick:'data-act="allBought"',pressed:have===buy.length,label:'Everything bought',name:'Shopping list',sub:`${have} of ${buy.length} in the cart`,body:()=>`
    ${K.AISLES.filter(a=>buy.some(g=>g.aisle===a)).map(a=>`<p class="aisle">${esc(a)}</p><ul class="checks">${buy.filter(g=>g.aisle===a).map(g=>`<li><button type="button" class="check" data-act="bought" data-id="${esc(g.name)}" data-fid="buy:${esc(g.name)}" aria-pressed="${got.has(g.name)}"><span class="tickmark">${icon('check')}</span><span>${esc(g.name)}</span><b>${esc(g.qty)}</b></button></li>`).join('')}</ul>`).join('')}
    ${pantry.length?`<p class="why">Check you have ${esc(pantry.map(g=>g.name.toLowerCase()).join(', '))}.</p>`:''}`});
  const steps=K.prep(p),done=new Set(k.prepped),preps=p.prep.map(K.byId),left=steps.filter(st=>!done.has(st.id)).length;
  const prepRow=!steps.length?'':kRow('prep',{tick:'data-act="allPrepped"',pressed:!left,label:'Prep done',name:'Prep day',sub:left?`${steps.length} steps · Sunday, and a smaller batch Wednesday`:'Done for this batch',body:()=>`
    <ol class="checks steps">${steps.map(st=>{const r=st.recipe&&K.byId(st.recipe);return `<li><button type="button" class="check" data-act="prepped" data-id="${esc(st.id)}" data-fid="prep:${esc(st.id)}" aria-pressed="${done.has(st.id)}"><span class="tickmark">${icon('check')}</span><span>${r?`<small>${esc(r.name)}</small>`:''}${esc(st.text)}</span></button></li>`}).join('')}</ol>
    ${preps.length?`<p class="why">Weigh each cooked batch and split it evenly: one container is one meal. On Wednesday, cook the lunch and dinner recipes again at three quarters for Thursday to Saturday.</p>`:''}
    ${preps.concat(p.breakfast.map(K.byId)).map(r=>`<details class="fold inner"><summary>${esc(r.name)}: amounts</summary><p>${r.slot==='prep'?'For 4 portions: ':`For ${r.serves} portions: `}${esc(amountList(r))}.</p></details>`).join('')}`});
  return menu+shopRow+prepRow;
}
function kitchenView(){
  const now=today(),away=selected!==now||weekOffset!==0,f=S.food[selected]??{};
  const n=SLOTS.filter(([slot])=>mealOf(selected,slot)?.eaten).length,st={state:n===5?'done':n?'partial':'open',pct:n/5};
  const name=selected===now?'Today’s food':`${fmt(selected,{weekday:'long'})}’s food`;
  return `${mast(weekNav())}
  ${foodWeek()}
  <section class="hero is-${st.state}">
    <h1>${esc(name)}</h1>
    <div class="hero-line">${mark(st,24)}<p class="hero-status"><strong>${n===5?'All 5 meals eaten':`${n} of 5 meals eaten`}</strong></p>
      ${away?'<button type="button" class="link" data-act="foodDay" data-s="" data-fid="foodToday">Back to today</button>':''}</div>
    ${bars()}
    ${restTip(f)}
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Meals</h2><p class="kind">Tap a meal to see what to do. Tick it when it’s eaten.</p></div></div>
    <ul class="exlist">${SLOTS.map(([slot,label,type])=>mealRow(slot,label,type)).join('')}</ul>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Anything else?</h2><p class="kind">Food outside the five meals, and Apple Health</p></div></div>
    <ul class="exlist">${kRow('extra',{name:'Add food or fix totals',sub:'A shake, a snack, or type the day’s numbers',body:()=>`
      <div class="quickadd" role="group" aria-label="Add">${AthleteFood.QUICK.map(q=>`<button type="button" class="btn" data-act="quickFood" data-id="${q.id}" data-fid="quick:${q.id}"><b>+ ${esc(q.label)}</b> <span>${q.protein} g · ${q.kcal} kcal</span></button>`).join('')}</div>
      ${fuelRow('protein','Protein',f.protein??null)}${fuelRow('kcal','Calories',f.kcal??null)}`})}
    ${kRow('active',{name:'Active calories',sub:S.active[selected]!=null?`${num(S.active[selected])} kcal from Apple Health · budget ${num(dayTargets(selected).kcalMax)} kcal`:'From Apple Health, for a bigger budget on active days',body:()=>activeRow()})}</ul>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>This week</h2><p class="kind">What to cook, buy and prep</p></div></div>
    <ul class="exlist">${weekRows()}</ul>
  </section>`;
}
// Today keeps a single food row; the meals themselves are on the Kitchen tab.
function foodSummary(){
  const f=S.food[selected]??{},t=dayTargets(selected),n=SLOTS.filter(([slot])=>mealOf(selected,slot)?.eaten).length;
  return `<section class="block">
    <div class="block-head"><div><h2>Food</h2><p class="kind">Meals, protein and calories</p></div></div>
    <ul class="exlist"><li class="ex"><div class="ex-row"><button type="button" class="ex-main notick" data-act="openMeals" data-fid="openMeals">
      <span class="ex-text"><span class="ex-name">${n} of 5 meals eaten</span><span class="ex-target">${f.protein??0} of ${num(t.proteinMin)} g protein · ${num(f.kcal??0)} of ${num(t.kcalMax)} kcal</span></span>${icon('right','chev')}
    </button></div></li></ul>
  </section>`;
}
function quickFood(id){
  const r=id.startsWith('menu:')&&AthleteKitchen.byId(id.slice(5)),o=id.startsWith('out:')&&AthleteKitchen.order(id.slice(4));
  const q=r?{label:r.name,...AthleteKitchen.macros(r)}:o?{label:`${o.place}: ${o.name}${outTag(o)}`,kcal:o.kcal,protein:o.protein}:AthleteFood.QUICK.find(x=>x.id===id);if(!q)return;
  const s=selected,before=S.food[s]?{...S.food[s]}:null;
  for(const k of ['protein','kcal'])setFood(s,k,Math.min(AthleteFood.LIMITS[k],(S.food[s]?.[k]??0)+q[k]));
  save();render();
  toast(`${q.label} added: +${q.protein} g protein, +${q.kcal} kcal`,()=>{if(before)S.food[s]=before;else delete S.food[s];save();render()});
}
function foodTotal(k,v){
  const r=AthleteFood.parse(k,v);
  if(!r.ok){toast(`Enter a whole number from 0 to ${num(AthleteFood.LIMITS[k])}`);render();return}
  setFood(selected,k,r.value);save();render();
}
function foodTarget(k,v){
  const r=AthleteFood.parse(foodKind(k),v),next={...S.foodTargets,[k]:r.value};
  if(!r.ok||r.value==null){toast(`Enter a whole number from 0 to ${num(AthleteFood.LIMITS[foodKind(k)])}`);render();return}
  if(!AthleteFood.validTargets(next)){toast('The low end can’t be above the high end');render();return}
  S.foodTargets=next;save();render();toast('Target updated');
}

function extras(l){
  const flagged=[l.shin,l.knee].some(x=>x==='Increasing'||x==='Pain');
  return `${foodSummary()}
  <section class="block">
    <div class="block-head"><div><h2>Anything else?</h2><p class="kind">Tennis, pickleball or other activity</p></div></div>
    ${seg('pick','sport',[['Tennis'],['Pickleball'],['Both'],['Other']],l.sport,'Activity')}
    ${l.sport?`<div class="log-grid two sportrow">
      <div class="f"><label for="sportMin">Minutes</label><input id="sportMin" type="number" inputmode="numeric" min="0" value="${esc(l.sportMin)}" placeholder="60" data-in="field" data-k="sportMin" data-fid="sportMin"></div>
      <div class="f"><span class="label">Effort</span>${seg('pick','sportEffort',[['Easy'],['Moderate'],['Hard']],l.sportEffort,'Activity effort')}</div>
    </div>${l.sportEffort==='Hard'?'<p class="notice plain-note">A hard session on court replaces intervals or a hard circuit. Avoid stacking impact.</p>':''}`:''}
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Body check</h2><p class="kind">Leave blank if you’d rather not track it</p></div></div>
    <div class="f"><span class="label">Shin pressure</span>${seg('pick','shin',SYMPTOM,l.shin,'Shin pressure')}</div>
    <div class="f"><span class="label">Knee</span>${seg('pick','knee',SYMPTOM,l.knee,'Knee sensation')}</div>
    ${flagged?'<p class="notice">Stop the exercise that provokes it. Don’t push through pressure or joint pain. Recurring exertional pressure is worth a sports-medicine assessment.</p>':''}
    <div class="f"><span class="label">The morning after</span>${seg('pick','next',NEXT,l.next,'The morning after')}</div>
  </section>
  <section class="block">
    <div class="block-head"><div><h2><label for="notes">Journal</label></h2></div></div>
    <textarea id="notes" maxlength="20000" placeholder="How did it feel? What should change next time?" data-in="field" data-k="notes" data-fid="notes">${esc(l.notes)}</textarea>
  </section>`;
}

/* ---------- Plan ---------- */
function planView(){
  const n=Math.floor(diff(selected,S.start)/14)+planOffset,start=plus(S.start,n*14),now=today();
  const row=i=>{
    const s=plus(start,i),p=session(s),st=dayState(s),logged=AthleteData.hasLog(S.days[s]);
    const from=swapFrom===s,blocked=!!swapFrom&&!from&&logged;
    const sub=blocked?'Already logged, so it stays put':from?'Tap another day to trade with':shown(p).map(({b})=>b.title).join(' + ')||'Nothing scheduled';
    return `<li class="plan-row${s===now?' is-today':''}${from?' is-from':''}${blocked?' is-blocked':''}">
      <button type="button" class="plan-main" data-act="planDay" data-s="${s}" data-fid="plan:${s}" ${blocked?'disabled':''} ${s===now?'aria-current="date"':''}>
        <span class="plan-date"><span>${esc(fmt(s,{weekday:'short'}))}</span><b>${date(s).getDate()}</b></span>
        <span class="plan-text"><span class="plan-title">${esc(p[1])}</span><span class="plan-sub">${esc(sub)}</span></span>
        ${swapFrom?'':mark(st,24)}
      </button>
      ${swapFrom||logged?'':`<button type="button" class="iconbtn" data-act="swapStart" data-s="${s}" data-fid="swap:${s}" aria-label="Swap ${esc(fmt(s))} with another day">${icon('swap')}</button>`}
    </li>`;
  };
  const weekList=w=>`<h2 class="sub">Week ${w+1} <small>${esc(fmtShort(plus(start,w*7)))} – ${esc(fmtShort(plus(start,w*7+6)))}</small></h2><ul class="planlist">${Array.from({length:7},(_,i)=>row(w*7+i)).join('')}</ul>`;
  return `${mast()}
  <div class="pagehead"><h1>Plan</h1><div class="weeknav tight"><button type="button" class="iconbtn" data-act="cycle" data-n="-1" data-fid="cycle:-1" aria-label="Previous cycle">${icon('left')}</button><span class="weekrange">${n>=0?`Cycle ${n+1}`:'Before start'}</span><button type="button" class="iconbtn" data-act="cycle" data-n="1" data-fid="cycle:1" aria-label="Next cycle">${icon('right')}</button></div></div>
  ${swapFrom?`<div class="swapbar" role="status"><span>Swapping <strong>${esc(fmt(swapFrom))}</strong> · ${esc(session(swapFrom)[1])}</span><button type="button" class="link" data-act="swapCancel" data-fid="swapCancel">Cancel</button></div>`:`<p class="lede">Fourteen days, then it repeats. Tap a day to open it, or ${icon('swap','inline')} to swap two days around.</p>`}
  ${weekList(0)}${weekList(1)}
  <details class="fold"><summary>Rules for rearranging</summary><ul class="plain"><li>Hard tennis replaces intervals or a circuit.</li><li>Avoid heavy lower-body work right before intense tennis.</li><li>Keep a real rest day each week; don’t cram missed sessions.</li><li>Separate two workouts by several hours when you can.</li></ul></details>
  <section class="block">
    <div class="block-head"><div><h2>Return to running</h2><p class="kind">Only once symptoms have settled and recurring pressure has been assessed. Move up after several symptom-free sessions and next mornings.</p></div></div>
    <div role="group" aria-label="Running level"><ol class="ladder">${runLevels.map((x,i)=>`<li><button type="button" data-act="runLevel" data-v="${i}" data-fid="run:${i}" aria-pressed="${S.runLevel===i}" class="${i<S.runLevel?'is-past':''}"><span class="rung">${i+1}</span><span>${esc(x)}</span></button></li>`).join('')}</ol></div>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Plyometric stages</h2><p class="kind">Used in the Plyometrics block on athletic days. Today suggests when to move up or back; you can also set it here.</p></div></div>
    <div role="group" aria-label="Plyometric stage"><ol class="ladder">${AthletePlyo.STAGES.map((x,i)=>`<li><button type="button" data-act="plyoStage" data-v="${i}" data-fid="plyo:${i}" aria-pressed="${S.plyoStage===i}" class="${i<S.plyoStage?'is-past':''}"><span class="rung">${i+1}</span><span>${esc(x.title)}: ${esc(x.drills.map(d=>d.name.toLowerCase()).join(', '))}</span></button></li>`).join('')}</ol></div>
  </section>`;
}
function swap(a,b){
  if(!a||!b||a===b)return false;
  try{AthleteData.date(a);AthleteData.date(b)}catch{toast('Choose a valid date');return false}
  if([S.days[a],S.days[b]].some(AthleteData.hasLog)){toast('Days with notes or logs stay put, to protect your history.');return false}
  if(AthleteData.versionOn(S,a)!==AthleteData.versionOn(S,b)){toast('Days on either side of the plan change can’t be swapped.');return false}
  const before=[S.swaps[a],S.swaps[b]],x=idx(a),y=idx(b);
  const put=(s,v)=>{if(v==null||v===baseIdx(s))delete S.swaps[s];else S.swaps[s]=v};
  put(a,y);put(b,x);swapFrom=null;save();render();
  toast('Sessions swapped',()=>{
    if([S.days[a],S.days[b]].some(AthleteData.hasLog)){toast('Can’t undo: one of those days has been logged since.');return}
    put(a,before[0]);put(b,before[1]);save();render();
  });
  return true;
}

/* ---------- Progress ---------- */
function liftSeries(){
  const by=new Map();
  for(const d of Object.keys(S.days).sort())for(const [k,e] of Object.entries(S.days[d].entries||{})){
    const name=exName(k,e),n=Number(AthleteData.loadInUnit(e,S.unit));
    if(!name||!e.load||!Number.isFinite(n))continue;
    if(!by.has(name))by.set(name,[]);
    by.get(name).push({d,n});
  }
  return [...by].sort((a,b)=>b[1].at(-1).d.localeCompare(a[1].at(-1).d));
}
function spark(points,w=88,h=28){
  if(points.length<2)return '<span class="spark-empty">first entry</span>';
  const ns=points.map(p=>p.n),min=Math.min(...ns),span=(Math.max(...ns)-min)||1;
  const xy=points.map((p,i)=>[(4+i*(w-8)/(points.length-1)).toFixed(1),(h-5-(p.n-min)*(h-10)/span).toFixed(1)]);
  const end=xy.at(-1);
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${xy.map(p=>p.join(',')).join(' ')}"/><circle cx="${end[0]}" cy="${end[1]}" r="2.75"/></svg>`;
}
const trim=n=>String(Math.round(n*100)/100);
function liftRow([name,pts]){
  const last=pts.at(-1).n,delta=last-pts[0].n;
  return `<li><span class="lift-name">${esc(name)}<small>${pts.length} ${pts.length===1?'entry':'entries'}${pts.length>1&&delta?`, ${delta>0?'up':'down'} ${trim(Math.abs(delta))} ${S.unit}`:''}</small></span>${spark(pts)}<span class="lift-now">${trim(last)}<small>${S.unit}</small></span></li>`;
}
function progressView(){
  const ds=Object.keys(S.days).filter(d=>AthleteData.hasLog(S.days[d])).sort().reverse();
  const completed=ds.reduce((sum,d)=>sum+Object.values(S.days[d].entries||{}).filter(e=>e.done).length,0);
  const now=today(),mon=monday(now);
  let planned=0,trained=0;
  for(let i=0;i<7;i++){const c=count(plus(mon,i));if(c.total)planned++;if(c.done)trained++}
  const grid=Array.from({length:28},(_,i)=>{
    const s=plus(mon,i-21),st=dayState(s),future=s>now;
    return `<button type="button" class="cell is-${future&&st.state!=='rest'?'open':st.state}${s===now?' is-today':''}" style="--p:${st.pct/100}" data-act="day" data-s="${s}" data-fid="cell:${s}" aria-label="${esc(fmt(s))}: ${esc(session(s)[1])}, ${esc(stateWord(st))}"></button>`;
  }).join('');
  const lifts=liftSeries();
  const benches=S.bench.map((b,n)=>({b,n})).reverse();
  return `${mast()}
  <div class="pagehead"><h1>Progress</h1></div>
  <p class="tally"><b>${trained}<small>/${planned}</small></b> days trained this week</p>
  <p class="quiet">${ds.length} ${ds.length===1?'day':'days'} and ${completed} ${completed===1?'exercise':'exercises'} logged in all.</p>
  ${jointsView(now)}
  ${proteinView(now)}
  <section class="block">
    <div class="block-head"><div><h2>Last four weeks</h2><p class="kind">Fuller squares mean more of the day’s main work done</p></div></div>
    <div class="gridhead" aria-hidden="true">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div>
    <div class="heat">${grid}</div>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Lifts</h2><p class="kind">Latest weight and the trend since you started logging</p></div></div>
    ${lifts.length?`<ul class="lifts">${lifts.slice(0,6).map(liftRow).join('')}</ul>${lifts.length>6?`<details class="fold inner"><summary>${lifts.length-6} more lifts</summary><ul class="lifts">${lifts.slice(6).map(liftRow).join('')}</ul></details>`:''}`:'<p class="empty">Log a weight on any lift and its trend shows up here.</p>'}
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Benchmarks</h2><p class="kind">Optional retest every 4–6 weeks. Goals are personal milestones, not standards. Skip maximal testing while you have symptoms.</p></div></div>
    ${benches.map(({b,n},j)=>{
      const older=benches[j+1]?.b;
      return `<details class="bench" ${j===0?'open':''}><summary>${esc(fmt(b.date,{weekday:'short',month:'short',day:'numeric',year:'numeric'}))}</summary>
      <ul class="benchlist">${tests.map(([name,unit,goal],i)=>{
        const v=Number(b.values[i]),pct=b.values[i]!==''&&Number.isFinite(v)?Math.max(0,Math.min(100,100*v/goal)):0;
        return `<li><label for="bench-${n}-${i}"><span>${esc(name)}</span><small>Goal ${goal} ${esc(unit)}${older&&older.values[i]!==''?` · was ${esc(older.values[i])}`:''}</small></label><input id="bench-${n}-${i}" type="number" inputmode="decimal" min="0" value="${esc(b.values[i])}" placeholder="–" data-in="bench" data-n="${n}" data-i="${i}" data-fid="bench:${n}:${i}"><span class="meter" aria-hidden="true"><span style="width:${pct}%"></span></span></li>`;
      }).join('')}</ul>
      <button type="button" class="link danger" data-act="delBench" data-n="${n}" data-fid="delBench:${n}">Delete this entry</button></details>`;
    }).join('')}
    <button type="button" class="btn" data-act="addBench" data-fid="addBench">${S.bench.length?'Start a retest':'Record first benchmarks'}</button>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>History</h2></div></div>
    ${ds.length?`<ul class="history">${ds.map(d=>{
      const l=S.days[d],c=count(d),flags=[l.shin&&l.shin!=='None'&&`Shins: ${l.shin.toLowerCase()}`,l.knee&&l.knee!=='None'&&`Knee: ${l.knee.toLowerCase()}`,l.next&&l.next!=='Normal'&&`Next morning: ${l.next.toLowerCase()}`].filter(Boolean);
      return `<li><button type="button" class="hist" data-act="day" data-s="${d}" data-fid="hist:${d}"><span class="hist-top"><span class="hist-date">${esc(fmt(d))}</span><span class="hist-count">${c.total?`${c.done}/${c.total}`:''}</span></span><span class="hist-title">${esc(session(d)[1])}${l.sport?` <span class="hist-extra">+ ${esc(l.sport==='Both'?'tennis & pickleball':l.sport.toLowerCase())}${l.sportMin?` ${esc(l.sportMin)} min`:''}</span>`:''}</span>${l.notes?`<span class="hist-notes">${esc(l.notes)}</span>`:''}${flags.length?`<span class="hist-flags">${esc(flags.join(' · '))}</span>`:''}</button></li>`;
    }).join('')}</ul>`:'<p class="empty">Days you log will collect here, newest first.</p>'}
  </section>
  <details class="fold"><summary>How to progress</summary><p>The goal is better conditioning and steady fat loss, with a resilient body that moves well for tennis. Lifting holds on to muscle while you eat less; cardio builds the engine. Holding your weights steady while your bodyweight drops is a win. Count it as progress when conditioning improves, movement looks cleaner, you tolerate more court time, and shoulders, elbows and knees feel normal the next morning, not only when weights go up. Change one thing at a time, and only when recovery is good.</p><ul class="plain"><li><strong>Plyometrics.</strong> Four stages: landing mechanics, low hops, lateral bounds to a stick, then repeated and reactive work. Move up after two sessions in a row with no shin or knee symptoms and a normal next morning. If symptoms rise, hold or go back a stage. Impact work pauses while symptoms are present.</li><li><strong>Tennis.</strong> A hard session on court replaces intervals or a hard circuit that week. Don’t stack hard court time, plyometrics and heavy lower-body work without a recovery day between. Missed days just continue the cycle; never catch up by doubling sessions.</li><li><strong>Strength.</strong> When every set reaches the top of the range twice with 2–3 reps in reserve, add 2.5–5% weight.</li><li><strong>Suggested weights.</strong> Each set starts from the same set last time. Effort 8 (about 2 reps left) holds the weight; each point easier adds about 2.5%, each point harder takes about 2.5% off. Each extra rep per set takes off about 2.5%, each rep fewer adds it. Timed carries move one step for an easy (6 or less) or very hard (9–10) effort. Rounded to 5 lb or 2.5 kg, and always yours to change.</li><li><strong>Endurance.</strong> Add 5–10 seconds or a few reps; later add a round.</li><li><strong>Easy cardio.</strong> Add about 5 minutes when it’s well tolerated; keep it conversational.</li><li><strong>Intervals.</strong> Add one round before pushing output.</li><li><strong>Power.</strong> Stop when quality drops; don’t chase exhaustion.</li></ul></details>`;
}
// Success on the tennis plan is how joints answer the next morning, not only heavier lifts.
function jointsView(now){
  const days=Array.from({length:14},(_,i)=>plus(now,i-13)).map(d=>S.days[d]).filter(l=>l?.next);
  const n=v=>days.filter(l=>l.next===v).length,ok=n('Normal')+n('Sore but improving'),worse=n('Symptoms persist / worsen');
  const stage=AthletePlyo.STAGES[S.plyoStage];
  return `<section class="block">
    <div class="block-head"><div><h2>The morning after</h2><p class="kind">Last 14 days. Fewer worse mornings is progress, as much as heavier weights.</p></div></div>
    ${days.length?`<ul class="hits"><li><b>${ok}<small>/${days.length}</small></b><span>normal or improving<small>${n('Sore but improving')} sore but improving</small></span></li><li><b>${worse}</b><span>worse<small>${worse?'Hold or step back impact work':'None'}</small></span></li></ul>`:'<p class="empty">Answer “How did you feel this morning?” on Today and it collects here.</p>'}
    <p class="quiet">Plyometrics: stage ${S.plyoStage+1}, ${esc(stage.title.toLowerCase())}.</p>
  </section>`;
}
function proteinView(now){
  const min=S.foodTargets.proteinMin;
  const row=n=>{const h=AthleteFood.proteinHits(S.food,now,n,min);return `<li><b>${h.hit}<small>/${n}</small></b><span>last ${n} days<small>${h.logged===n?'every day logged':`${h.logged} of ${n} logged`}</small></span></li>`};
  return `<section class="block">
    <div class="block-head"><div><h2>Protein</h2><p class="kind">Days at ${num(min)} g or more. A day with nothing logged isn’t a hit, and shows in the logged count.</p></div></div>
    <ul class="hits">${row(7)}${row(14)}</ul>
  </section>`;
}
function addBench(){
  const n=S.bench.findIndex(b=>b.date===today());
  if(n>=0){toast('Today’s entry is already open');return}
  S.bench.push({date:today(),values:Array(tests.length).fill('')});save();render();
}
function delBench(n){
  const gone=S.bench[n];if(!gone)return;
  S.bench.splice(n,1);save();render();
  toast('Benchmark entry deleted',()=>{
    if(S.bench.some(b=>b.date===gone.date)){toast('Can’t undo: there’s already an entry for that date.');return}
    S.bench.splice(Math.min(n,S.bench.length),0,gone);save();render();
  });
}

/* ---------- Settings ---------- */
function settingsView(){
  const locked=Object.values(S.days).some(AthleteData.hasLog);
  return `${mast()}
  <div class="pagehead"><h1>Settings</h1></div>
  <section class="block">
    <div class="block-head"><div><h2>Training</h2></div></div>
    <div class="setrow stack"><label for="startDate"><span>Cycle start</span><small>${locked?'Fixed once you’ve logged training, so history stays lined up. Swap days in Plan instead.':'Day 1 of your first 14-day cycle.'}</small></label><input id="startDate" type="date" min="1900-01-01" max="2199-12-31" value="${esc(S.start)}" ${locked?'disabled':''} data-change="start" data-fid="start"></div>
    <div class="setrow"><span class="setlabel"><span>Weight units</span><small>Past entries are converted for display; what you typed is kept.</small></span>${seg('unit','unit',[['lb'],['kg']],S.unit,'Weight units')}</div>
    <div class="setrow"><label for="impact"><span>Impact drills</span><small>Jumps and bounds. Keep off while symptoms are present, and follow your clinician’s guidance before returning to impact.</small></label><button type="button" id="impact" class="switch" role="switch" aria-checked="${S.impact}" data-act="impact" data-fid="impact"><span></span></button></div>
    <p class="quiet">Defaults: strength at 2–3 reps in reserve, easy cardio at 3–4 out of 10, circuits at 2 rounds. Optional sessions really are optional. Short on time? Keep the lifts and do 10 minutes of the cardio.</p>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Nutrition targets</h2><p class="kind">Daily ranges for Today and Progress. Protein counts as hit from the low end.</p></div></div>
    ${[['protein','Protein'],['kcal','Calories']].map(([k,label])=>`<div class="setrow"><span class="setlabel"><span>${label}</span><small>${FOOD_UNIT[k]} a day</small></span><span class="range"><input type="number" inputmode="numeric" min="0" max="${AthleteFood.LIMITS[k]}" step="1" value="${S.foodTargets[k+'Min']}" aria-label="${label}, low end" data-change="foodTarget" data-k="${k}Min" data-fid="foodTarget:${k}Min"><span aria-hidden="true">–</span><input type="number" inputmode="numeric" min="0" max="${AthleteFood.LIMITS[k]}" step="1" value="${S.foodTargets[k+'Max']}" aria-label="${label}, high end" data-change="foodTarget" data-k="${k}Max" data-fid="foodTarget:${k}Max"></span></div>`).join('')}
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Apple Health</h2><p class="kind">Bring in the day’s active calories with an iPhone Shortcut. Set it up once.</p></div></div>
    <ol class="steps-list">
      <li>Open the <b>Shortcuts</b> app, tap <b>+</b>, and name the shortcut <b>Athlete calories</b>.</li>
      <li>Add <b>Find Health Samples</b>. Set Type to <b>Active Energy</b>, add the filter <b>Start Date is today</b>. Allow Health access when asked.</li>
      <li>Add <b>Calculate Statistics</b> and set it to <b>Sum</b>.</li>
      <li>Add <b>Round Number</b>, then <b>Copy to Clipboard</b>.</li>
      <li>Optional: add <b>Show Notification</b> with “Copied. Open Athlete and tap Paste.”</li>
    </ol>
    <p class="quiet">Run it from the Shortcuts widget, Siri or Back Tap, then open this app and tap <b>Paste</b> under Kitchen → Active calories. Run it late in the day for the fullest number; running it again just replaces the day’s number. Health data goes only to your clipboard and this phone’s journal.</p>
    <p class="quiet">The day’s calorie ceiling starts at the low end of your range and adds half of your active calories above 300, up to the high end. With your current range that is ${num(S.foodTargets.kcalMin)} kcal on a quiet day, reaching ${num(S.foodTargets.kcalMax)} at ${num(300+2*(S.foodTargets.kcalMax-S.foodTargets.kcalMin))} active kcal.</p>
  </section>
  <section class="block">
    <div class="block-head"><div><h2>Your journal</h2><p class="kind">${storageOK&&!storageConflict?'Saved on this device only. No account, no sync, no analytics.':'Not saving right now. Export a backup before closing.'}</p></div></div>
    <div class="btnrow"><button type="button" class="btn primary" data-act="export" data-fid="export">Export backup</button><button type="button" class="btn" data-act="import" data-fid="import">Import backup</button></div>
    <p class="quiet">Clearing browser data or removing the app can erase the journal, so export before changing phone, browser or web address. Backups hold your private notes: keep them out of the public repository.</p>
    <div class="btnrow"><button type="button" class="btn" data-act="persist" data-fid="persist">Ask browser to keep data</button></div>
    <p id="persistenceStatus" class="quiet">Asks for protection from automatic storage cleanup where the browser supports it. You still need backups.</p>
  </section>
  ${installView()}`;
}
function changeStart(v){
  if(!v)return;
  try{AthleteData.date(v)}catch{toast('Choose a valid date');render();return}
  if(Object.values(S.days).some(AthleteData.hasLog)){toast('Start date is fixed once training is logged. Swap days in Plan instead.');render();return}
  S.start=v;S.planV2=v;S.planV3=v;S.swaps={};save();render();
}
function downloadFile(content,name) {
  const blob=new Blob([content],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function exportData() {
  try {downloadFile(AthleteData.backup(S),`athlete-backup-${today()}.json`);toast('Backup download requested. Keep the file somewhere safe.');}
  catch(e) {alert('Could not create backup: '+e.message);}
}
function exportRecovery() {downloadFile(recoveryRaw,'athlete-recovery-'+today()+'.json');}
function renderRecovery() {
  document.querySelector('#nav').innerHTML='';
  app.innerHTML=`<div class="view">${mast()}<div class="pagehead"><h1>Let’s protect your journal</h1></div><section class="block"><p>The saved journal could not be read. It has not been overwritten. Download a recovery copy before restoring a backup or starting fresh.</p><div class="btnrow"><button type="button" class="btn primary" data-act="exportRecovery">Download recovery copy</button><button type="button" class="btn" data-act="import">Import backup</button><button type="button" class="btn" data-act="reset">Start fresh</button></div></section></div>`;
}
function resetJournal() {
  if(!confirm('Start an empty journal? This replaces the unreadable saved copy. Download a recovery copy first.'))return;
  const next=AthleteData.empty(today());
  try{const raw=JSON.stringify(next);localStorage.setItem(KEY,raw);persistedRaw=raw;S=next;recoveryRaw=null;storageConflict=false;storageOK=true;render();}
  catch{alert('Could not save a new journal. The original saved copy is unchanged.');}
}
function installView() {
  return `<section class="block">
    <div class="block-head"><div><h2>Use it like an app</h2><p id="offlineStatus" class="kind">${esc(window.offlineMessage||'Checking offline availability…')}</p></div></div>
    <button type="button" id="installButton" class="btn primary" ${window.installPrompt?'':'hidden'} data-act="install">Install Everyday Athlete</button>
    <details class="fold inner"><summary>Install on your phone</summary><p><strong>iPhone / iPad.</strong> Open this site in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered.</p><p><strong>Android.</strong> Use the browser menu’s Install app or Add to Home screen.</p><p>Open the installed app once while online and wait for “Ready offline”. Each browser or installed app may keep separate storage; use Export and Import to move your journal.</p></details>
  </section>`;
}

/* ---------- Kitchen ---------- */
const SLOT_NAME={breakfast:['Breakfast','Pick 1 for the week'],prep:['Lunch and dinner','Pick 2: each covers half your lunches and dinners'],snack:['Snacks','Pick 2: one of each a day']};
const amountList=r=>r.items.filter(([f])=>!AthleteKitchen.FOODS[f].pantry).map(([f,g])=>{const x=AthleteKitchen.FOODS[f];return x.each?`${Math.round(g/x.each*10)/10} × ${f.toLowerCase()}`:`${g} g ${f.toLowerCase()}`}).join(', ');
const kitchenBefore=()=>JSON.parse(JSON.stringify(S.kitchen));
function kitchenUndo(before,msg){save();render();toast(msg,()=>{S.kitchen=before;save();render()})}
function pickMeal(id){
  const r=AthleteKitchen.byId(id);if(!r)return;
  const p=AthleteKitchen.clean(S.kitchen.picks),list=p[r.slot],n=AthleteKitchen.COUNT[r.slot];
  if(list.includes(id))list.splice(list.indexOf(id),1);
  else{if(list.length>=n)list.shift();list.push(id)}
  S.kitchen.picks=p;save();render();
}
function chooseMenu(){
  const before=kitchenBefore();
  S.kitchen.picks=AthleteKitchen.choose(S.kitchen.picks,S.kitchen.last);
  kitchenUndo(before,'Menu filled in. Tap a meal to change it.');
}
function newWeek(){
  const before=kitchenBefore(),p=AthleteKitchen.clean(S.kitchen.picks);
  S.kitchen={picks:{breakfast:[],prep:[],snack:[]},last:p,bought:[],prepped:[]};
  kitchenUndo(before,'New week started. Last week’s picks are marked.');
}
function tickKitchen(list,id){const a=S.kitchen[list],i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);save();render()}

/* ---------- Render & navigation ---------- */
const TABS=[['today','Today'],['plan','Plan'],['kitchen','Kitchen'],['progress','Progress'],['settings','Settings']];
function render(enter){
  if(recoveryRaw!==null){renderRecovery();return}
  const fid=document.activeElement?.dataset?.fid;
  document.querySelector('#nav').innerHTML=TABS.map(([t,n])=>`<button type="button" data-act="go" data-tab="${t}" data-fid="nav:${t}" ${tab===t?'aria-current="page"':''}>${icon(t)}<span>${n}</span></button>`).join('');
  app.innerHTML=`<div class="view view-${tab}${enter?' enter':''}">${tab==='today'?todayView():tab==='plan'?planView():tab==='kitchen'?kitchenView():tab==='progress'?progressView():settingsView()}</div>`;
  if(fid)document.querySelector(`[data-fid="${fid}"]`)?.focus?.({preventScroll:true});
  updateSaveStatus();
}
function go(t){tab=t;planOffset=0;if(t!=='plan')swapFrom=null;render(true);window.scrollTo(0,0)}
function choose(s){selected=s;weekOffset=0;openEx=null;swapMenu=null;go('today')}
function toggleDone(b,i){
  const id=`${b}:${i}`,now=!getEntry(b,i).done,was=dayState(selected).state;
  setEntry(b,i,'done',now);
  if(now){
    buzz();justDone=id;if(openEx===id)openEx=null;
    if(was!=='done'&&dayState(selected).state==='done')toast(`${session(selected)[1]}: done for the day`);
  }
  render();justDone=null;
}
const actions={
  go:d=>go(d.tab),
  today:()=>choose(today()),
  day:d=>choose(d.s),
  week:d=>{weekOffset+=Number(d.n);render()},
  done:d=>toggleDone(+d.b,+d.i),
  open:d=>{const id=d.r??`${d.b}:${d.i}`;openEx=openEx===id?null:id;swapMenu=null;render()},
  swapMenu:d=>{const id=`${d.b}:${d.i}`;swapMenu=swapMenu===id?null:id;render()},
  useAlt:d=>swapExercise(+d.b,+d.i,d.v),
  // Ticking a warm-up or cooldown, or pressing Done inside it. Done on a finished one just closes it.
  routineDone:d=>{
    const r=d.r,l=peek(),closing=openEx===r&&l[r]&&d.fid?.startsWith('finish');
    if(closing){openEx=null;render();return}
    const now=!l[r];dayLog()[r]=now;if(!now)delete S.days[selected][r];tidy();save();
    if(now){buzz();justDone=r;if(openEx===r)openEx=null}
    render();justDone=null;
  },
  finish:d=>{if(getEntry(+d.b,+d.i).done){openEx=null;render()}else toggleDone(+d.b,+d.i)},
  // A weight step on one set. From empty it starts at the suggestion, else the set above.
  step:d=>{
    const b=+d.b,i=+d.i,s=+(d.s??0),n=Number(d.n),a=getEntry(b,i),size=AthleteSuggest.stepFor(S.unit),plan=setPlan(b,i);
    const cur=setLoad(a,s),hint=AthleteSuggest.suggest(plan.prev,plan,S.unit)?.loads[s];
    const from=cur!=null?cur+n*size:hint??(s>0?setLoad(a,s-1):null)??(n>0?size:0);
    editSets(b,i,e=>{slot(e,s).load=trim(Math.max(0,from))});render();
  },
  setCount:d=>{editSets(+d.b,+d.i,(e,plan)=>{const want=Math.max(1,Math.min(10,plan.sets+Number(d.n)));slot(e,want-1);e.sets.length=want});render()},
  repStep:d=>{editSets(+d.b,+d.i,(e,plan)=>{e.reps=String(Math.max(1,Math.min(300,plan.reps+Number(d.n)*(plan.timed?5:1))))});render()},
  fillSuggested:d=>{
    const b=+d.b,i=+d.i,plan=setPlan(b,i),sug=AthleteSuggest.suggest(plan.prev,plan,S.unit);if(!sug)return;
    editSets(b,i,e=>sug.loads.forEach((w,s)=>{const x=slot(e,s);if(x.load==null||x.load==='')x.load=trim(w)}));
    render();toast('Suggested weights filled in. Change any of them.');
  },
  effort:d=>{const b=+d.b,i=+d.i;setEntry(b,i,'effort',String(getEntry(b,i).effort)===d.v?'':d.v);render()},
  copyLast:d=>{
    const b=+d.b,i=+d.i,ex=item(selected,b,i),prev=lastRecord(ex,key(b,i));if(!prev)return;
    if(ex.kind==='load'){
      const plan=setPlan(b,i),sets=AthleteSuggest.setsOf(prev,S.unit,plan.targetReps);
      if(sets.length)editSets(b,i,e=>{e.sets=sets.map(x=>({load:trim(x.w),reps:String(x.r)}));if(prev.reps)e.reps=prev.reps});
    } else if(prev.actual)setEntry(b,i,'actual',prev.actual);
    render();
  },
  resetTarget:d=>{clearTarget(d.key,exItem(d.key)?.target);save();render();toast('Target back to the plan’s default')},
  skip:d=>{
    const b=+d.b,s=selected,flip=()=>{const l=dayLog(s);if(l.skipped[b])delete l.skipped[b];else l.skipped[b]=true;tidy(s);save();render()};
    const skipping=!peek(s).skipped?.[b];flip();
    if(skipping)toast(`Skipped ${session(selected)[b].title.toLowerCase()}`,flip);
  },
  rounds:d=>{
    const l=dayLog(),v=Number(d.v);
    if(l.rounds[d.k]===v)delete l.rounds[d.k];else l.rounds[d.k]=v;
    tidy();save();render();
  },
  pick:d=>{
    const clear=peek()[d.k]===d.v;
    field(d.k,clear?'':d.v);
    if(d.k==='sport'&&clear&&S.days[selected]){const l=S.days[selected];l.sportMin='';l.sportEffort='';tidy();save()}
    render();
  },
  morning:d=>{const y=plus(today(),-1);field('next',d.v,y);render();toast('Noted for yesterday',()=>{field('next','',y);render()})},
  planDay:d=>{if(!swapFrom)choose(d.s);else if(swapFrom===d.s){swapFrom=null;render()}else swap(swapFrom,d.s)},
  swapStart:d=>{swapFrom=d.s;render()},
  swapCancel:()=>{swapFrom=null;render()},
  cycle:d=>{planOffset+=Number(d.n);render()},
  runLevel:d=>{S.runLevel=Number(d.v);save();render()},
  plyoStage:d=>{const was=S.plyoStage,v=Math.max(0,Math.min(AthletePlyo.STAGES.length-1,Number(d.v)));S.plyoStage=v;save();render();toast(`Plyometrics: stage ${v+1}`,()=>{S.plyoStage=was;save();render()})},
  addBench,
  quickFood:d=>quickFood(d.id),
  pasteActive:()=>pasteActive(),
  pickMeal:d=>pickMeal(d.id),
  eatSlot:d=>{const was=mealOf(selected,d.slot)?.eaten;if(d.close&&was){openK=null;render();return}eatSlot(d.slot);if(d.close||!was){if(mealOf(selected,d.slot)?.eaten&&openK===`meal:${d.slot}`)openK=null;justDone=`meal:${d.slot}`;render();justDone=null}},
  openK:d=>{openK=openK===d.id?null:d.id;chooseK=false;render()},
  chooseK:()=>{chooseK=!chooseK;render()},
  chooseSlot:d=>{chooseSlot(d.slot,d.id);chooseK=false;render()},
  foodDay:d=>{selected=d.s||today();if(!d.s)weekOffset=0;openK=null;render()},
  allBought:()=>{const K=AthleteKitchen,buy=K.groceries(K.clean(S.kitchen.picks)).filter(g=>!g.pantry).map(g=>g.name),all=buy.every(n=>S.kitchen.bought.includes(n));S.kitchen.bought=all?[]:buy;save();render()},
  allPrepped:()=>{const K=AthleteKitchen,ids=K.prep(K.clean(S.kitchen.picks)).map(x=>x.id),all=ids.every(n=>S.kitchen.prepped.includes(n));S.kitchen.prepped=all?[]:ids;save();render()},
  openMeals:()=>{openK=null;go('kitchen')},
  chooseMenu:()=>chooseMenu(),
  newWeek:()=>newWeek(),
  bought:d=>tickKitchen('bought',d.id),
  prepped:d=>tickKitchen('prepped',d.id),
  delBench:d=>delBench(+d.n),
  unit:d=>{S.unit=d.v;save();render()},
  impact:()=>{S.impact=!S.impact;save();render()},
  export:()=>exportData(),
  import:()=>document.querySelector('#importFile').click(),
  persist:()=>requestPersistentStorage(),
  install:()=>installApp(),
  exportRecovery:()=>exportRecovery(),
  reset:()=>resetJournal(),
  undo:()=>{const fn=toast.undo;toast.undo=null;clearTimeout(toast.timer);document.querySelector('#snack').hidden=true;fn?.()}
};
const typed={
  entry:(d,v)=>setEntry(+d.b,+d.i,d.k,v),
  set:(d,v)=>editSets(+d.b,+d.i,e=>{const x=slot(e,+d.s);if(v==='')delete x[d.k];else x[d.k]=v}),
  field:(d,v)=>field(d.k,v),
  bench:(d,v,el)=>{
    S.bench[+d.n].values[+d.i]=v;save();
    const goal=tests[+d.i][2],bar=el.parentElement?.querySelector('.meter span');
    if(bar)bar.style.width=(v!==''&&Number.isFinite(Number(v))?Math.max(0,Math.min(100,100*Number(v)/goal)):0)+'%';
  }
};
const changed={
  target:(d,v,el)=>{
    const def=d.def??exItem(d.key)?.target??'',val=v.trim();
    if(!val||val===def)clearTarget(d.key,def);else S.targets[d.key]=val;
    save();
    const shown=tgt(d.key)??def,row=el.closest?.('.ex');
    if(row){row.querySelector('.ex-target').textContent=shown;if(el.value!==shown)el.value=shown}
    toast(val&&val!==def?'Target updated from here on':'Target back to the plan’s default');
  },
  start:(d,v)=>changeStart(v),
  active:(d,v,el)=>{if(el?.validity?.badInput||(String(v).trim()!==''&&AthleteFood.readActive(v)==null)){toast(`Enter a whole number from 0 to ${num(AthleteFood.ACTIVE_MAX)}`);render();return}setActive(selected,String(v).trim()===''?null:AthleteFood.readActive(v),'Saved')},
  food:(d,v,el)=>el?.validity?.badInput?(toast('Enter a whole number'),render()):foodTotal(d.k,v),
  foodTarget:(d,v)=>foodTarget(d.k,v)
};
document.addEventListener?.('click',e=>{
  const el=e.target.closest?.('[data-act]');
  if(el&&!el.disabled)actions[el.dataset.act]?.(el.dataset,el);
});
document.addEventListener?.('input',e=>{const el=e.target;typed[el.dataset?.in]?.(el.dataset,el.value,el)});
document.addEventListener?.('change',e=>{const el=e.target;changed[el.dataset?.change]?.(el.dataset,el.value,el)});
// Swipe the week strip to move a week at a time.
let swipeX=null;
app.addEventListener?.('touchstart',e=>{swipeX=e.target.closest?.('.week')?e.touches[0].clientX:null},{passive:true});
app.addEventListener?.('touchend',e=>{
  if(swipeX===null)return;
  const dx=e.changedTouches[0].clientX-swipeX;swipeX=null;
  if(Math.abs(dx)>48){weekOffset+=dx<0?1:-1;render()}
},{passive:true});

document.querySelector('#importFile').onchange=async event=>{
  const input=event.target,file=input.files[0];if(!file)return;
  try {
    if(file.size>AthleteData.MAX_BYTES)throw new Error('Choose a backup smaller than 4 MB.');
    const candidate=AthleteData.parseBackup(await file.text());
    const logged=Object.values(candidate.days).filter(AthleteData.hasLog).length;
    if(!confirm(`Restore backup with ${logged} logged days and ${candidate.bench.length} benchmark entries? This REPLACES your current journal. Export your current data first if you want to keep it.`))return;
    // Persist before changing memory, so a failed import never discards current work.
    const raw=JSON.stringify(candidate);localStorage.setItem(KEY,raw);
    S=candidate;persistedRaw=raw;storageOK=true;storageConflict=false;recoveryRaw=null;
    selected=today();weekOffset=0;openEx=null;swapFrom=null;tab='today';render();toast('Backup restored and saved on this device');
  } catch(e) {alert(e.name==='QuotaExceededError'?'Not enough storage. Your current journal was kept.':e.name==='SecurityError'?'Browser storage is unavailable. Your current journal was kept.':'Backup not imported. '+(e instanceof SyntaxError?'The file is not valid JSON.':e.message));}
  finally {input.value='';}
};
render();
activeFromLink();
// A first visit pins the cycle start, so day 1 does not slide until something is logged.
if(persistedRaw===null&&storageOK&&recoveryRaw===null)save();
// A journal left open overnight should come back on the new day, not yesterday.
let lastToday=today();
document.addEventListener?.('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||today()===lastToday)return;
  if(selected===lastToday){selected=today();weekOffset=0;openEx=null}
  lastToday=today();render();
});
