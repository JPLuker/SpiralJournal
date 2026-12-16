'use strict';
const journalOfflineStatus=document.getElementById('offline-status');
if ('serviceWorker' in navigator) {
 const prepareOffline=async()=>{
  const registration=await navigator.serviceWorker.ready;
  registration.active?.postMessage({type:'CACHE_JOURNAL'});
 };
 if(journalOfflineStatus)journalOfflineStatus.textContent='Preparing an offline copy…';
 navigator.serviceWorker.addEventListener('message',event=>{
  if(event.data?.type!=='JOURNAL_CACHE_STATUS'||!journalOfflineStatus)return;
  const status=event.data.status;
  journalOfflineStatus.textContent=status==='ready'||status==='cached'
   ?'Ready to use offline on this device.'
   :'Offline copy not ready. Reopen Spiral Journal while online.';
 });
 navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(prepareOffline).catch(()=>{
  if(journalOfflineStatus)journalOfflineStatus.textContent='Offline use isn’t available in this browser.';
 });
 addEventListener('online',()=>prepareOffline().catch(()=>{}));
} else if(journalOfflineStatus)journalOfflineStatus.textContent='Offline use isn’t available in this browser.';

let installJournalPrompt;
const installJournalButton=document.getElementById('install-journal');
const journalStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(installJournalButton){
 const status=document.getElementById('install-help');
 if(journalStandalone())installJournalButton.hidden=true;
 addEventListener('beforeinstallprompt',event=>{event.preventDefault();installJournalPrompt=event});
 addEventListener('appinstalled',()=>{installJournalPrompt=null;installJournalButton.hidden=true;status.textContent='Spiral Journal installed.'});
 installJournalButton.onclick=async()=>{
  if(installJournalPrompt){const prompt=installJournalPrompt;installJournalPrompt=null;await prompt.prompt();return}
  status.textContent='On Android, open this page in Chrome, then tap ⋮ → Add to Home screen → Install app. On iPhone or iPad, use Safari’s Share menu.';
 };
}
