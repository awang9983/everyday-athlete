const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const F=require('../nutrition.js');
const D=require('../data.js');
// Synthetic data only.
const old=()=>({start:'2026-01-01',days:{'2026-01-01':{entries:{'0:2:0':{load:'100',done:true}},notes:'Example only'}},swaps:{},targets:{},bench:[],unit:'lb',impact:false,runLevel:0});
function harness(initial=null){
 let stored=initial;const nodes=new Map();const toasts=[];
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent};
}

test('defaults and limits agree between the rules and the journal format',()=>{
 assert.deepEqual({...F.DEFAULTS},{...D.FOOD_DEFAULTS});
 assert.deepEqual({...F.LIMITS},{...D.FOOD_LIMITS});
 assert.deepEqual({...F.DEFAULTS},{proteinMin:160,proteinMax:170,kcalMin:1800,kcalMax:2100});
});

test('typed amounts: empty is unset, junk and out-of-range values are refused',()=>{
 assert.deepEqual(F.parse('protein',''),{ok:true,value:null});
 assert.deepEqual(F.parse('protein','  '),{ok:true,value:null});
 assert.deepEqual(F.parse('protein','0'),{ok:true,value:0});
 assert.deepEqual(F.parse('protein','142'),{ok:true,value:142});
 assert.deepEqual(F.parse('kcal','1850.6'),{ok:true,value:1851});
 for(const bad of ['-5','abc','NaN','Infinity','1e3','12g','1001'])assert.equal(F.parse('protein',bad).ok,false,bad);
 assert.equal(F.parse('kcal','20001').ok,false);
 assert.equal(F.parse('kcal','20000').ok,true);
 assert.equal(F.parse('fat','10').ok,false);
});

test('range status reads in-range as success and keeps unset apart from zero',()=>{
 assert.equal(F.status(null,160,170),'unset');
 assert.equal(F.status(0,160,170),'under');
 assert.equal(F.status(159,160,170),'under');
 assert.equal(F.status(160,160,170),'in');
 assert.equal(F.status(170,160,170),'in');
 assert.equal(F.status(171,160,170),'over');
});

test('targets must be whole numbers in range with the low end at or below the high end',()=>{
 assert.ok(F.validTargets(F.DEFAULTS));
 assert.ok(F.validTargets({...F.DEFAULTS,kcalMin:2100,kcalMax:2100}));
 assert.equal(F.validTargets({...F.DEFAULTS,kcalMin:2200}),false);
 assert.equal(F.validTargets({...F.DEFAULTS,proteinMax:-1}),false);
 assert.equal(F.validTargets({...F.DEFAULTS,proteinMin:1.5}),false);
 assert.equal(F.validTargets({...F.DEFAULTS,proteinMax:1001}),false);
 assert.equal(F.validTargets(null),false);
});

test('7 and 14 day protein hits count only logged days at or above the target, across month ends',()=>{
 assert.deepEqual(F.lastDays('2026-03-02',3),['2026-02-28','2026-03-01','2026-03-02']);
 const food={
  '2026-03-02':{protein:165},          // hit, today
  '2026-03-01':{protein:160},          // hit, exactly the target
  '2026-02-28':{protein:159},          // logged, not a hit
  '2026-02-27':{kcal:1900},            // calories only: protein unset
  '2026-02-26':{protein:0},            // zero is logged, not a hit
  '2026-02-24':{protein:200},          // hit, 7th day back
  '2026-02-23':{protein:180},          // outside 7 days, inside 14
  '2026-02-16':{protein:180},          // 15th day back: outside both
  '2026-03-03':{protein:180}           // tomorrow: never counted
 };
 assert.deepEqual(F.proteinHits(food,'2026-03-02',7,160),{hit:3,logged:5,days:7});
 assert.deepEqual(F.proteinHits(food,'2026-03-02',14,160),{hit:4,logged:6,days:14});
 assert.deepEqual(F.proteinHits({},'2026-03-02',7,160),{hit:0,logged:0,days:7});
 assert.deepEqual(F.proteinHits(undefined,'2026-03-02',14,160),{hit:0,logged:0,days:14});
});

test('journals from before nutrition tracking migrate with defaults and keep every entry',()=>{
 const before=old();
 const after=D.normalize(before);
 assert.deepEqual(after.food,{});
 assert.deepEqual(after.foodTargets,{...D.FOOD_DEFAULTS});
 assert.equal(after.days['2026-01-01'].notes,'Example only');
 assert.equal(after.days['2026-01-01'].entries['0:2:0'].load,'100');
 // Original backups import the same way.
 assert.deepEqual(D.parseBackup(JSON.stringify({version:1,data:before})),after);
 // A partial set of targets fills in the rest.
 assert.deepEqual(D.normalize({...before,foodTargets:{kcalMax:2200}}).foodTargets,{...D.FOOD_DEFAULTS,kcalMax:2200});
});

test('nutrition is validated on load and survives a backup round trip',()=>{
 const data={...old(),food:{'2026-01-01':{protein:150,kcal:1900},'2026-01-02':{kcal:2100},'2026-01-03':{}},foodTargets:{proteinMin:150,proteinMax:180,kcalMin:1800,kcalMax:2100}};
 const parsed=D.normalize(data);
 assert.deepEqual(parsed.food,{'2026-01-01':{protein:150,kcal:1900},'2026-01-02':{kcal:2100}},'empty days are dropped');
 assert.deepEqual(D.parseBackup(D.backup(parsed)),parsed);
 const bad=[
  d=>d.food['2026-01-01'].protein=-1,
  d=>d.food['2026-01-01'].protein='150',
  d=>d.food['2026-01-01'].protein=12.5,
  d=>d.food['2026-01-01'].protein=1001,
  d=>d.food['2026-01-01'].kcal=20001,
  d=>d.food['2026-02-31']={protein:100},
  d=>d.food=[],
  d=>d.food['2026-01-01']=5,
  d=>d.foodTargets.kcalMin=2200,
  d=>d.foodTargets.proteinMin=-10,
  d=>d.foodTargets='high'
 ];
 for(const mutate of bad){const d=JSON.parse(JSON.stringify(data));mutate(d);assert.throws(()=>D.normalize(d),String(mutate));}
});

test('quick adds stack both totals, save them, and can be undone',()=>{
 const h=harness();h.run("selected=S.start;go('kitchen');actions.openK({id:'extra'})");
 assert.match(h.html(),/Add food or fix totals/);
 h.run("actions.quickFood({id:'shake'})");h.run("actions.quickFood({id:'meal'})");
 const s=h.stored();assert.deepEqual(s.food[s.start],{protein:65,kcal:700});
 assert.match(h.toast(),/Meal added/);
 h.run("actions.undo()");assert.deepEqual(h.stored().food[s.start],{protein:25,kcal:150});
 h.run("actions.quickFood({id:'nope'})");assert.deepEqual(h.stored().food[s.start],{protein:25,kcal:150});
});

test('typing a total sets it, empty clears it, and junk is refused without saving',()=>{
 const h=harness();h.run("selected=S.start;go('kitchen');actions.openK({id:'extra'})");const day=h.run('S.start');
 h.run("changed.food({k:'protein'},'142')");assert.deepEqual(h.stored().food[day],{protein:142});
 h.run("changed.food({k:'kcal'},'1950')");assert.deepEqual(h.stored().food[day],{protein:142,kcal:1950});
 h.run("changed.food({k:'kcal'},'-20')");assert.deepEqual(h.stored().food[day],{protein:142,kcal:1950});assert.match(h.toast(),/whole number/);
 h.run("changed.food({k:'protein'},'')");assert.deepEqual(h.stored().food[day],{kcal:1950},'unset, not zero');
 h.run("changed.food({k:'kcal'},'')");assert.deepEqual(h.stored().food,{},'no empty day left behind');
 h.run("changed.food({k:'protein'},'0')");assert.deepEqual(h.stored().food[day],{protein:0},'zero is kept as logged');
});

test('Today shows where each total sits against its range',()=>{
 const h=harness();h.run("selected=S.start;go('kitchen');actions.openK({id:'extra'})");
 assert.match(h.html(),/Target 160–170 g/);
 h.run("changed.food({k:'protein'},'150')");assert.match(h.html(),/10 g to reach 160–170/);
 h.run("changed.food({k:'protein'},'165')");assert.match(h.html(),/fuel is-good[\s\S]*In range \(160–170 g\)/);
 h.run("changed.food({k:'protein'},'190')");assert.match(h.html(),/Target reached/,'extra protein still reads as success');
 h.run("changed.food({k:'kcal'},'2150')");assert.match(h.html(),/fuel is-over[\s\S]*50 kcal over 2,100/);
});

test('food never counts as a logged training day',()=>{
 const h=harness();h.run("selected=S.start;actions.quickFood({id:'meal'})");
 assert.equal(h.run('Object.values(S.days).some(AthleteData.hasLog)'),false);
 assert.deepEqual(h.stored().days,{});
});

test('targets are editable in Settings and Progress counts against the new low end',()=>{
 const h=harness();h.run("go('settings')");assert.match(h.html(),/Nutrition targets/);
 h.run("changed.foodTarget({k:'kcalMax'},'2000')");assert.equal(h.stored().foodTargets.kcalMax,2000);
 h.run("changed.foodTarget({k:'kcalMin'},'2500')");assert.equal(h.stored().foodTargets.kcalMin,1800);assert.match(h.toast(),/low end/);
 h.run("changed.foodTarget({k:'proteinMin'},'')");assert.equal(h.stored().foodTargets.proteinMin,160);
 h.run("changed.foodTarget({k:'proteinMin'},'150')");
 h.run("selected=today();changed.food({k:'protein'},'155');go('progress')");
 assert.match(h.html(),/<b>1<small>\/7<\/small><\/b>/);assert.match(h.html(),/1 of 7 logged/);assert.match(h.html(),/Days at 150 g or more/);
});

test('a value the number box could not read is refused instead of clearing the total',()=>{
 const h=harness();h.run("selected=S.start;changed.food({k:'protein'},'120')");
 h.run("changed.food({k:'protein'},'',{validity:{badInput:true}})");
 assert.deepEqual(h.stored().food[h.run('S.start')],{protein:120});assert.match(h.toast(),/whole number/);
});
