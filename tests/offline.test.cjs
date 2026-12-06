const test=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');
function worker(){
 const scope='https://example.test/everyday-athlete/';const stores=new Map();const listeners={};let activated=false,claimed=false;
 const caches={open:async name=>{if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);return {addAll:async urls=>{for(const url of urls)map.set(url,{url,body:'cached'});},match:async req=>map.get(typeof req==='string'?req:req.url)};},keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name)};
 const ctx=vm.createContext({URL,caches,fetch:()=>Promise.reject(Error('offline')),self:{registration:{scope},addEventListener:(k,fn)=>listeners[k]=fn,skipWaiting:async()=>activated=true,clients:{claim:async()=>claimed=true}}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8'),ctx);
 const dispatch=async(type,event={})=>{let promise;listeners[type]({...event,waitUntil:p=>promise=p,respondWith:p=>promise=p});return await promise;};
 return {scope,stores,dispatch,activated:()=>activated,claimed:()=>claimed};
}
test('all offline assets exist and manifest supports repository subpaths',async()=>{
 const w=worker();await w.dispatch('install');const urls=[...w.stores.values()][0];
 for(const url of urls.keys()){const name=url.slice(w.scope.length)||'index.html';assert.ok(fs.existsSync(path.join(__dirname,'..',name)),name);}
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'..','manifest.webmanifest'),'utf8'));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');assert.deepEqual(manifest.icons.map(x=>x.sizes),['192x192','512x512']);
});
test('cached navigation and assets work when every network request fails',async()=>{
 const w=worker();await w.dispatch('install');
 const nav=await w.dispatch('fetch',{request:{url:w.scope,method:'GET',mode:'navigate'}});assert.equal(nav.url,w.scope+'index.html');
 const script=await w.dispatch('fetch',{request:{url:w.scope+'app.js',method:'GET',mode:'cors'}});assert.equal(script.body,'cached');
 assert.equal(await w.dispatch('fetch',{request:{url:'https://elsewhere.test/',method:'GET',mode:'navigate'}}),undefined);
 assert.equal(await w.dispatch('fetch',{request:{url:w.scope+'backup.json',method:'POST',mode:'cors'}}),undefined);
});
test('activation cleans only this application scope and claims clients',async()=>{
 const w=worker();w.stores.set('another-app',new Map());w.stores.set('everyday-athlete:https://example.test/other/:old',new Map());w.stores.set('everyday-athlete:'+w.scope+':old',new Map());await w.dispatch('install');await w.dispatch('activate');assert.ok(w.stores.has('another-app'));assert.ok(w.stores.has('everyday-athlete:https://example.test/other/:old'));assert.ok(!w.stores.has('everyday-athlete:'+w.scope+':old'));assert.ok(w.claimed());
});
test('an update activates only after an explicit update message',async()=>{
 const w=worker();await w.dispatch('install');assert.equal(w.activated(),false);await w.dispatch('message',{data:{type:'ACTIVATE_UPDATE'}});assert.equal(w.activated(),true);
});
