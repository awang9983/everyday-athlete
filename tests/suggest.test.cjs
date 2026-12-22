const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const G=require('../suggest.js');
const D=require('../data.js');
const plan=(sets,reps,extra={})=>({sets,reps,timed:false,targetReps:reps,...extra});

test('targets turn into planned sets and reps',()=>{
 assert.deepEqual(G.parseTarget('3 × 6–8'),{sets:3,reps:6,timed:false});
 assert.deepEqual(G.parseTarget('2 × 8/leg'),{sets:2,reps:8,timed:false});
 assert.deepEqual(G.parseTarget('3 × 30 sec'),{sets:3,reps:30,timed:true});
 assert.deepEqual(G.parseTarget('12 reps'),{sets:1,reps:12,timed:false});
});
test('effort 8 at the same reps keeps the weight; easier goes up, harder comes down',()=>{
 const prev=e=>({sets:[{load:'135',reps:'8'}],effort:e,unit:'lb'});
 assert.deepEqual(G.suggest(prev('8'),plan(1,8),'lb').loads,[135]);
 assert.deepEqual(G.suggest(prev('7'),plan(1,8),'lb').loads,[140]);
 assert.deepEqual(G.suggest(prev('10'),plan(1,8),'lb').loads,[130]);
 assert.deepEqual(G.suggest(prev(''),plan(1,8),'lb').loads,[135],'no effort assumes on target');
});
test('fewer reps per set suggests more weight, more reps suggests less',()=>{
 const prev={sets:[{load:'135',reps:'8'}],effort:'8',unit:'lb'};
 assert.deepEqual(G.suggest(prev,plan(1,5),'lb').loads,[145]);
 assert.deepEqual(G.suggest(prev,plan(1,12),'lb').loads,[125]);
});
test('each set follows the same set last time, and extra sets repeat the last one',()=>{
 const prev={sets:[{load:'95'},{load:'115'},{load:'135'}],reps:'8',effort:'8',unit:'lb'};
 assert.deepEqual(G.suggest(prev,plan(4,8),'lb').loads,[95,115,135,135]);
 assert.deepEqual(G.suggest(prev,plan(2,8),'lb').loads,[95,115]);
});
test('older single-weight logs, unit changes and timed carries are handled',()=>{
 assert.deepEqual(G.suggest({load:'100',actual:'3 x 10',effort:'8',unit:'lb'},plan(3,10),'lb').loads,[100,100,100]);
 assert.deepEqual(G.suggest({sets:[{load:'60',reps:'8'}],effort:'8',unit:'kg'},plan(1,8),'lb').loads,[130]);
 assert.deepEqual(G.suggest({sets:[{load:'60',reps:'8'}],effort:'8',unit:'kg'},plan(1,8),'kg').loads,[60]);
 assert.deepEqual(G.suggest({sets:[{load:'50'}],effort:'5',unit:'lb'},plan(3,30,{timed:true}),'lb').loads,[55,55,55]);
 assert.equal(G.suggest({effort:'7'},plan(3,8),'lb'),null);
 assert.equal(G.suggest(undefined,plan(3,8),'lb'),null);
});
test('the explanation names the effort and the rep change',()=>{
 const prev={sets:[{load:'135',reps:'8'}],effort:'6',unit:'lb'},p=plan(1,5);
 assert.match(G.explain(G.suggest(prev,p,'lb'),p),/Effort 6 left room to spare, so the weight goes up, adjusted for 5 reps a set\./);
});

function harness(){
 let stored=null;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML};
}
test('each set keeps its own weight and reps, and survives validation',()=>{
 const h=harness();
 h.run("selected=S.start;typed.set({b:'2',i:'0',s:'0',k:'load'},'135');typed.set({b:'2',i:'0',s:'1',k:'load'},'145');typed.set({b:'2',i:'0',s:'2',k:'reps'},'6');actions.effort({b:'2',i:'0',v:'7'})");
 const saved=h.stored(),e=saved.days[saved.start].entries['14:2:0'];
 assert.deepEqual(e.sets,[{load:'135'},{load:'145'},{reps:'6'}]);
 assert.equal(e.load,'145','heaviest set feeds the lift trend');
 assert.deepEqual(D.normalize(saved),saved);
 h.run("actions.setCount({b:'2',i:'0',n:'1'});actions.repStep({b:'2',i:'0',n:'1'})");
 const after=h.stored().days[saved.start].entries['14:2:0'];
 assert.equal(after.sets.length,4);assert.equal(after.reps,'7');
});
test('next session suggests per-set weights, fills them on request and lets them be changed',()=>{
 const h=harness();
 h.run("selected=S.start;typed.set({b:'2',i:'0',s:'0',k:'load'},'135');typed.set({b:'2',i:'0',s:'1',k:'load'},'135');typed.set({b:'2',i:'0',s:'2',k:'load'},'140');actions.effort({b:'2',i:'0',v:'7'})");
 h.run("selected=plus(S.start,14);openEx='2:0';go('today')");
 assert.match(h.html(),/placeholder="140"/);
 assert.match(h.html(),/Suggested from .*Effort 7 left room to spare/);
 h.run("actions.fillSuggested({b:'2',i:'0'});actions.step({b:'2',i:'0',s:'2',n:'-1'})");
 const day=h.stored().days[h.run('plus(S.start,14)')].entries['14:2:0'];
 assert.deepEqual(day.sets.map(x=>x.load),['140','140','140']);
 assert.match(h.html(),/3 × 6 at 140 lb/);
});
test('a weight step on an empty set starts from the suggestion',()=>{
 const h=harness();
 h.run("selected=S.start;typed.set({b:'2',i:'0',s:'0',k:'load'},'100');actions.effort({b:'2',i:'0',v:'8'})");
 h.run("selected=plus(S.start,14);actions.step({b:'2',i:'0',s:'1',n:'1'})");
 assert.equal(h.stored().days[h.run('plus(S.start,14)')].entries['14:2:0'].sets[1].load,'100');
});
test('malformed sets are rejected on import',()=>{
 const base=()=>({start:'2026-01-01',days:{'2026-01-01':{entries:{'0:2:0':{sets:[{load:'1'}]}}}},swaps:{},targets:{},bench:[]});
 assert.equal(D.normalize(base()).days['2026-01-01'].entries['0:2:0'].sets[0].load,'1');
 for(const bad of [{},[null],Array(21).fill({}),[{load:{}}]]){const d=base();d.days['2026-01-01'].entries['0:2:0'].sets=bad;assert.throws(()=>D.normalize(d));}
});
