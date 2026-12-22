const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function harness(){
 let stored=null;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML};
}
test('the power block shows before the lifting it warms up for, on Today and in Plan',()=>{
 const h=harness();h.run("S.impact=true;selected=plus(S.start,7);go('today')");
 const html=h.html(),power=html.indexOf('Explosiveness'),lift=html.indexOf('Lower-body strength B');
 assert.ok(power>0&&lift>0&&power<lift,'Explosiveness before Lower-body strength B');
 assert.equal(h.run("shown(session(plus(S.start,7))).map(x=>x.b.title).join(' + ')"),'Explosiveness — before lifting + Lower-body strength B');
});
test('showing it first keeps its saved entry keys, so past logs stay attached',()=>{
 const h=harness();h.run("S.impact=true;selected=plus(S.start,7)");
 assert.deepEqual(JSON.parse(h.run("JSON.stringify(shown(session(selected)).map(x=>x.n))")),[3,2]);
 h.run("toggleDone(3,0)");
 const s=h.stored();assert.equal(s.days[h.run('selected')].entries['7:3:0'].done,true);
});
test('days without a first block keep the plan order',()=>{
 const h=harness();
 assert.deepEqual(JSON.parse(h.run("JSON.stringify(shown(session(S.start)).map(x=>x.n))")),[2,3]);
});
