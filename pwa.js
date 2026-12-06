'use strict';
window.installPrompt=null;
window.offlineMessage='Open this app online once to prepare offline access.';
let registration;
function offlineStatus(message) {
  window.offlineMessage=message;
  const el=document.querySelector('#offlineStatus');
  if(el)el.textContent=message;
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();window.installPrompt=event;
  const button=document.querySelector('#installButton');if(button)button.hidden=false;
});
window.addEventListener('appinstalled',()=>{
  window.installPrompt=null;
  const button=document.querySelector('#installButton');if(button)button.hidden=true;
  toast('App installed');
});
async function installApp() {
  const prompt=window.installPrompt;if(!prompt)return;
  await prompt.prompt();await prompt.userChoice;window.installPrompt=null;
  const button=document.querySelector('#installButton');if(button)button.hidden=true;
}
async function requestPersistentStorage() {
  const status=document.querySelector('#persistenceStatus');
  try {
    const granted=await navigator.storage?.persist?.();
    status.textContent=granted?'Storage protection enabled. Keep exporting backups.':'This browser manages storage automatically. Keep regular backups.';
  } catch {status.textContent='Storage protection could not be requested. Keep regular backups.';}
}
function showUpdate() {document.querySelector('#updateBanner').hidden=false;}
let refreshing=false;
if('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(refreshing)location.reload();
    else offlineStatus('Ready offline. Your journal saves on this device.');
  });
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async reg=>{
    registration=reg;
    if(reg.waiting)showUpdate();
    reg.addEventListener('updatefound',()=>{
      const worker=reg.installing;
      worker?.addEventListener('statechange',()=>{
        if(worker.state==='installed' && navigator.serviceWorker.controller)showUpdate();
        if(worker.state==='redundant')offlineStatus('Offline preparation failed. Reopen online to retry.');
      });
    });
    await navigator.serviceWorker.ready;
    offlineStatus('Ready offline. Your journal saves on this device.');
  }).catch(()=>offlineStatus('Offline setup is unavailable. Reopen this HTTPS site online to retry.'));
} else offlineStatus('Offline installation needs HTTPS or localhost. Open the published website.');
document.querySelector('#applyUpdate').addEventListener('click',()=>{
  if(!registration?.waiting)return;
  if(recoveryRaw!==null || !save()) {alert('Export your journal and resolve the storage problem before updating.');return;}
  refreshing=true;registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
});
