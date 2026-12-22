const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const F=require('../nutrition.js');
const D=require('../data.js');
function harness({search='',clip=''}={}){
 let stored=null;const nodes=new Map();const replaced=[];
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,URLSearchParams,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true,
  location:{search,pathname:'/everyday-athlete/'},history:{replaceState:(a,b,u)=>replaced.push(u)},navigator:{clipboard:{readText:async()=>clip}}});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent,replaced};
}
const T={proteinMin:160,proteinMax:170,kcalMin:1800,kcalMax:2100};

test('budget: low end plus half of active calories above 300, capped at the high end',()=>{
 assert.deepEqual(F.budget(T,null),T);
 assert.equal(F.budget(T,0).kcalMax,1800);
 assert.equal(F.budget(T,300).kcalMax,1800);
 assert.equal(F.budget(T,540).kcalMax,1920);
 assert.equal(F.budget(T,900).kcalMax,2100);
 assert.equal(F.budget(T,3000).kcalMax,2100);
 assert.equal(F.budget(T,540).kcalMin,1800);
 assert.equal(F.budget(T,540).proteinMin,160);
});

test('reading active calories from pasted text',()=>{
 assert.equal(F.readActive('540'),540);
 assert.equal(F.readActive('540.6'),541);
 assert.equal(F.readActive('Active Energy 1,240 kcal'),1240);
 assert.equal(F.readActive(' 0 '),0);
 for(const bad of ['','abc',null,'20000','-'])assert.equal(F.readActive(bad),null,String(bad));
});

test('the journal keeps active calories by day and rejects bad values',()=>{
 const base={start:'2026-01-01',days:{},swaps:{},targets:{},bench:[]};
 assert.deepEqual(D.normalize(base).active,{});
 assert.deepEqual(D.normalize({...base,active:{'2026-01-02':540}}).active,{'2026-01-02':540});
 assert.throws(()=>D.normalize({...base,active:{'2026-01-02':-5}}));
 assert.throws(()=>D.normalize({...base,active:{'nope':5}}));
});

test('Today: paste sets the day, the calorie bar uses the budget, the tip respects it',async()=>{
 const h=harness({clip:'540'});
 h.run("go('kitchen');actions.openK({id:'active'})");
 assert.match(h.html(),/Active calories/);assert.match(h.html(),/tap Paste/);
 await h.run('pasteActive()');
 const t=h.run('today()');
 assert.equal(h.stored().active[t],540);
 assert.match(h.toast(),/Pasted from Health: 540 active kcal for today/);
 assert.match(h.html(),/Calorie budget today: 1,800–1,920 kcal/);
 h.run("S.food[today()]={kcal:1850,protein:120};render()");
 assert.match(h.html(),/40 g protein to go and no snack fits under 1,920 kcal today/);
 h.run("S.food[today()]={kcal:1700,protein:120};render()");
 assert.match(h.html(),/40 g protein to go, 220 kcal left/);
 h.run("changed.active({}, '')");
 assert.equal(h.stored().active[t],undefined);
});

test('a Shortcut link with ?active= is saved and removed from the address',()=>{
 const h=harness({search:'?active=700&date=2026-12-20'});
 assert.equal(h.stored().active['2026-12-20'],700);
 assert.deepEqual(h.replaced,['/everyday-athlete/']);
 const bad=harness({search:'?active=lots'});
 assert.match(bad.toast(),/no active calories/);
});

test('Settings explains the Shortcut and the budget with your own range',()=>{
 const h=harness();
 h.run("go('settings')");
 assert.match(h.html(),/Find Health Samples/);assert.match(h.html(),/Active Energy/);
 assert.match(h.html(),/reaching 2,100 at 900 active kcal/);
});
