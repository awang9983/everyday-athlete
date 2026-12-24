const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../data.js');
// Synthetic data only.
function harness(initial=null){
 let stored=initial;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext(`JSON.stringify(${code})`,ctx)),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent};
}

const minutes=t=>/min warm-up/.test(t)?22:Number(t.match(/^(\d+) min/)?.[1]??0);

test('cardio is main work: at least 120 minutes a week without the optional sessions',()=>{
 const h=harness();
 const days=h.json("PLAN_V3.map(p=>p.slice(2).filter(b=>!b.optional))");
 for(const week of [days.slice(0,7),days.slice(7)]){
  const cardio=week.flat().flatMap(b=>b.items).filter(e=>e.kind==='cardio'||e.kind==='interval').reduce((n,e)=>n+minutes(e.target),0);
  const circuit=week.flat().some(b=>b.circuit)?18:0;
  assert.ok(cardio+circuit>=120,`${cardio} + ${circuit}`);
  assert.equal(week.filter(d=>!d.length).length,1,'one full rest day');
  const main=week.flat().map(b=>b.title).join(' | ');
  for(const m of [/Lower-body strength/,/Upper-body strength/,/Full-body strength/,/Athletic conditioning/])assert.match(main,m);
 }
 for(const b of days.flat())if(/strength/.test(b.title))assert.equal(b.items.length,6,b.title);
});

test('no single-leg Romanian deadlift anywhere; full days hinge with kettlebell swings',()=>{
 const h=harness();
 const names=h.json("PLAN_V3.map(p=>p.slice(2).flatMap(b=>b.items.map(i=>i.name)))");
 assert.ok(!names.flat().includes('Single-leg Romanian deadlift'));
 for(const d of [4,11])assert.ok(names[d].includes('Kettlebell swing'));
 h.run("selected=plus(S.start,4);go('today')");assert.match(h.html(),/Kettlebell swing/);assert.match(h.html(),/Cardio intervals/);
});

test('a tennis-plan journal switches the day after its last log and keeps history, swaps and targets',()=>{
 const old={start:'2026-01-01',planV2:'2026-01-05',days:{
  '2026-01-01':{entries:{'0:2:0':{load:'135',unit:'lb',done:true}}},
  '2026-01-05':{entries:{'18:2:2':{load:'40',unit:'lb',done:true},'18:2:1':{load:'50',unit:'lb',done:true}}}
 },swaps:{'2026-01-09':23,'2026-01-10':22},subs:{},targets:{'14:2:6':'3 × 12','0:2:0':'5 × 5'},bench:[],unit:'lb',impact:false,runLevel:0};
 const s=D.normalize(old);
 assert.equal(s.planV2,'2026-01-05');assert.equal(s.planV3,'2026-01-06');
 assert.deepEqual(s.swaps,{'2026-01-09':37,'2026-01-10':36});
 assert.deepEqual(D.normalize(s),s,'migrates once');assert.deepEqual(D.parseBackup(D.backup(s)),s);
 const h=harness(JSON.stringify(s));
 h.run("selected='2026-01-05';go('today')");assert.match(h.html(),/Single-leg Romanian deadlift/,'the logged day reads as it was done');
 assert.equal(h.run("session('2026-01-06')[0]"),'Aerobic','the cycle carries on where it was');
 h.run("selected='2026-01-12'");
 assert.equal(h.run("item(selected,2,1).name"),'Dumbbell bench press');assert.equal(h.run('setPlan(2,1).prev.load'),'50');
 assert.equal(h.run("tgt('28:2:4')"),'3 × 12','a target follows its exercise to a new place in the block');
 assert.equal(h.run("tgt('28:2:0')"),'5 × 5','also from the first plan');
});

test('an unlogged tennis-plan journal never puts the new plan before the tennis plan',()=>{
 const s=D.normalize({start:'2026-01-01',planV2:'2026-01-10',days:{},swaps:{},targets:{},bench:[]});
 assert.equal(s.planV3,'2026-01-10');
 assert.throws(()=>D.normalize({...s,planV3:'2026-01-09'}));
 assert.throws(()=>D.normalize({...s,planV3:'2026-01-20',days:{'2026-01-12':{entries:{'30:2:0':{done:true}}}}}));
});
