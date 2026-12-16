const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const origin='https://private.example';
const key=req=>req.url||req;
const saved=new Map();
const handlers={};
const cache={put:async(req,res)=>saved.set(key(req),res.clone()),match:async req=>saved.get(key(req))?.clone()};
const html=v=>'<title>Spiral Journal</title><script src="app.js?v='+v+'"></script><div id="recommended-activities"></div>';
const root=origin+(process.argv[2]||'/');
let version=1,offline=false,denied=false,assetFailure=false;
const notices=[];
const fetch=async request=>{
 const url=new URL(key(request));
 if(offline)throw new Error('offline');
 if(url.href===root)return denied?new Response('<title>Sign in</title>',{status:403}):new Response(html(version),{headers:{'content-type':'text/html'}});
 if(assetFailure&&url.pathname.endsWith('.js'))return new Response('Not found',{status:404});
 return new Response('version '+version);
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../docs/app/sw.js'),'utf8'),{URL,Response,fetch,self:{location:{origin},registration:{scope:root},addEventListener:(name,fn)=>handlers[name]=fn},caches:{open:async()=>cache}});
function net(url=root,mode='navigate'){
 let answer; handlers.fetch({request:{url,method:'GET',mode},respondWith:r=>answer=r}); return answer;
}
function warm(url=root){
 let answer; handlers.message({source:{url,postMessage:m=>notices.push(m.status)},data:{type:'CACHE_JOURNAL'},waitUntil:r=>answer=r});return answer;
}
(async ()=>{
 offline=true;assert.equal((await net()).status,503);
 assert.equal(net(root+'?code=not-cacheable'),undefined);
 assert.equal(net(origin+'/auth/callback'),undefined);
 if(root!==origin+'/')assert.equal(net(origin+'/app.js?v=1','cors'),undefined);
 assert.equal(net('https://other.example'),undefined);
 assert.equal(warm(origin+'/auth/callback'),undefined);
 offline=false;denied=true;await warm();assert.equal(saved.size,0);
 denied=false;await warm();assert.match(await saved.get(root).clone().text(),/v=1/);
 assert.deepEqual(notices,['unavailable','ready']);
 version=2;assetFailure=true;await warm();assert.match(await saved.get(root).clone().text(),/v=1/);
 assert.equal(notices.at(-1),'cached');
 denied=true;assert.equal((await net()).status,403);
 offline=true;assert.match(await (await net()).text(),/v=1/);
 assert.equal(await (await net(root+'app.js?v=1','cors')).text(),'version 1');
 offline=false;denied=false;assetFailure=false;await warm();offline=true;
 assert.match(await (await net()).text(),/v=2/);
 assert.equal(await (await net(root+'app.js?v=2','cors')).text(),'version 2');
 console.log('PWA offline, update, and authentication checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
