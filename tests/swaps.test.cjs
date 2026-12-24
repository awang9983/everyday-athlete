const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const W=require('../swaps.js');
const T=require('../stretch.js');
const D=require('../data.js');

function harness(){
 let stored=null;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent};
}
// Lower B is day 8 of the cycle (plan day 35 on the conditioning plan); its first exercise is the trap-bar deadlift.
const LOWER_B='plus(S.start,7)',TRAP={b:'2',i:'0'};

test('every planned lift and drill offers three alternatives for the same muscles',()=>{
 const src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
 const planned=[...src.matchAll(/ex\('([^']+)','[^']*'(?:,'(\w+)')?/g)].map(m=>({name:m[1],kind:m[2]??'reps'}));
 const mobility=['90/90 hip rotations','Thoracic rotations','Couch stretch','Deep squat hold'];
 for(const ex of planned){
  const opts=W.options(ex);
  if(ex.kind==='cardio'||ex.kind==='interval'||mobility.includes(ex.name)){assert.equal(opts.length,0,ex.name);continue}
  assert.equal(opts.length,3,ex.name);
  assert.equal(new Set(opts.map(o=>o.name)).size,3,ex.name);
  for(const o of opts){
   assert.notEqual(o.name,ex.name);
   assert.ok(T.WORKS[o.name],`${o.name} needs areas in stretch.js`);
   const shared=T.WORKS[o.name].filter(a=>T.WORKS[ex.name].includes(a));
   assert.ok(shared.includes(T.WORKS[ex.name][0])||shared.length>=2,`${o.name} works what ${ex.name} works`);
  }
 }
 assert.deepEqual(W.options({name:'Trap-bar deadlift',kind:'load'}).map(o=>o.name),['Barbell deadlift','Dumbbell deadlift','Romanian deadlift']);
});

test('a swap shows today and on later cycles, and survives validation',()=>{
 const h=harness();
 h.run(`selected=${LOWER_B};openEx='2:0';actions.swapMenu(${JSON.stringify(TRAP)})`);
 assert.match(h.html(),/Barbell deadlift/);assert.match(h.html(),/Works hamstrings, glutes, back, quads/);
 h.run(`actions.useAlt({...${JSON.stringify(TRAP)},v:'Barbell deadlift'})`);
 assert.match(h.html(),/<span class="ex-name">Barbell deadlift<\/span><span class="ex-target">3 × 5–6 · in place of Trap-bar deadlift/);
 assert.equal(h.stored().subs['Trap-bar deadlift'],'Barbell deadlift');
 h.run(`selected=plus(S.start,21);render()`);
 assert.match(h.html(),/<span class="ex-name">Barbell deadlift/);
 assert.deepEqual(D.normalize(h.stored()),h.stored());
 assert.throws(()=>D.normalize({...h.stored(),subs:{'Trap-bar deadlift':7}}));
});

test('a swapped exercise keeps its own history and suggestions',()=>{
 const h=harness();
 // Trap bar logged in cycle 1, then swapped for the barbell deadlift in cycle 2.
 h.run(`selected=${LOWER_B};typed.set({...${JSON.stringify(TRAP)},s:'0',k:'load'},'275');actions.effort({...${JSON.stringify(TRAP)},v:'8'})`);
 h.run(`selected=plus(S.start,21);actions.useAlt({...${JSON.stringify(TRAP)},v:'Barbell deadlift'})`);
 assert.equal(h.run('setPlan(2,0).prev'),undefined,'no barbell deadlift yet, so no suggestion from the trap bar');
 h.run(`typed.set({...${JSON.stringify(TRAP)},s:'0',k:'load'},'225');actions.effort({...${JSON.stringify(TRAP)},v:'8'})`);
 const e=h.stored().days[h.run('plus(S.start,21)')].entries['35:2:0'];
 assert.equal(e.as,'Barbell deadlift');assert.equal(e.sets[0].load,'225');
 // Cycle 3 suggests from the barbell, and cycle 1 still reads as the trap bar.
 h.run(`selected=plus(S.start,35)`);
 assert.equal(h.run('setPlan(2,0).prev.sets[0].load'),'225');
 h.run(`selected=${LOWER_B};render()`);
 assert.match(h.html(),/<span class="ex-name">Trap-bar deadlift/);
 assert.equal(h.run('liftSeries().map(x=>x[0]).sort().join()'),'Barbell deadlift,Trap-bar deadlift');
});

test('swapping to an exercise already in the plan picks up its history',()=>{
 const h=harness();
 // Romanian deadlift is day 1, block 2, item 1.
 h.run(`selected=S.start;typed.set({b:'2',i:'1',s:'0',k:'load'},'155');actions.effort({b:'2',i:'1',v:'8'})`);
 h.run(`selected=${LOWER_B};actions.useAlt({...${JSON.stringify(TRAP)},v:'Romanian deadlift'})`);
 assert.equal(h.run('setPlan(2,0).prev.sets[0].load'),'155');
 assert.equal(h.run('item(selected,2,0).tip'),'Hinge at hips with soft knees and a neutral back.');
});

test('the warm-up follows the swap, and going back to the plan or undoing restores it',()=>{
 const h=harness();h.run(`selected=plus(S.start,4)`);
 // Full body: Hanging knee raise (core) swapped to Lying leg raise (core, hips).
 h.run(`actions.useAlt({b:'2',i:'5',v:'Lying leg raise'})`);
 assert.ok(h.run('routineFor().warm.moves.length')>0);
 assert.equal(h.run(`AthleteStretch.load([{items:[item(selected,2,5)]}]).hips`),1);
 h.run(`actions.useAlt({b:'2',i:'5',v:''})`);
 assert.match(h.toast(),/Back to Hanging knee raise/);
 assert.equal(JSON.stringify(h.stored().subs),'{}');
 h.run(`actions.undo()`);
 assert.equal(h.stored().subs['Hanging knee raise'],'Lying leg raise');
});

test('swapping a slot already logged that day moves the entry with it, and Undo puts it back',()=>{
 const h=harness();
 h.run(`selected=${LOWER_B};typed.set({...${JSON.stringify(TRAP)},s:'0',k:'load'},'185');actions.useAlt({...${JSON.stringify(TRAP)},v:'Dumbbell deadlift'})`);
 const id=h.run(LOWER_B),e=()=>h.stored().days[id].entries['35:2:0'];
 assert.equal(e().as,'Dumbbell deadlift');assert.equal(e().sets[0].load,'185');
 h.run('actions.undo()');
 assert.equal(e().as,undefined);assert.equal(h.stored().subs['Trap-bar deadlift'],undefined);
 h.run('actions.done({b:"2",i:"1"})');
 assert.equal(e().as,undefined,'other slots are untouched');
});
