'use strict';

// Optional stops are recommendations. They are not dependencies of the story.
const optionalStops={
 penny:'d1mfqk',kraken:'yct18h',shelus:'yct18h',
 colossus:'yct18h',kirby:'yct18h',sunken:'1kah9mr',crab:'v260oz'
};
let sidePlacements={};
const guidedCollectibles=new Map([['1het2al','1d412lk'],['ng4tdg',null],['1y6zlyi',null],['t4vyjk',null],['rfwfij',null],['1qod03e',null]]);
const smithsId='1het2al';
const smithsReady=done=>done.has('1d412lk')&&done.has('yct18h'); // Three Streets rejoin + Colossus access.
const zekeOrder=['1het2al','ng4tdg','1y6zlyi','t4vyjk','rfwfij'];
function guidedZoneStops(rows,chains){
 const zones=new Map(), grouped=new Map(), known=new Set(chains.flatMap(c=>c.ids));
 for(const q of rows){
  if(q.kind!=='Main story'||!q.zone||!q.order)continue;
  const rank=q.order;
  if(!zones.has(q.zone)||zones.get(q.zone).rank>rank)zones.set(q.zone,{id:q.id,rank});
 }
 for(const q of rows)if(q.kind==='Side quest'&&!known.has(q.id)&&!guidedCollectibles.has(q.id)&&!sidePlacements[q.id]&&zones.has(q.zone))grouped.set(q.id,zones.get(q.zone).id);
 return grouped;
}
function orderGuidedWorld(rows,chains,branches={}){
 const byId=new Map(rows.map(q=>[q.id,q])), ids=new Set(), out=[], waiting=new Map();
 function add(row){
  if(!row||ids.has(row.id))return;
  ids.add(row.id);out.push(row);
  for(const group of (waiting.get(row.id)??[]).sort((a,b)=>a.level-b.level))for(const id of group.entries)add(byId.get(id));
 }
 function schedule(stop,entries,level=0){
  if(!byId.has(stop))return;
  const list=waiting.get(stop)??[];
  list.push({entries,level});waiting.set(stop,list);
 }
 const story=rows.filter(q=>q.kind==='Main story').sort((a,b)=>(a.order||Infinity)-(b.order||Infinity)||0);
 for(const [id,stop] of guidedCollectibles)if(byId.has(id))schedule(stop??story[0]?.id,[id]);
 for(const chain of chains)schedule(chain.displayAfter??chain.after??optionalStops[chain.id],chain.ids,chain.suggestedLevel??0);
 for(const [id,p] of Object.entries(sidePlacements))if(!guidedCollectibles.has(id)&&byId.has(id))schedule(p.displayAfter??p.after,[id],p.min??0);
 for(const [id,stop] of guidedZoneStops(rows,chains))schedule(stop,[id]);
 for(const q of story)add(q);
 for(const chain of chains)for(const id of chain.ids)add(byId.get(id));
 for(const q of rows)add(q);
 return out;
}

function earlierOnPath(q,rows,branches,chains,done){
 if(q.kind!=='Main story'){
  const chain=chains.find(c=>c.ids.includes(q.id));
  return chain?chain.ids.slice(0,chain.ids.indexOf(q.id)):[];
 }
 if(!q.order)return [];
 const story=rows.filter(r=>r.world===q.world&&r.kind==='Main story'&&r.order>0&&r.order<q.order);
 const b=branches[q.world];
 if(!b)return story.map(x=>x.id);
 const join=rows.find(r=>r.world===q.world&&r.id===b.join);
 // Reaching the join or a later story quest proves all three paths were
 // cleared. Still show the list and ask before recording any checkmarks.
 if(join?.order&&q.order>=join.order)return story.map(r=>r.id);
 const lane=b.lanes.find(l=>l.ids.includes(q.id));
 const laneIds=new Set(b.lanes.flatMap(l=>l.ids));
 const eligible=new Set(lane?lane.ids.slice(0,lane.ids.indexOf(q.id)):[]);
 return story.filter(r=>!laneIds.has(r.id)||eligible.has(r.id)).map(r=>r.id);
}

function laneAnchoredOptional(q,lanes,chainByQuest,zoneStops){
 if(q.kind==='Main story')return '';
 let anchor=sidePlacements[q.id]?.after;
 const chain=chainByQuest.get(q.id);
 if(!anchor&&chain)anchor=chain.after??optionalStops[chain.id];
 anchor??=zoneStops?.get(q.id);
 return lanes.find(l=>l.ids.includes(anchor))?.name??'';
}

// Audited chains may have later quests that unlock at a higher level. A
// skipped prerequisite is not completed; later steps must wait for it.
function verifiedSideStepReady(chain,id,done,level,skipped){
 if(!chain?.strictOrder)return true;
 return !skipped?.has(id)&&level>=(chain.stepMin?.[id]??0)&&
  chain.ids.slice(0,chain.ids.indexOf(id)).every(previous=>done.has(previous));
}

function nextOnGuide(route,after,done,branches,chains,level,skipped=new Set()){
 const i=after?route.findIndex(q=>q.id===after.id):-1;
 const chainById=new Map(chains.flatMap(c=>c.ids.map(id=>[id,c])));
 const b=branches[route[0]?.world];
 const zoneStops=guidedZoneStops(route,chains);
 const laneIds=new Set(b?.lanes.flatMap(l=>l.ids)??[]);
 const eligible=q=>{
  if(done.has(q.id))return false;
  if(q.kind==='Main story')return true;
  if(q.kind==='Dungeon step')return false; // Parent quest owns story completion.
  if(skipped.has(q.id))return false;
  if(q.id===smithsId&&!smithsReady(done))return false;
  const c=chainById.get(q.id), p=sidePlacements[q.id];
  if(!verifiedSideStepReady(c,q.id,done,level,skipped))return false;
  if(p?.manual||(p?.requires&&!done.has(p.requires))||(c?.requires&&!done.has(c.requires)))return false;
  if(p?.min&&level<p.min)return false;
  if(p?.max&&level>p.max)return false;
  if(guidedCollectibles.has(q.id)){
   const i=zekeOrder.indexOf(q.id);
   return i<=0||done.has(zekeOrder[i-1]);
  }
  const anchor=p?.after??(c?(c.after??optionalStops[c.id]):zoneStops.get(q.id));
  return Boolean((done.has(anchor)||c?.ids.some(id=>done.has(id)))&&(!c?.requiredLevel||level>=c.requiredLevel||c.ids.some(id=>done.has(id))));
 };
 const lane=b?.lanes.find(x=>x.ids.includes(after?.id));
 if(lane){
  const following=lane.ids.slice(lane.ids.indexOf(after.id)+1).find(id=>!done.has(id));
  if(following){
   const followingIndex=route.findIndex(q=>q.id===following);
   const detour=route.slice(i+1,followingIndex).find(q=>q.kind!=='Main story'&&laneAnchoredOptional(q,[lane],chainById,zoneStops)&&eligible(q));
   if(detour)return detour;
   return route[followingIndex];
  }
 }
 for(const q of route.slice(i+1)){
  if(!eligible(q))continue;
  if(b&&q.kind==='Main story'&&q.id===b.join){
   const pending=route.find(x=>laneIds.has(x.id)&&!done.has(x.id));
   if(pending)return pending;
  }
  return q;
 }
 return undefined;
}
