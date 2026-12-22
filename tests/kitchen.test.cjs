const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const K=require('../kitchen.js');
const D=require('../data.js');
function harness(initial=null){
 let stored=initial;const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',className:'',value:'',hidden:false,querySelectorAll:()=>[]});return nodes.get(id);};
 const ctx=vm.createContext({console,TextEncoder,Date,URL,Blob,setTimeout:()=>0,clearTimeout:()=>{},window:{addEventListener:()=>{},scrollTo:()=>{}},document:{querySelector:node},localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}},alert:()=>{},confirm:()=>true});
 for(const file of ['data.js','nutrition.js','kitchen.js','plyo.js','suggest.js','stretch.js','swaps.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 return {run:code=>vm.runInContext(code,ctx),stored:()=>JSON.parse(stored),html:()=>node('#app').innerHTML,toast:()=>node('#toast').textContent};
}

test('every recipe uses known ingredients and has unique ids',()=>{
 const ids=new Set();
 for(const r of K.RECIPES){
  assert.ok(!ids.has(r.id),r.id);ids.add(r.id);
  assert.ok(['breakfast','prep','snack'].includes(r.slot));
  for(const [f,g] of r.items){assert.ok(K.FOODS[f],f);assert.ok(g>=0)}
  for(const [st] of r.steps)assert.ok(K.STATIONS.includes(st),r.id);
 }
 for(const f of Object.values(K.FOODS))assert.ok(K.AISLES.includes(f.aisle));
});

test('portions land near their slot targets',()=>{
 const want={breakfast:[350,430,36],prep:[520,580,44],snack:[110,340,15]};
 for(const r of K.RECIPES){const m=K.macros(r),[lo,hi,p]=want[r.slot];
  assert.ok(m.kcal>=lo&&m.kcal<=hi,`${r.name} ${m.kcal} kcal`);assert.ok(m.protein>=p,`${r.name} ${m.protein} g`)}
});

test('any full menu fits the calorie budget and reaches 160 g protein',()=>{
 const by=s=>K.RECIPES.filter(r=>r.slot===s).map(r=>r.id);
 const pairs=a=>a.flatMap((x,i)=>a.slice(i+1).map(y=>[x,y]));
 let n=0;
 for(const b of by('breakfast'))for(const pr of pairs(by('prep')))for(const sn of pairs(by('snack'))){
  const d=K.day({breakfast:[b],prep:pr,snack:sn});n++;
  assert.ok(d.kcal<=2100,`${b} ${pr} ${sn}: ${d.kcal}`);
  if(!(sn.includes('jerky')&&sn.includes('yogurtHoney')))assert.ok(d.protein>=160,`${b} ${pr} ${sn}: ${d.protein} g`);
 }
 assert.ok(n>500);
});

test('choose fills only empty places, never repeats, and avoids last week',()=>{
 const p=K.choose({prep:['chili']},{breakfast:['oats'],prep:['salmon','teriyaki'],snack:['cottage','jerky']},()=>0);
 assert.deepEqual(p.prep[0],'chili');
 assert.equal(p.prep.length,2);assert.notEqual(p.prep[1],'chili');
 assert.ok(!p.breakfast.includes('oats'));
 assert.ok(!['salmon','teriyaki'].includes(p.prep[1]));
 assert.ok(!p.snack.some(x=>['cottage','jerky'].includes(x)));
 assert.ok(K.complete(p));
 for(let i=0;i<50;i++){const q=K.choose({},{},Math.random);assert.ok(K.complete(q));assert.equal(new Set(q.snack).size,2)}
 assert.deepEqual(K.clean({breakfast:['oats','shake','nope'],prep:['oats','chili','chili']}),{breakfast:['oats'],prep:['chili'],snack:[]});
});

test('groceries scale to a week and prep starts with one pot of rice',()=>{
 const p={breakfast:['shake'],prep:['teriyaki','beefBroccoli'],snack:['eggsCheese','shakeSnack']};
 const g=Object.fromEntries(K.groceries(p).map(x=>[x.name,x]));
 assert.equal(g['Bananas'].qty,'7 bananas');
 assert.equal(g['Eggs'].qty,'14 eggs');
 assert.equal(g['String cheese'].qty,'14 sticks');
 assert.equal(g['Jasmine rice'].qty,'850 g');// (240+240)×7/4 = 840
 assert.equal(g['Olive oil'].pantry,true);
 const steps=K.prep(p);
 assert.equal(steps[0].id,'rice');assert.match(steps[0].text,/480 g dry rice/);
 assert.equal(steps.filter(s=>s.station==='rice').length,1);
 assert.equal(steps.at(-1).station,'portion');
});

test('the journal keeps kitchen picks, and older journals get an empty kitchen',()=>{
 const old={start:'2026-01-01',days:{},swaps:{},targets:{},bench:[]};
 assert.deepEqual(D.normalize(old).kitchen,{picks:{breakfast:[],prep:[],snack:[]},last:{breakfast:[],prep:[],snack:[]},bought:[],prepped:[]});
 const k={picks:{breakfast:['oats'],prep:['chili','salmon'],snack:[]},last:{},bought:['Eggs','Eggs'],prepped:['rice']};
 const out=D.normalize({...old,kitchen:k}).kitchen;
 assert.deepEqual(out.picks.prep,['chili','salmon']);assert.deepEqual(out.bought,['Eggs']);
 assert.throws(()=>D.normalize({...old,kitchen:{picks:{prep:'chili'}}}));
 assert.throws(()=>D.normalize({...old,kitchen:{bought:[5]}}));
});

test('Kitchen tab: pick, choose, tick, start a new week with undo, log from Today',()=>{
 const h=harness();
 h.run("go('kitchen');actions.openK({id:'menu'})");
 assert.match(h.html(),/Choose for me/);
 h.run("actions.pickMeal({id:'chili'});actions.pickMeal({id:'salmon'});actions.pickMeal({id:'teriyaki'})");
 assert.deepEqual(h.stored().kitchen.picks.prep,['salmon','teriyaki']);
 h.run("actions.chooseMenu()");
 const picks=h.stored().kitchen.picks;
 assert.equal(picks.breakfast.length,1);assert.equal(picks.snack.length,2);
 assert.match(h.html(),/A day on this menu/);assert.match(h.html(),/Shopping list/);assert.match(h.html(),/Prep day/);
 h.run("actions.bought({id:'Salmon fillet'});actions.prepped({id:'rice'})");
 assert.deepEqual(h.stored().kitchen.bought,['Salmon fillet']);
 h.run("actions.newWeek()");
 assert.deepEqual(h.stored().kitchen.last.prep,['salmon','teriyaki']);
 assert.deepEqual(h.stored().kitchen.bought,[]);
 h.run("actions.undo()");
 assert.deepEqual(h.stored().kitchen.picks.prep,['salmon','teriyaki']);
 h.run("go('kitchen');actions.quickFood({id:'menu:salmon'})");
 const t=h.run('today()');
 assert.deepEqual(h.stored().food[t],{protein:K.macros(K.byId('salmon')).protein,kcal:K.macros(K.byId('salmon')).kcal});
});

test('eating-out orders: each lighter order fits one meal and beats the usual on calories',()=>{
 assert.equal(K.OUT.length,5);
 for(const o of K.OUT){
  assert.ok(o.swap.kcal<o.usual.kcal,o.id);
  assert.ok(o.swap.kcal<=650,o.id);
  assert.ok(o.swap.protein>=30,o.id);
  assert.equal(typeof o.checked,'boolean');
 }
 assert.deepEqual(K.OUT.filter(o=>!o.checked).map(o=>o.id),['thai','indian']);
 assert.equal(K.order('popeyes:swap').kcal,330);
 assert.equal(K.order('popeyes:nope'),null);assert.equal(K.order('nowhere:usual'),null);
});

test('rest of day: snacks that still fit, best protein per calorie first',()=>{
 const t={kcalMax:2100,proteinMin:160};
 const r=K.rest({kcal:1900,protein:120},t);
 assert.equal(r.kcalLeft,200);assert.equal(r.proteinLeft,40);
 assert.ok(r.fits.every(s=>s.kcal<=200));
 assert.equal(r.fits[0].id,'shakeSnack');
 assert.deepEqual(K.rest({kcal:2100,protein:100},t).fits,[]);
 assert.equal(K.rest({kcal:1000,protein:170},t).proteinLeft,0);
});

test('Today: an eating-out order logs with its place and estimate label, then the tip shows',()=>{
 const h=harness();
 h.run("go('kitchen');actions.quickFood({id:'out:thai:usual'})");
 assert.match(h.toast(),/Thai: Chicken curry with a full plate of rice \(estimate\) added/);
 h.run("actions.quickFood({id:'out:popeyes:swap'})");
 assert.doesNotMatch(h.toast(),/estimate/);
 const t=h.run('today()');
 assert.deepEqual(h.stored().food[t],{protein:35+47,kcal:1000+330});
 assert.match(h.html(),/78 g protein to go, 770 kcal left\. Best fit: protein shake with water/);
 h.run("actions.quickFood({id:'menu:shakeSnack'})");
 assert.equal(h.stored().food[t].protein,35+47+24);
 h.run("go('kitchen');actions.openK({id:'meal:dinner'});actions.chooseK()");
 assert.match(h.html(),/Ate out/);assert.match(h.html(),/Thai: Chicken curry[\s\S]*estimate/);
});

test('Eat: the day fills from the menu, ticks add and untick takes back, swaps adjust',()=>{
 const h=harness();
 h.run("S.kitchen.picks={breakfast:['oats'],prep:['chili','salmon'],snack:['cottage','shakeSnack']};go('kitchen')");
 const html=h.html();
 for(const n of ['Overnight protein oats','Turkey and bean chili','Sheet-pan salmon','Low-fat cottage cheese','Protein shake with water'])assert.ok(html.includes(n),n);
 const t=h.run('today()'),M=id=>K.macros(K.byId(id));
 // lunch and dinner are the two preps, swapping places day to day
 const l1=h.run("pickOf(today(),'lunch')"),d1=h.run("pickOf(today(),'dinner')"),l2=h.run("pickOf(plus(today(),1),'lunch')");
 assert.notEqual(l1,d1);assert.equal(l2,d1);
 h.run("actions.eatSlot({slot:'breakfast'})");
 assert.deepEqual(h.stored().food[t],{protein:M('oats').protein,kcal:M('oats').kcal});
 assert.equal(h.stored().meals[t].breakfast.eaten,true);
 // eating out instead of dinner, after it was ticked: totals follow the change
 h.run("actions.eatSlot({slot:'dinner'});actions.chooseSlot({slot:'dinner',id:'out:popeyes:swap'})");
 assert.deepEqual(h.stored().food[t],{protein:M('oats').protein+47,kcal:M('oats').kcal+330});
 assert.match(h.html(),/Popeyes: 5 blackened tenders/);
 h.run("actions.eatSlot({slot:'dinner'})");
 assert.deepEqual(h.stored().food[t],{protein:M('oats').protein,kcal:M('oats').kcal});
 assert.equal(h.stored().meals[t].dinner.pick,'out:popeyes:swap');
 h.run("actions.eatSlot({slot:'breakfast'})");
 assert.equal(h.stored().food[t],undefined);
 // Today shows only a summary that opens the meals
 h.run("actions.eatSlot({slot:'lunch'});go('today')");
 assert.match(h.html(),/1 of 5 meals eaten/);assert.match(h.html(),/openMeals/);assert.doesNotMatch(h.html(),/Add food or fix totals/);
 h.run("actions.openMeals()");assert.match(h.html(),/Today’s food/);assert.match(h.html(),/1 of 5 meals eaten/);
 // a meal opens to its steps, and Eaten ticks it and closes it
 h.run("actions.openK({id:'meal:lunch'})");assert.match(h.html(),/Take one container from the fridge/);
 h.run("actions.openK({id:'meal:snack1'});actions.eatSlot({slot:'snack1',close:'1'})");assert.equal(h.stored().meals[t].snack1.eaten,true);assert.equal(h.run('openK'),null);
 // another day from the week strip
 h.run("actions.foodDay({s:plus(today(),1)})");assert.match(h.html(),/Back to today/);assert.match(h.html(),/’s food/);
 h.run("actions.foodDay({s:''})");assert.match(h.html(),/Today’s food/);
 assert.throws(()=>D.normalize({...h.stored(),meals:{[t]:{brunch:{pick:'x',eaten:false}}}}));
});
