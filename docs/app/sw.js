'use strict';
const ROOT=self.registration.scope;
const scope=new URL(ROOT);
const CACHE='spiral-journal-pages-shell-v1:'+scope.pathname;
const shared=['./quests.json?v=wizard-city-qa-1','./manifest.webmanifest?v=w101-1','./icons/spiral-192.png','./icons/spiral-512.png'];
const assetPath=/^\/(?:[\w-]+\.(?:js|css|json|webmanifest)|(?:art|icons)\/[\w./-]+)$/;
const applicationShell=html=>/<title>Spiral Journal<\/title>/i.test(html)&&/id="recommended-activities"/i.test(html)&&/src="[^"]*app\.js/i.test(html);
const sameOrigin=url=>url.origin===self.location.origin;
const assetResponse=response=>response.ok&&!response.redirected&&response.type!=='opaque'&&!/html/i.test(response.headers.get('content-type')||'');
const permittedAsset=url=>sameOrigin(url)&&url.pathname.startsWith(scope.pathname)&&assetPath.test('/'+url.pathname.slice(scope.pathname.length))&&url.href!==new URL('sw.js',ROOT).href&&[...url.searchParams.keys()].every(key=>key==='v');
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function cacheShell(response){
 if(!response.ok||response.redirected||response.type==='opaque')return false;
 const html=await response.clone().text();
 if(!applicationShell(html))return false;
 const assets=[...new Set([...shared,...Array.from(html.matchAll(/\b(?:src|href)="([^"]+)"/gi),m=>m[1])])]
  .map(path=>new URL(path,ROOT)).filter(permittedAsset);
 // Verify the entire bundle before replacing the cached shell. If an update
 // fails halfway, the old HTML and its versioned dependencies still work.
 const loaded=await Promise.all(assets.map(async url=>{
  const r=await fetch(url.href,{credentials:'same-origin',cache:'no-store'});
  if(!assetResponse(r))throw new Error('Journal asset unavailable');
  return [url.href,r];
 }));
 const cache=await caches.open(CACHE);
 await Promise.all(loaded.map(([url,r])=>cache.put(url,r)));
 await cache.put(ROOT,response.clone());
 return true;
}
self.addEventListener('message',event=>{
 if(event.data?.type!=='CACHE_JOURNAL'||!event.source?.url||event.source.url.split('#')[0]!==ROOT)return;
 // Report readiness only after the protected shell and every required asset are saved.
 const reply=status=>event.source.postMessage?.({type:'JOURNAL_CACHE_STATUS',status});
 event.waitUntil(fetch(ROOT,{credentials:'same-origin',cache:'no-store'}).then(cacheShell)
  .then(ok=>reply(ok?'ready':'unavailable')).catch(async ()=>{
   const cache=await caches.open(CACHE);
   const saved=await cache.match(ROOT);
   reply(saved?'cached':'unavailable');
  }));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(!sameOrigin(url))return;
 if(req.mode==='navigate'&&url.href===ROOT){
  // A response from the host (including a sign-in redirect or denial) always
  // wins. Offline fallback happens only when the network request throws.
  event.respondWith(fetch(req,{cache:'no-store'}).catch(async ()=> (await caches.open(CACHE)).match(ROOT).then(r=>r||new Response('Spiral Journal needs to be opened online once before offline use.',{status:503,headers:{'content-type':'text/plain'}}))));
 }else if(permittedAsset(url)){
  event.respondWith(fetch(req).catch(async ()=> (await caches.open(CACHE)).match(req).then(r=>r||Response.error())));
 }
});
