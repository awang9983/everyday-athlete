const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const T=require('../stretch.js');
const D=require('../data.js');
const names=list=>list.map(m=>m.name);

test('lower-body days warm up and stretch the legs, upper-body days the shoulders and back',()=>{
 const legs=T.routine([{items:[{name:'Barbell squat',kind:'load'},{name:'Bulgarian split squat',kind:'load'},{name:'Standing calf raise',kind:'load'}]}]);
 assert.equal(legs.warm.moves[0].name,'Easy bike, row or brisk walk');
 assert.equal(legs.warm.moves.at(-1).name,'Ramp-up sets','weighted days end the warm-up with lighter sets');
 assert.ok(names(legs.cool.moves).includes('Half-kneeling hip flexor stretch'));
 assert.ok(names(legs.cool.moves).includes('Wall calf stretch'));
 assert.ok(!names(legs.cool.moves).includes('Doorway chest stretch'));
 assert.equal(legs.cool.moves.at(-1).name,'Slow breathing, lying down');
 const upper=T.routine([{items:[{name:'Barbell bench press',kind:'load'},{name:'Dumbbell row',kind:'load'},{name:'Face pull',kind:'load'}]}]);
 assert.ok(names(upper.warm.moves).includes('Band pull-apart'));
 assert.ok(names(upper.cool.moves).includes('Doorway chest stretch'));
 assert.ok(!names(upper.cool.moves).includes('Standing quad stretch'));
 assert.equal(upper.focus[0],'shoulders');
});
test('cardio-only days get a shorter routine and no ramp-up sets; recovery days get none',()=>{
 const r=T.routine([{items:[{name:'Easy aerobic session',kind:'cardio'}]}]);
 assert.equal(r.warm.moves.length,3);assert.equal(r.cool.moves.length,4);
 assert.ok(!names(r.warm.moves).includes('Ramp-up sets'));
 assert.equal(T.routine([{items:[{name:'Couch stretch',kind:'time'}],mobility:true}]),null);
 assert.equal(T.routine([]),null);
 assert.equal(T.routine([{items:[{name:'Something new',kind:'reps'}]}]),null);
});
test('no move repeats, and every planned exercise has known areas',()=>{
 const src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
 const planned=[...src.matchAll(/ex\('([^']+)'/g)].map(m=>m[1]).filter(n=>!['90/90 hip rotations','Thoracic rotations','Couch stretch','Deep squat hold'].includes(n));
 for(const n of planned)assert.ok(T.WORKS[n],n);
 for(const list of [T.DYNAMIC,T.STATIC])for(const m of list)for(const a of m.areas)assert.ok(T.AREA[a],m.name+' '+a);
 const r=T.routine([{items:Object.keys(T.WORKS).map(name=>({name,kind:'load'}))}]);
 for(const part of [r.warm,r.cool])assert.equal(new Set(names(part.moves)).size,part.moves.length);
});

function harness(){
 let stored=null;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML};
}
test('Today shows a warm-up before the sessions and a cooldown after, except on recovery and rest days',()=>{
 const h=harness();h.run("selected=S.start;go('today')");
 const html=h.html(),warm=html.indexOf('<h2>Warm-up</h2>'),cool=html.indexOf('<h2>Cooldown</h2>'),main=html.indexOf('Lower-body strength A');
 assert.ok(warm>0&&warm<main&&main<cool,'warm-up, then the workout, then the cooldown');
 h.run("openEx='cool';render()");assert.match(h.html(),/Lying hamstring stretch/);
 h.run("selected=plus(S.start,3);go('today')");assert.doesNotMatch(h.html(),/Warm-up/);
 h.run("selected=plus(S.start,6);go('today')");assert.doesNotMatch(h.html(),/Cooldown/);
});
test('skipping a session changes the suggestions',()=>{
 const h=harness();h.run("selected=plus(S.start,9)");
 const before=h.run("routineFor().focus.join()");h.run("actions.skip({b:'2'})");
 assert.notEqual(h.run("routineFor().focus.join()"),before);
});
test('ticking a warm-up is saved, survives validation and never changes the day’s ring',()=>{
 const h=harness();h.run("selected=S.start;actions.routineDone({r:'warm'})");
 const saved=h.stored();assert.equal(saved.days[saved.start].warm,true);
 assert.deepEqual(D.normalize(saved),saved);
 assert.equal(h.run('dayState(S.start).reqDone'),0);
 h.run("actions.routineDone({r:'warm'})");assert.deepEqual(h.stored().days,{},'unticking leaves no empty day behind');
 h.run("openEx='cool';actions.routineDone({r:'cool',fid:'finish:cool'})");
 assert.equal(h.stored().days[saved.start].cool,true);assert.equal(h.run('openEx'),null);
 assert.throws(()=>D.normalize({...saved,days:{[saved.start]:{warm:'yes'}}}));
});
