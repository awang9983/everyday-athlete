const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../data.js');
const KEY='everyday-athlete-v1';
const fixture=()=>({start:'2026-01-01',days:{'2026-01-01':{entries:{'0:2:0':{load:'100',done:true,actual:'3 x 8',note:'Synthetic test'}},notes:'Example only',sport:'Tennis',sportMin:'30',sportEffort:'Easy',shin:'None',knee:'None',next:'Normal',skipped:{3:true},rounds:{}}},swaps:{'2026-01-02':2},targets:{'0:2:0':'3 x 8'},bench:[{date:'2026-01-01',values:['30','','','','','','','','']}],unit:'lb',impact:false,runLevel:0});
function harness(initial,failWrites=false){
  let stored=initial??null;
  const nodes=new Map();
  const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
  const alerts=[];
  const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{if(failWrites)throw Object.assign(new Error('full'),{name:'QuotaExceededError'});stored=v;}},alert:m=>alerts.push(m),confirm:()=>true});
  for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
  return {ctx,run:code=>vm.runInContext(code,ctx),stored:()=>stored,change:v=>stored=v,nodes,alerts};
}
test('original v1 backups preserve notes, targets, dates, sport and benchmark entries',()=>{
 const actual=D.parseBackup(JSON.stringify({version:1,data:fixture()}));
 assert.equal(actual.days['2026-01-01'].notes,'Example only');
 assert.equal(actual.days['2026-01-01'].entries['0:2:0'].unit,'lb');
 assert.deepEqual(D.parseBackup(D.backup(actual)),actual);
});
test('missing optional legacy preferences and day fields are safely defaulted',()=>{
 const old=fixture();delete old.unit;delete old.impact;delete old.runLevel;old.days={'2026-01-01':{}};
 const parsed=D.normalize(old);assert.deepEqual(parsed.days['2026-01-01'].entries,{});assert.equal(parsed.unit,'lb');
});
test('malformed nested structures, dates, indices and versions are rejected',()=>{
 const cases=[d=>d.days['2026-01-01']=null,d=>d.days=[],d=>d.start='2026-02-31',d=>d.start='not-a-date',d=>d.unit='stone',d=>d.impact='yes',d=>d.runLevel=99,d=>d.swaps={'2026-01-01':14},d=>d.targets={'0:2:99':'bad'},d=>d.bench[0].values={},d=>d.days['2026-01-01'].entries={'0:2:0':null},d=>d.days['2026-01-01'].entries={'0:2:0':{done:'yes'}},d=>d.days['2026-01-01'].rounds={2:999}];
 for(const mutate of cases){const d=fixture();mutate(d);assert.throws(()=>D.parseBackup(JSON.stringify({version:1,data:d})));}
 assert.throws(()=>D.parseBackup(JSON.stringify({version:2,data:fixture()})));
 assert.throws(()=>D.parseBackup(JSON.stringify({app:'other',version:1,data:fixture()})));
 assert.throws(()=>D.parseBackup('{broken'));
 assert.throws(()=>D.parseBackup(' '.repeat(D.MAX_BYTES+1)));
});
test('prototype payloads rejected and HTML retained only as plain data',()=>{
 const payload=JSON.parse(JSON.stringify(fixture()));payload.days=JSON.parse('{"__proto__":{}}');
 assert.throws(()=>D.normalize(payload));
 const h=harness();assert.equal(h.run('esc("<img src=x onerror=alert(1)>")'),'&lt;img src=x onerror=alert(1)&gt;');
});
test('changing units preserves originals and displays converted values',()=>{
 const entry={load:'100',unit:'lb'};assert.equal(D.loadInUnit(entry,'kg'),'45.36');assert.equal(entry.load,'100');
 assert.equal(D.loadInUnit({load:'20',unit:'kg'},'lb'),'44.09');assert.equal(D.loadInUnit({load:''},'lb'),'');
});
test('corrupt saved state is never overwritten on startup or save',()=>{
 const h=harness('{broken');assert.match(h.nodes.get('#app').innerHTML,/not been overwritten/);assert.equal(h.run('save()'),false);assert.equal(h.stored(),'{broken');
});
test('valid legacy data loads and persists exercise edits',()=>{
 const h=harness(JSON.stringify(fixture()));h.run("selected='2026-01-01';setEntry(2,0,'actual','3 x 9')");
 assert.equal(JSON.parse(h.stored()).days['2026-01-01'].entries['0:2:0'].actual,'3 x 9');
 assert.equal(h.run('save()'),true);
});
test('quota failure leaves durable copy intact and exposes a warning',()=>{
 const raw=JSON.stringify(fixture());const h=harness(raw,true);h.run("field('notes','unsaved example')");assert.equal(h.stored(),raw);assert.match(h.nodes.get('#saveStatus').textContent,/only in memory/);
});
test('conflicting tab changes cannot be silently overwritten',()=>{
 const h=harness(JSON.stringify(fixture()));h.change('{"another":"tab"}');assert.equal(h.run('save()'),false);assert.equal(h.stored(),'{"another":"tab"}');assert.match(h.nodes.get('#saveStatus').textContent,/Another tab/);
});
test('failed import keeps both current memory and durable data',async()=>{
 const raw=JSON.stringify(fixture());const h=harness(raw,true);const before=h.run('JSON.stringify(S)');
 const input={files:[{size:100,text:async()=>D.backup(D.empty('2026-02-01'))}],value:'file.json'};
 await h.nodes.get('#importFile').onchange({target:input});assert.equal(h.stored(),raw);assert.equal(h.run('JSON.stringify(S)'),before);assert.equal(input.value,'');assert.match(h.alerts[0],/current journal was kept/);
});
test('malformed import is atomic; valid import resets selection and replaces journal',async()=>{
 const h=harness(JSON.stringify(fixture()));const initial=h.stored();
 await h.nodes.get('#importFile').onchange({target:{files:[{size:10,text:async()=>'{bad'}],value:'file'}});assert.equal(h.stored(),initial);
 await h.nodes.get('#importFile').onchange({target:{files:[{size:100,text:async()=>D.backup(D.empty('2026-02-01'))}],value:'file'}});assert.equal(JSON.parse(h.stored()).start,'2026-02-01');
});
test('all 14 plan days render with labels, rest days, optional sessions and impact gates',()=>{
 const h=harness();for(let i=0;i<14;i++) {h.run(`selected=plus(S.start,${i});render()`);assert.match(h.nodes.get('#app').innerHTML,/Everyday Athlete/);}
 h.run('selected=plus(S.start,1);render()');assert.match(h.nodes.get('#app').innerHTML,/Impact drills are locked/);
 h.run("go('plan')");assert.match(h.nodes.get('#app').innerHTML,/swap two days around/);
 h.run("go('progress')");assert.match(h.nodes.get('#app').innerHTML,/<h2>History<\/h2>/);
 h.run("go('settings')");assert.match(h.nodes.get('#app').innerHTML,/Export backup/);
});
test('swaps preserve both sessions and refuse dates with journal-only notes',()=>{
 const h=harness();h.run("selected=S.start;swap(selected,plus(selected,1))");assert.equal(h.run('idx(selected)'),15);assert.equal(h.run('idx(plus(selected,1))'),14);
 h.run("field('notes','Example');swap(selected,plus(selected,2))");assert.equal(h.run('idx(selected)'),15);assert.match(h.nodes.get('#toast').textContent,/notes or logs/);
 const start=h.run('S.start');h.run("changeStart('2026-01-01')");assert.equal(h.run('S.start'),start);
});
test('cycle dates stay correct across DST and year boundaries',()=>{
 const h=harness();assert.equal(h.run("diff('2026-03-09','2026-03-07')"),2);assert.equal(h.run("plus('2026-12-31',1)"),'2027-01-01');assert.equal(h.run('baseIdx(plus(S.start,14))'),14);
});

test('a swap can be undone and leaves no residue in the journal',()=>{
 const h=harness();h.run("swap(S.start,plus(S.start,1))");assert.equal(h.run('idx(S.start)'),15);
 h.run('toast.undo()');assert.equal(h.run('idx(S.start)'),14);assert.deepEqual(JSON.parse(h.stored()).swaps,{});
});
test('ticking then unticking, or viewing a day, does not leave it stuck as logged',()=>{
 const h=harness();h.run("selected=S.start;setEntry(2,0,'done',true)");assert.equal(Object.keys(JSON.parse(h.stored()).days).length,1);
 h.run("setEntry(2,0,'done',false)");assert.deepEqual(JSON.parse(h.stored()).days,{});
 h.run("selected=plus(S.start,3);render();save()");assert.deepEqual(JSON.parse(h.stored()).days,{});
 assert.equal(h.run("swap(S.start,plus(S.start,1))"),true);
 assert.equal(D.hasLog({entries:{'0:2:0':{done:false,unit:'lb'}},skipped:{},rounds:{}}),false);
});
test('optional work never blocks a day from counting as done',()=>{
 const h=harness();h.run("selected=S.start;for(let i=0;i<8;i++)setEntry(2,i,'done',true)");
 assert.equal(h.run('dayState(S.start).state'),'done');assert.equal(h.run('count(S.start).total'),9);
 h.run("go('today')");assert.match(h.nodes.get('#app').innerHTML,/Nice work/);
});
test('last time follows the exercise across plan days and converts units',()=>{
 const h=harness();h.run("selected=plus(S.start,4);setEntry(2,0,'load','50');setEntry(2,0,'actual','3 x 10')");
 h.run("selected=plus(S.start,11);S.unit='kg';go('today')");
 assert.match(h.nodes.get('#app').innerHTML,/Last time 22\.68 kg · 3 x 10/);
 h.run("go('progress')");assert.match(h.nodes.get('#app').innerHTML,/Goblet squat/);
});
test('every value the interface writes survives validation on reload',()=>{
 const h=harness();
 h.run("selected=S.start;actions.pick({k:'sport',v:'Tennis'});actions.pick({k:'sportEffort',v:'Hard'});actions.pick({k:'shin',v:'Mild / stable'});actions.pick({k:'next',v:'Sore but improving'});actions.effort({b:'2',i:'0',v:'7'});actions.step({b:'2',i:'0',n:'1'});actions.skip({b:'3'});actions.runLevel({v:'2'});actions.impact();addBench()");
 h.run("selected=plus(S.start,1);actions.rounds({k:'2',v:'3'})");
 const saved=JSON.parse(h.stored());assert.deepEqual(D.normalize(saved),saved);
 assert.equal(saved.days[saved.start].entries['14:2:0'].load,'5');assert.equal(saved.days[h.run('plus(S.start,1)')].rounds['2'],3);
 h.run("selected=S.start;actions.pick({k:'sport',v:'Tennis'})");assert.equal(JSON.parse(h.stored()).days[saved.start].sportEffort,'');
});
test('undoing a skip changes only the day it was made on',()=>{
 const h=harness();h.run("selected=S.start;actions.skip({b:'3'});selected=plus(S.start,2)");
 h.run('toast.undo()');const days=JSON.parse(h.stored()).days;
 assert.deepEqual(days,{},'start day restored and no other day touched');
});
test('a swap cannot be undone once either day has been logged',()=>{
 const h=harness();h.run("swap(S.start,plus(S.start,1));selected=S.start;setEntry(2,0,'done',true)");
 h.run('toast.undo()');assert.equal(h.run('idx(S.start)'),15);assert.match(h.nodes.get('#toast').textContent,/logged since/);
});
test('"use again" never copies a weight onto a reps-only exercise of the same name',()=>{
 // The first plan has the reverse lunge as a loaded lift (Lower B) and as a reps-only circuit move (Circuit A).
 const h=harness();h.run("S.planV2='2199-01-01';selected=plus(S.start,7);setEntry(2,1,'load','40');setEntry(2,1,'actual','3 x 8')");
 h.run("selected=plus(S.start,15);actions.copyLast({b:'2',i:'3'})");
 assert.equal(JSON.parse(h.stored()).days[h.run('plus(S.start,15)')],undefined);
 h.run("selected=plus(S.start,21);actions.copyLast({b:'2',i:'1'})");
 assert.equal(JSON.parse(h.stored()).days[h.run('plus(S.start,21)')].entries['7:2:1'].load,'40');
});
test('tapping the chosen rounds value again clears it and leaves nothing logged',()=>{
 const h=harness();h.run("selected=plus(S.start,1);actions.rounds({k:'2',v:'3'})");
 assert.equal(JSON.parse(h.stored()).days[h.run('plus(S.start,1)')].rounds['2'],3);
 h.run("actions.rounds({k:'2',v:'3'})");assert.deepEqual(JSON.parse(h.stored()).days,{});
});
test('a blank or default target clears the override instead of storing it',()=>{
 const h=harness();h.run("changed.target({key:'0:2:0'},'4 x 5',{})");assert.equal(JSON.parse(h.stored()).targets['0:2:0'],'4 x 5');
 h.run("changed.target({key:'0:2:0'},'  ',{})");assert.deepEqual(JSON.parse(h.stored()).targets,{});
 h.run("changed.target({key:'0:2:0'},'3 × 6–8',{})");assert.deepEqual(JSON.parse(h.stored()).targets,{});
});
test('undoing a benchmark delete never creates a second entry for the same date',()=>{
 const h=harness();h.run("addBench();delBench(0);addBench();toast.undo()");assert.equal(JSON.parse(h.stored()).bench.length,1);
});
test('a first visit pins the start date, and the morning check writes only yesterday',()=>{
 const h=harness();assert.equal(JSON.parse(h.stored()).start,h.run('today()'));
 h.run("selected=plus(today(),-1);field('notes','Yesterday');selected=today();actions.morning({v:'Normal'})");
 const y=h.run('plus(today(),-1)');let days=JSON.parse(h.stored()).days;
 assert.equal(days[y].next,'Normal');assert.equal(days[h.run('today()')],undefined);
 h.run('toast.undo()');days=JSON.parse(h.stored()).days;assert.equal(days[y].next,'');assert.equal(days[y].notes,'Yesterday');
});
test('no inline handlers or inline scripts, which the CSP forbids',()=>{
 for(const f of ['index.html','app.js']){
  const src=fs.readFileSync(path.join(__dirname,'..',f),'utf8');
  assert.doesNotMatch(src,/\son[a-z]+\s*=\s*["'`]/,f);
  assert.doesNotMatch(src,/<script(?![^>]*\bsrc=)[^>]*>/,f);
 }
 assert.match(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),/script-src 'self';/);
});
