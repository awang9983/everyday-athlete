const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../data.js');
const P=require('../plyo.js');
// Synthetic data only.
function harness(initial=null){
 let stored=initial;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext(`JSON.stringify(${code})`,ctx)),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent};
}
const check=(shin,knee,next)=>({entries:{},shin,knee,next});

test('the journal format knows the item count of every block on every plan',()=>{
 const h=harness();
 const counts=h.json("plan.map(p=>p.slice(2).map(b=>b.items.length))");
 assert.equal(counts.length,42);
 for(let p=0;p<42;p++)counts[p].forEach((n,j)=>{
  const b=j+2;
  assert.doesNotThrow(()=>D.normalize({start:'2026-01-01',planV2:p<14?'2199-01-01':'2026-01-01',planV3:p<28?'2199-01-01':'2026-01-01',days:{'2026-01-01':{entries:{[`${p}:${b}:${n-1}`]:{done:true}}}},swaps:{},targets:{},bench:[]}),`${p}:${b}:${n-1}`);
  assert.throws(()=>D.normalize({start:'2026-01-01',planV2:p<14?'2199-01-01':'2026-01-01',planV3:p<28?'2199-01-01':'2026-01-01',days:{'2026-01-01':{entries:{[`${p}:${b}:${n}`]:{done:true}}}},swaps:{},targets:{},bench:[]}),`${p}:${b}:${n} is past the end`);
 });
});

test('the tennis plan keeps lower, upper and full-body strength as main work and adds an athletic day each week',()=>{
 const h=harness();
 const days=h.json("PLAN_V2.map(p=>({label:p[0],main:p.slice(2).filter(b=>!b.optional).map(b=>b.title),all:p.slice(2).flatMap(b=>b.items.map(i=>i.name))}))");
 for(const week of [days.slice(0,7),days.slice(7)]){
  const main=week.flatMap(d=>d.main).join(' | ');
  for(const m of [/Lower-body strength/,/Upper-body strength/,/Full-body strength/,/Athletic conditioning/])assert.match(main,m);
 }
 const all=days.flatMap(d=>d.all);
 for(const n of ['Lateral shuffle and stop','Split-step reaction','Deceleration run-in to stick','Rotational medicine ball throw','Bike intervals','Cable external rotation','Prone Y-T raise','Wrist curl and reverse wrist curl','Eccentric wrist extension','Bent-knee calf raise','Hamstring slider curl','Copenhagen plank','Single-leg balance reach'])assert.ok(all.includes(n),n);
 // Existing lifts keep their places, so weights and suggestions carry straight over.
 assert.deepEqual(h.json("PLAN_V2[0][2].items.slice(0,6).map(i=>i.name)"),h.json("PLAN_V1[0][2].items.map(i=>i.name)"));
});

test('plyometric advice: up after two clean sessions, back after a flare, hold when unsure',()=>{
 const ok=check('None','Mild / stable','Normal'),sore=check('None','None','Sore but improving');
 assert.deepEqual(P.advice([ok,sore],0),{move:'up',why:'clean'});
 assert.deepEqual(P.advice([ok],0),{move:'hold',why:'once'});
 assert.deepEqual(P.advice([],0),{move:'hold',why:'start'});
 assert.deepEqual(P.advice([check('Increasing','None','Normal'),ok],2),{move:'down',why:'worse'});
 assert.deepEqual(P.advice([check('None','None','Symptoms persist / worsen'),ok],1),{move:'down',why:'worse'});
 assert.deepEqual(P.advice([check('Pain','None','Normal')],0),{move:'hold',why:'worse'},'nowhere lower to go');
 assert.deepEqual(P.advice([check('None','None',''),ok],0),{move:'hold',why:'unchecked'},'a missing morning check holds');
 assert.deepEqual(P.advice([ok,ok],3),{move:'hold',why:'top'});
 assert.equal(P.STAGES.length,4);
});

test('impact work pauses while a recent body check shows symptoms, and reopens once one shows them settled',()=>{
 const days={'2026-03-01':check('Increasing','None',''),'2026-03-02':{entries:{},notes:'no check'}};
 assert.equal(P.paused(days,'2026-03-02'),true);
 assert.equal(P.paused(days,'2026-03-04'),false,'older than 3 days');
 assert.equal(P.paused({...days,'2026-03-02':check('Mild / stable','None','')},'2026-03-02'),false,'newest check wins');
 assert.equal(P.paused(days,'2026-02-28'),false,'later checks never count for an earlier day');
 const h=harness();h.run("S.impact=true;selected=plus(S.start,1);go('today')");
 assert.match(h.html(),/<h2>Plyometrics<\/h2>/);assert.doesNotMatch(h.html(),/Impact work is paused/);
 h.run("actions.pick({k:'knee',v:'Pain'})");assert.match(h.html(),/Impact work is paused/);
 assert.equal(h.run('count(selected).total'),5,'paused drills leave the ring');
 h.run("actions.pick({k:'knee',v:'Mild / stable'})");assert.doesNotMatch(h.html(),/Impact work is paused/);
});

test('plyometric drills follow the stage, and a logged drill keeps the name it was done as',()=>{
 const h=harness();h.run("S.impact=true;selected=plus(S.start,1);go('today')");
 assert.match(h.html(),/Snap-down to stick/);assert.match(h.html(),/Stage 1 of 4: Landing mechanics/);
 h.run("toggleDone(3,0)");
 const day=h.run('selected'),e=h.stored().days[day].entries['29:3:0'];
 assert.deepEqual(e,{as:'Snap-down to stick',done:true});
 h.run("actions.plyoStage({v:'2'})");assert.equal(h.stored().plyoStage,2);
 h.run("go('today')");assert.match(h.html(),/Snap-down to stick/,'the logged day keeps its drill');
 h.run("selected=plus(S.start,8);go('today')");assert.match(h.html(),/Lateral bound to stick/);assert.match(h.html(),/Stage 3 of 4/);
 h.run("actions.undo()");assert.equal(h.stored().plyoStage,0);
 assert.doesNotThrow(()=>D.normalize(h.stored()));
 assert.throws(()=>D.normalize({...h.stored(),plyoStage:4}));
});

test('Today suggests moving up a stage after two clean sessions, and the suggestion moves it',()=>{
 const h=harness();h.run("S.impact=true;S.start=plus(today(),-20);S.planV2=S.start");
 for(const n of [1,8]){
  h.run(`selected=plus(S.start,${n});toggleDone(3,0);actions.pick({k:'shin',v:'None'});actions.pick({k:'knee',v:'None'});actions.pick({k:'next',v:'Normal'})`);
 }
 h.run("selected=plus(S.start,15);go('today')");
 assert.match(h.html(),/Ready for stage 2: low hops/);
 h.run("actions.plyoStage({v:'1'})");assert.equal(h.stored().plyoStage,1);
});

test('a journal from before the tennis plan keeps every logged day on the first plan',()=>{
 const old={start:'2026-01-01',days:{
  '2026-01-02':{entries:{'1:2:0':{done:true}},notes:'Circuit A'},
  '2026-01-08':{entries:{'7:3:1':{done:true},'7:2:0':{load:'135',unit:'lb',done:true}}}
 },swaps:{'2026-01-05':6,'2026-01-20':3,'2026-01-21':4},targets:{'0:2:0':'3 × 5','1:2:0':'20 reps'},bench:[],unit:'lb',impact:true,runLevel:0};
 const s=D.normalize(old);
 assert.equal(s.planV2,'2026-01-09','the day after the last log');
 assert.deepEqual(s.swaps,{'2026-01-05':6,'2026-01-20':31,'2026-01-21':32},'later swaps move to the same day of the newest plan');
 assert.equal(s.plyoStage,0);
 assert.deepEqual(D.normalize(s),s,'migrates once');
 assert.deepEqual(D.parseBackup(D.backup(s)),s);
 const h=harness(JSON.stringify(s));
 assert.equal(h.run("session('2026-01-02')[2].title"),'Conditioning circuit A');
 assert.equal(h.run("dayState('2026-01-02').reqDone"),1);
 assert.equal(h.run("session('2026-01-09')[0]"),'Athletic B','day 9 of the cycle, on the new plan');
 assert.equal(h.run("idx('2026-01-09')"),36);
 assert.equal(h.run("session('2026-01-09')[2].title"),'Athletic conditioning B');
 // History and suggestions follow the exercise across plans.
 h.run("selected='2026-01-22';openEx='2:0';go('today')");
 assert.equal(h.run("item(selected,2,0).name"),'Trap-bar deadlift');assert.match(h.html(),/Last time/);
 // A custom target carries over to the same lift in the same slot; a slot that changed doesn't inherit one.
 assert.equal(h.run("tgt('28:2:0')"),'3 × 5');
 assert.equal(h.run("tgt('29:2:0')"),undefined);
 h.run("selected='2026-01-15';actions.resetTarget({key:'28:2:0'})");assert.equal(h.run("tgt('28:2:0')"),'3 × 6–8');
 assert.equal(h.stored().targets['0:2:0'],'3 × 5','the first plan keeps its own');
});

test('a fresh journal starts on the newest plan, and the start date moves the switch with it',()=>{
 const s=D.empty('2026-05-04');assert.equal(s.planV2,'2026-05-04');
 assert.deepEqual(D.normalize({start:'2026-05-04',days:{},swaps:{},targets:{},bench:[]}).planV2,'2026-05-04');
 const h=harness();h.run("changeStart('2026-02-02')");assert.equal(h.stored().planV2,'2026-02-02');assert.equal(h.stored().planV3,'2026-02-02');assert.equal(h.run("idx('2026-02-02')"),28);
});

test('entries, swaps and dates that disagree about the plan are rejected',()=>{
 const base=()=>({start:'2026-01-01',planV2:'2026-01-10',days:{},swaps:{},targets:{},bench:[]});
 assert.doesNotThrow(()=>D.normalize({...base(),days:{'2026-01-09':{entries:{'8:2:0':{done:true}}}},swaps:{'2026-01-03':5,'2026-01-11':20}}));
 assert.throws(()=>D.normalize({...base(),days:{'2026-01-09':{entries:{'22:2:0':{done:true}}}}}),'a first-plan day with a tennis-plan entry');
 assert.throws(()=>D.normalize({...base(),days:{'2026-01-12':{entries:{'1:2:0':{done:true}}}}}),'a tennis-plan day with a first-plan entry');
 assert.throws(()=>D.normalize({...base(),swaps:{'2026-01-11':3}}));
 assert.throws(()=>D.normalize({...base(),swaps:{'2026-01-03':17}}));
 assert.throws(()=>D.normalize({...base(),swaps:{'2026-01-03':28}}));
 assert.throws(()=>D.normalize({...base(),planV2:'not-a-date'}));
});

test('days on either side of the switch cannot be swapped',()=>{
 const h=harness();h.run("S.planV2=S.planV3=plus(S.start,3)");
 assert.equal(h.run("swap(plus(S.start,2),plus(S.start,4))"),false);assert.match(h.toast(),/either side of the plan change/);
 assert.equal(h.run("swap(plus(S.start,4),plus(S.start,5))"),true);assert.equal(h.run("idx(plus(S.start,4))"),33);
});

test('Progress counts next mornings and the Plan tab sets the plyometric stage',()=>{
 const h=harness();
 h.run("field('next','Normal',plus(today(),-1));field('next','Symptoms persist / worsen',plus(today(),-2));field('next','Normal',plus(today(),-20));go('progress')");
 assert.match(h.html(),/The morning after/);assert.match(h.html(),/<b>1<small>\/2<\/small><\/b><span>normal or improving/);
 assert.match(h.html(),/Plyometrics: stage 1, landing mechanics/);
 h.run("go('plan')");assert.match(h.html(),/Plyometric stages/);
 h.run("actions.plyoStage({v:'3'})");assert.equal(h.stored().plyoStage,3);assert.match(h.html(),/aria-pressed="true"[^>]*><span class="rung">4/);
});
