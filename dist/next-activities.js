'use strict';

// Suggestions are based only on journal checkmarks, not live game state.
function recommendActivities({wizard,all,done,storyWorlds,branches,chains}){
 const visited=new Set(all.filter(q=>done.has(q.id)).map(q=>q.world));
 const saved=all.find(q=>q.world.toLowerCase()===wizard.world.toLowerCase())?.world;
 const story=(world)=>all.filter(q=>q.world===world&&q.kind==='Main story')
  .sort((a,b)=>(a.order||Infinity)-(b.order||Infinity)||0);
 const activeStory=saved&&story(saved).find(q=>q.name.toLowerCase()===wizard.quest.toLowerCase()&&!done.has(q.id));
 const nextWorld=storyWorlds.find(world=>story(world).some(q=>!done.has(q.id)));
 const world=(saved&&story(saved).some(q=>!done.has(q.id))?saved:
  saved&&storyWorlds.includes(saved)?storyWorlds.slice(storyWorlds.indexOf(saved)+1).find(world=>story(world).some(q=>!done.has(q.id))):null)??nextWorld;
 const unfinishedStory=world?story(world).filter(q=>!done.has(q.id)):[];
 const branch=branches[world];
 let nextStory=activeStory||unfinishedStory[0];
 const journeyZone=wizard.recommendZone||activeStory?.zone||nextStory?.zone||'';
 if(!activeStory&&branch&&done.has(branch.fork)&&!done.has(branch.join)){
  const laneIds=new Set(branch.lanes.flatMap(x=>x.ids));
  if(nextStory&&(laneIds.has(nextStory.id)||nextStory.id===branch.join)){
   const lanes=branch.lanes.filter(x=>x.ids.some(id=>!done.has(id)));
   const lane=lanes.find(x=>x.ids.some(id=>done.has(id)))??lanes[0];
   if(lane)nextStory=unfinishedStory.find(q=>q.id===lane.ids.find(id=>!done.has(id)))??nextStory;
  }
 }
 const base=saved??nextStory?.world??storyWorlds.find(w=>visited.has(w))??'';
 const zen=['1het2al','ng4tdg','1y6zlyi','t4vyjk','rfwfij'];
 const collectibles=new Set([...zen,'1qod03e','4vv2gm','1mh24vo']);
 const byId=new Map(all.map(q=>[q.id,q]));
 const baseOrdinal=storyWorlds.indexOf(base);
 const nearby=q=>q.world===base;
 const sameZone=q=>Boolean(journeyZone&&q?.zone?.toLowerCase()===journeyZone.toLowerCase());
 const route=orderGuidedWorld(all.filter(nearby),chains,branches);
 const rank=new Map(route.map((q,i)=>[q.id,i]));
 const zoneStops=guidedZoneStops(route,chains);
 const observed=q=>nearby(q)||visited.has(q.world)||(baseOrdinal>=0&&storyWorlds.indexOf(q.world)>=0&&storyWorlds.indexOf(q.world)<baseOrdinal);
 const tracked=new Set(wizard.sideTracked??[]);
 const prereq={penny:['d1mfqk'],shelus:['mrsqde'],colossus:['yct18h'],kirby:['1d412lk'],sunken:['1kah9mr','19jigju']};
 const level=Number(wizard.level)||0, skipped=new Set(wizard.guideSkipped??[]);
 const incomplete=chains.map(chain=>{
  const remaining=chain.ids.filter(id=>!done.has(id)), started=remaining.length<chain.ids.length;
  const tracking=remaining.some(id=>tracked.has(id));
  const gate=prereq[chain.id];
  const reachedGate=!gate||gate.some(id=>done.has(id)||all.some(q=>q.name===id&&done.has(q.id)));
  const levelMet=!chain.requiredLevel||level>=chain.requiredLevel;
  const specificGate=!chain.requires||done.has(chain.requires);
  const anchor=chain.after??optionalStops[chain.id];
  const eligible=verifiedSideStepReady(chain,remaining[0],done,level,skipped)&&(started||(levelMet&&reachedGate&&specificGate&&(!anchor||done.has(anchor))));
  return {chain,remaining,started,tracking,eligible,close:sameZone(byId.get(remaining[0]))};
 }).filter(c=>c.remaining.length);
 const compare=(a,b)=>Number(b.tracking)-Number(a.tracking)||Number(b.close)-Number(a.close)||Number(b.started)-Number(a.started)||
  (level?Math.abs(level-(a.chain.suggestedLevel??level))-Math.abs(level-(b.chain.suggestedLevel??level)):0)||
  (a.chain.suggestedLevel??Infinity)-(b.chain.suggestedLevel??Infinity)||0;
 // KingsIsle offers this one detour in parallel with Skeleton Crew. Keep
 // the ordered stop after Skeleton Crew, but show the pickup before it closes.
 const piratesId='1t8aihf', skeletonId='1n4623h';
 const piratesSkipped=skipped.has(piratesId);
 const pending=all.filter(q=>q.kind!=='Main story'&&q.kind!=='Dungeon step'&&!done.has(q.id)&&!(q.id===piratesId&&piratesSkipped));
 const parallelSide=nextStory?.id===skeletonId?pending.find(q=>q.id===piratesId&&nearby(q)):null;
 const localChain=parallelSide?null:incomplete.filter(c=>c.chain.world===base&&c.eligible).sort(compare)[0];
 const sideQuest=parallelSide??(localChain?null:pending.filter(q=>nearby(q)&&!collectibles.has(q.id)&&!chains.some(c=>c.ids.includes(q.id))&&!sidePlacements[q.id]?.manual&&(!(sidePlacements[q.id]?.requires??sidePlacements[q.id]?.after??zoneStops.get(q.id))||done.has(sidePlacements[q.id]?.requires??sidePlacements[q.id]?.after??zoneStops.get(q.id)))&&(!sidePlacements[q.id]?.min||level>=sidePlacements[q.id].min)&&(!sidePlacements[q.id]?.max||level<=sidePlacements[q.id].max)).sort((a,b)=>Number(tracked.has(b.id))-Number(tracked.has(a.id))||Number(sameZone(b))-Number(sameZone(a))||rank.get(a.id)-rank.get(b.id))[0]);
 const side=localChain;
 const zeke=zen.map(id=>byId.get(id)).find(q=>q&&!done.has(q.id));
 const collectibleReady=q=>q.id!==smithsId||smithsReady(done);
 const collect=pending.find(q=>nearby(q)&&collectibles.has(q.id)&&!zen.includes(q.id)&&collectibleReady(q))??(zeke&&observed(zeke)&&collectibleReady(zeke)?zeke:null)??pending.find(q=>observed(q)&&collectibles.has(q.id)&&!zen.includes(q.id)&&collectibleReady(q));
 const available=q=>{
  const chain=incomplete.find(c=>c.chain.ids.includes(q.id));
  if(chain)return chain.eligible&&chain.remaining[0]===q.id;
  const p=sidePlacements[q.id], gate=p?.requires??p?.after??zoneStops.get(q.id);
  return Boolean(gate&&done.has(gate)&&!p?.manual&&(!p?.min||level>=p.min)&&(!p?.max||level<=p.max));
 };
 const pendingLocal=pending.filter(q=>!collectibles.has(q.id)&&nearby(q)&&q.zone&&available(q)&&!side?.chain.ids.includes(q.id)&&q!==sideQuest)
  .sort((a,b)=>Number(sameZone(b))-Number(sameZone(a))||rank.get(a.id)-rank.get(b.id));
 const groups=new Map();
 for(const q of all){
  if(q.world!==base||q.kind==='Main story'||!q.zone||side?.chain.ids.includes(q.id)||collectibles.has(q.id))continue;
  let g=groups.get(q.zone);
  if(!g){g={zone:q.zone,left:0,total:0};groups.set(q.zone,g)}
  ++g.total;if(!done.has(q.id))++g.left;
 }
 const goal=[...groups.values()].filter(g=>g.left&&g.left<g.total).sort((a,b)=>a.left-b.left)[0];
 return {nextStory,activeStory,base,side,sideQuest,collect,goal,pendingLocal,byId,sameZone};
}

function drawNextActivities(wizard,all,done){
 const nav=el('recommended-activities');
 const r=recommendActivities({wizard,all,done,storyWorlds:arcDefinitions.flatMap(a=>a.worlds),branches:routeBranches,chains:sideChains});
 const next=r.nextStory, side=r.side, extra=r.sideQuest, collect=r.collect, goal=r.goal, base=r.base;
 const fallback=r.pendingLocal[0];
 const active=el('guide-progress').dataset.activeQuest;
 const cards=[
  ...(next&&next.id!==active?[['Story',next?.name??'You’re caught up',next?[next.zone||next.world,next===r.activeStory?'Your current story quest':'Next story quest'].join(' · '):'No listed main quests left.',()=>showWorld(next.world,'Main story',next.name)]]:[]),
  ...((side?.remaining[0]??extra?.id)!==active?[['Side quest',side?.chain.name??extra?.name??'No nearby suggestion',side?(side.tracking?'Tracked chain':side.close?'Same zone':side.started?'Already started':'Available in this world')+(side.chain.name===r.byId.get(side.remaining[0]).name?'':' · Next: '+r.byId.get(side.remaining[0]).name):extra?[extra.zone||extra.world,r.sameZone(extra)?'Same zone':'Available side quest'].join(' · '):'No unlocked, unfinished side quest in this world.',
   side?()=>showWorld(side.chain.world,'Side quest',side.chain.name):extra?()=>showWorld(extra.world,'Side quest',extra.name):null]]:[]),
  ...((collect?.id??fallback?.id)!==active?[['Completionist',collect?.name??fallback?.name??'No unlocked goal here',collect?(collect.id===smithsId?'All ten locations accessible':collect.world+' · Collectible quest'):fallback?fallback.zone+' · Unfinished optional quest':'More goals appear as your route opens.',
   collect?.id===smithsId?()=>showWorld(collect.world,'Side quest',collect.name):collect?()=>showWorld(collect.world,'Side quest',collect.name):fallback?()=>showWorld(fallback.world,'Side quest',fallback.name):null]]:[])
 ];
 const signature=JSON.stringify(cards.map(c=>c.slice(0,3)));
 if(nav.dataset.signature===signature)return;
 nav.dataset.signature=signature;
 nav.replaceChildren(...cards.map(([label,title,info,action])=>{
  const row=make('li'), card=make(action?'button':'div'), kind=make('span',label), name=make('strong',title), desc=make('small',info);
  card.className='activity-choice';kind.className='activity-kind';
  if(action){card.type='button';card.onclick=action}
  card.append(kind,name,desc);row.append(card);return row;
 }));
}
