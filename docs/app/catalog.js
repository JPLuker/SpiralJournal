'use strict';
let catalog=[], catalogLinks={}, orderGuides={}, qready=false;


let questLinks={}, catalogAudit={}, routeBranches={}, detourLabels={}, branchLabels=new Map(), catalogById=new Map();
let sideChains=[], sideChainByQuest=new Map();
const bySuggestedLevel=(a,b)=>(a.suggestedLevel??Infinity)-(b.suggestedLevel??Infinity)||0;
const openBranches=new Set(), openZones=new Map();
function makeQuestSections(rows,world,guided=false){
 const out=[], byKey=new Map();let storyZone;
 for(const q of rows){
  if(q.inlineFork){out.push(q);byKey.clear();storyZone=undefined;continue}
  const chain=guided?sideChainByQuest.get(q.id):null;
  const optional=guided&&isSide(q);
  const label=optional?(chain?'Optional · '+chain.name:guidedCollectibles.has(q.id)?'Optional · Collectibles':q.zone?'Optional · '+q.zone:'Optional · Location unverified'):world?(q.zone||detourLabels[q.id]||(q.kind==='Main story'?'Other story quests':q.kind==='Side quest'?'Optional · Location unverified':q.kind)):q.world;
  // Keep a continuous visit to a story zone together, even when an optional
  // stop falls between two main quests. Later returns still stay in order.
  if(guided&&!optional&&label!==storyZone){byKey.clear();storyZone=label}
  let group=byKey.get(label);
  if(!group){group={label,rows:[],slot:out.length,chain,optional};out.push(group);byKey.set(label,group)}
  group.rows.push(q);
 }
 return out;
}
function groupIds(group){return group.chain?.ids??group.rows.map(q=>q.id)}
function hasUnfinished(rows,done){return rows.some(q=>!done.has(q.id))}
function visibleQuestLanes(branch,rows,zoneStops,done,hide){
 return branch.lanes.map(lane=>({lane,rows:rows.filter(q=>lane.ids.includes(q.id)||laneAnchoredOptional(q,[lane],sideChainByQuest,zoneStops))}))
  .filter(path=>!hide||hasUnfinished(path.rows,done));
}
function zoneCount(group,done){return groupIds(group).filter(id=>done.has(id)).length}
function zoneProgress(group,done){return zoneCount(group,done)+' / '+groupIds(group).length+' done'}
function nextInChain(group,done){
 const next=group.chain.ids.find(id=>!done.has(id));
 return next?'Next unchecked: '+catalogById.get(next).name:'Chain complete';
}
function refreshZones(list,sections,done){
 for(const n of list.querySelectorAll('[data-zone-count]')){
  const group=sections[Number(n.dataset.zoneCount)];
  n.textContent=zoneProgress(group,done);
 }
 for(const n of list.querySelectorAll('[data-chain-next]'))n.textContent=nextInChain(sections[Number(n.dataset.chainNext)],done);
}
function viewQuestZone(group,context,openByDefault,done,mount,hide){
 const area=make('li'), detail=make('details'), title=make('summary'), name=make('strong',group.label), count=make('span'), entries=make('ul');
 area.className='questzone';area.classList.toggle('guided-optional',Boolean(group.optional));entries.className='zonequests';if(group.rows.every(q=>q.kind==='Main story'&&q.order>0))area.classList.add('story-stop');
 const id=context+'|'+(group.chain?.id??group.slot+'|'+group.label);
 count.dataset.zoneCount=String(group.slot);count.textContent=zoneProgress(group,done);
 if(group.chain&&Number.isInteger(group.chain.suggestedLevel)){
  const label=make('span'), level=make('small','Suggested: Lv. '+group.chain.suggestedLevel+'+');
  label.className='chain-title';label.append(name,level);title.append(label,count);
 }else title.append(name,count);
 detail.append(title);
 if(group.chain){
  area.classList.add('side-chain');entries.setAttribute('aria-label',group.label+' quest order');
  const sub=make('div'), next=make('span',nextInChain(group,done)), link=make('a','Quest order source');
  next.dataset.chainNext=String(group.slot);link.href=group.chain.source;sub.className='side-chain-summary';
  sub.append(next,link);detail.append(sub);
  if(group.chain.startHint){
   const info=make('p');info.className='chain-unlock';
   if(group.chain.requiredLevel)info.append(make('strong','Requires level '+group.chain.requiredLevel+'. '));
   info.append(document.createTextNode(group.chain.startHint+' '));
   if(group.chain.startSource){const src=make('a','Start details');src.href=group.chain.startSource;info.append(src)}
   detail.append(info);
  }
 }
 detail.append(entries);area.append(detail);
 const fill=()=>{
  if(entries.firstChild)return;
  for(const row of group.rows)if(!hide||!done.has(row.id)){
   const item=mount(row);
   if(group.chain){
    const step=make('span',String(group.chain.ids.indexOf(row.id)+1));
    step.className='chain-step';step.setAttribute('aria-hidden','true');
    item.classList.add('chain-quest');item.prepend(step);
   }
   entries.append(item);
  }
  if(!entries.firstChild)entries.append(make('li','All listed quests complete.'));
 };
 detail.open=openZones.get(id)??openByDefault;
 if(detail.open)fill();
 detail.ontoggle=()=>{if(detail.open)fill();openZones.set(id,detail.open);if(openZones.size>400)openZones.delete(openZones.keys().next().value)};
 return area;
}
// Keep the list and the document steady independently. On Hide completed,
// anchor a surviving row while the checked row is removed.
function holdQuestPosition(list,row,update,{removing=false}={}){
 const viewport=list.getBoundingClientRect(), scroll=list.scrollTop, page=window.scrollY;
 const rows=Array.from(list.querySelectorAll('.qlrow')).filter(r=>r.getClientRects().length);
 const index=rows.indexOf(row);
 const anchor=removing?(rows[index+1]||rows[index-1]):row;
 const id=anchor?.querySelector('input').dataset.qid;
 const offset=anchor?anchor.getBoundingClientRect().top-viewport.top:0;
 const hadFocus=row?.contains(document.activeElement);
 update();
 const next=id?Array.from(list.querySelectorAll('input[data-qid]')).find(x=>x.dataset.qid===id):null;
 list.scrollTop=scroll;
 if(next?.getClientRects().length){
  list.scrollTop+=next.closest('.qlrow').getBoundingClientRect().top-list.getBoundingClientRect().top-offset;
 }
 // The progress sections above the list can wrap differently after an update.
 const pageShift=list.getBoundingClientRect().top-viewport.top+window.scrollY-page;
 window.scrollTo({top:page+pageShift,behavior:'instant'});
 if(removing&&hadFocus)(next?.getClientRects().length?next:list).focus({preventScroll:true});
}
function refreshBranchProgress(branch,fork,done){
 if(!fork||!branch)return;
 const count=branch.lanes.filter(lane=>lane.ids.every(id=>done.has(id))).length;
 fork.querySelector('.branchheading>span').textContent=count+' / '+branch.lanes.length+' paths complete';
 fork.querySelector('.branchjoin strong').textContent=count===branch.lanes.length?'Paths complete. Next: ':'The paths rejoin at ';
 fork.querySelectorAll('.branchlanes summary>span').forEach((n,i)=>{
  const lane=branch.lanes[i];
  n.textContent=lane.ids.filter(id=>done.has(id)).length+' / '+lane.ids.length;
 });
}
function viewBranchFork(branch,world,done,mount,hide,paths){
 const area=make('li'), heading=make('div'), text=make('div'), picker=make('div'), allDone=branch.lanes.every(lane=>lane.ids.every(id=>done.has(id)));
 area.className='branchfork';area.id='quest-branch-fork';
 const complete=branch.lanes.filter(lane=>lane.ids.every(id=>done.has(id))).length;
 heading.className='branchheading';picker.className='branchlanes';area.dataset.paths=String(paths.length);
 const forkQuest=catalogById.get(branch.fork);
 text.append(make('strong',branch.name),make('span',forkQuest?'After '+forkQuest.name+': complete all three paths in any order.':'Complete all three paths in any order.'));
 heading.append(text,make('span',complete+' / '+branch.lanes.length+' paths complete'));area.append(heading);
 const player=current().id;
 for(const {lane,rows} of paths){
  const detail=make('details'), summary=make('summary'), entries=make('ul'), k=player+'|'+world+'|'+lane.name;
  const n=lane.ids.filter(id=>done.has(id)).length;
  detail.open=openBranches.has(k);detail.ontoggle=()=>{if(detail.open)openBranches.add(k);else openBranches.delete(k)};
  summary.append(make('strong',lane.name),make('span',n+' / '+lane.ids.length));
  for(const q of rows){
   if(hide&&done.has(q.id))continue;
   entries.append(mount(q));
  }
  if(!entries.children.length)entries.append(make('li','Path complete.'));
  detail.append(summary,entries);picker.append(detail);
 }
 const wires=make('div');wires.className='branch-wires';wires.setAttribute('aria-hidden','true');
 for(const cls of ['split','merge']){const lines=wires.cloneNode();lines.classList.add(cls);for(let i=0;i<paths.length;i++)lines.append(make('i'));if(cls==='split')area.append(lines,picker);else area.append(lines)}
 const join=catalogById.get(branch.join);
 const rejoin=make('p');rejoin.className='branchjoin';rejoin.append(make('strong',allDone?'Paths complete. Next: ':'The paths rejoin at '),make('span',join?.name??'the next story quest'));
 const source=make('a','Quest guide');source.href=branch.source;rejoin.append(source);area.append(rejoin);
 return area;
}
const arcDefinitions=[
 {id:'arc1',title:'Arc 1',subtitle:'Wizard City to Dragonspyre',worlds:['Wizard City','Krokotopia','Marleybone','MooShu','Dragonspyre']},
 {id:'arc2',title:'Arc 2',subtitle:'Celestia to Khrysalis',worlds:['Celestia','Zafaria','Avalon','Azteca','Khrysalis']},
 {id:'arc3',title:'Arc 3',subtitle:'Polaris to Empyrea',worlds:['Polaris','Mirage','Empyrea']},
 {id:'arc4',title:'Arc 4',subtitle:'Karamelle to Wallaru',worlds:['Karamelle','Lemuria','Novus','Wallaru']},
 {id:'arc5',title:'Arc 5',subtitle:'Darkmoor and Ahmarra',worlds:['Darkmoor','Ahmarra']}
];
const optionalWorlds=['Grizzleheim','Wysteria','Aquila','Catacombs','The Four Dungeons','Arcanum','Level quests','Events','Crafting','Fishing','Gardening','Pets','Photomancy','Monstrology','Daily assignments'];
function worldDestinationList(available){
 const story=arcDefinitions.flatMap(a=>[
  ...(a.id==='arc5'?[{world:'Selenopolis',label:'Expansion · Interlude',kind:'story'}]:[]),
  ...a.worlds.map(world=>({world,label:(a.id==='arc1'?'Base story':'Expansion')+' · '+a.title,kind:'story'}))
 ]);
 const ordered=[...story,...optionalWorlds.map((world,i)=>({world,label:i<6?'Side world':'Collection',kind:'optional'}))];
 const all=[...ordered,...available.filter(w=>!ordered.some(x=>x.world===w)).map(world=>({world,label:'Collection',kind:'optional'}))];
 return all.filter(x=>available.includes(x.world));
}
function worldProgressLabel(done,total,kind){
 if(!total)return kind==='badges'?'No badges listed':'No quests listed';
 const pct=done===total?100:Math.min(99,Math.round(done*100/total));
 return pct+'% '+kind;
}
function drawWorldRail(worlds,selected,done){
 const rail=el('world-rail');
 const entries=worldDestinationList(worlds).map(x=>{
  const rows=x.kind==='story'?storyRows(x.world):catalog.filter(q=>q.world===x.world&&q.kind!=='Dungeon step');
  if(activeJournalView==='badges'){
   const {earned,total}=badgeProgressFor(current(),x.world);
   return {...x,count:worldProgressLabel(earned,total,'badges'),detail:total?earned+' of '+total+' standard badges earned':'No standard badges listed'};
  }
  const [n,total]=percentOf(rows,done);
  const kind=x.kind==='story'?'story':'quests';
  return {...x,count:worldProgressLabel(n,total,kind),detail:total?n+' of '+total+' '+(kind==='story'?'story quests':'listed quests')+' complete':'No quests listed'};
 });
 const content=JSON.stringify([selected,entries]);
 if(rail.dataset.content===content)return;
 const oldFocus=document.activeElement?.closest('#world-rail')?.dataset.world;
 const oldScroll=rail.scrollLeft,sectionChanged=rail.dataset.selection!==selected;
 rail.dataset.content=content;rail.dataset.selection=selected;
 rail.replaceChildren(...entries.map(item=>{
  const b=make('button');b.type='button';b.className='world-tab';b.dataset.world=item.world;b.setAttribute('aria-current',item.world===selected?'true':'false');
  b.title=item.detail;b.setAttribute('aria-label',item.world+', '+item.detail);
  b.append(make('small',item.label),make('strong',item.world||'All worlds'),make('span',item.count));
  if(['Wysteria','Catacombs','The Four Dungeons'].includes(item.world))b.classList.add('world-emblem');
  b.onclick=()=>{if(el('qworld').value===item.world)return;el('qworld').value=item.world;el('qfind').value='';guideFocusId=null;drawQuestCatalog()};
  return b;
 }));
 rail.scrollLeft=oldScroll;
 const button=[...rail.children].find(b=>b.dataset.world===selected);
 if(sectionChanged&&button)rail.scrollLeft=Math.max(0,button.offsetLeft-(rail.clientWidth-button.offsetWidth)/2);
 if(oldFocus!==undefined)[...rail.children].find(b=>b.dataset.world===oldFocus)?.focus({preventScroll:true});
}
let selectedCharacterForCatalog=null, guideFocusId=null;
const isSide=q=>q.kind!=='Main story';
let checkpointUndo=null;
function drawCheckpointUndo(w){
 const box=el('quest-undo'), change=checkpointUndo;
 box.hidden=change?.owner!==w;
 if(box.hidden)return;
 el('quest-change').textContent=change.description;
 el('undo-quest-change').onclick=()=>{
  const before={world:w.world,quest:w.quest,guideQuest:w.guideQuest,guideSkipped:w.guideSkipped,questDone:w.questDone};
  Object.assign(w,change.previous,{questDone:w.questDone.filter(id=>!change.added.includes(id))});
  if(!persist()){Object.assign(w,before);return}
  checkpointUndo=null;drawQuestCatalog();note('Quest update undone.');
 };
}

function previewQuestCheckpoint(w,q,all,route){
 const done=new Set(w.questDone);
 const ids=q.kind==='Main story'?earlierOnPath(q,all,routeBranches,sideChains,done).filter(id=>!done.has(id)):[];
 if(!ids.length){applyQuestCheckpoint(w,q,all,route);return}
 const candidates=new Map(all.map(row=>[row.id,row.name]));
 el('checkpoint-summary').textContent='Set '+q.name+' as current. You can also mark '+ids.length+' earlier story '+(ids.length===1?'quest':'quests')+' on this path.';
 el('checkpoint-items').replaceChildren(...ids.map(id=>make('li',candidates.get(id))));
 el('checkpoint-detail').open=false;
 const dialog=el('checkpoint-preview');
 el('checkpoint-current').onclick=()=>{dialog.close();applyQuestCheckpoint(w,q,all,route)};
 el('checkpoint-mark').onclick=()=>{dialog.close();applyQuestCheckpoint(w,q,all,route,{markEarlier:true})};
 dialog.showModal();
}
function applyQuestCheckpoint(w,q,all,route,{complete=false,skip=false,markEarlier=false}={}){
 const done=new Set(w.questDone);
 const previous={world:w.world,quest:w.quest,guideQuest:w.guideQuest,guideSkipped:w.guideSkipped};
 guideFocusId=null;
 const oldChecks=w.questDone;
 const skipped=new Set(w.guideSkipped);
 if(skip)skipped.add(q.id);else skipped.delete(q.id);
 w.guideSkipped=[...skipped];
 const added=skip?[]:[...(markEarlier?earlierOnPath(q,all,routeBranches,sideChains,done):[]),...(complete?[q.id]:[])].filter(id=>!done.has(id));
 for(const id of added)done.add(id);
 const following=(complete||skip)?nextOnGuide(route,q,done,routeBranches,sideChains,Number(w.level)||0,skipped):q;
 w.guideQuest=following?.id??'';
 if(following?.kind==='Main story'){w.quest=following.name;w.world=following.world}
 else if(q.kind==='Main story'){w.world=q.world;w.quest=q.name}
 w.questDone=[...done];
 if(!persist()){Object.assign(w,previous,{questDone:oldChecks});return}
 const description=skip?'Skipped for now: '+q.name:complete
  ?'Completed '+q.name+(added.length>1?' and '+(added.length-1)+' earlier on this path.':'.')
  :'Current: '+q.name+(added.length?' · '+added.length+' earlier marked complete':'');
 checkpointUndo={owner:w,previous,added,description};
 drawQuestCatalog();
}
function renderGuideControls(w,all,route,done,guided){
 const panel=el('guide-progress');panel.hidden=!guided;
 if(!guided)return;
 const active=route.find(q=>q.id===guideFocusId&&!done.has(q.id)&&(q.id!==smithsId||smithsReady(done)))??route.find(q=>q.id===w.guideQuest&&!done.has(q.id)&&(q.id!==smithsId||smithsReady(done)))??
  route.find(q=>q.kind==='Main story'&&q.name===w.quest&&q.world===w.world&&!done.has(q.id))??
  nextOnGuide(route,null,done,routeBranches,sideChains,Number(w.level)||0,new Set(w.guideSkipped));
 panel.dataset.activeQuest=active?.id??'';
 const finish=el('guide-finish'),skip=el('guide-skip');
 const here=route[0]?.world;
 const worlds=arcDefinitions.flatMap(a=>a.worlds), index=worlds.indexOf(here);
 const onward=!active&&(el('quest-catalog').hidden||el('qshowstory').checked)&&index>=0&&worlds.slice(index+1).find(world=>storyRows(world).some(q=>!done.has(q.id)));
 finish.textContent=onward?'Open '+onward:'Complete & continue';
 el('guide-current').textContent=active?.name??'No ordered quests left here';
 el('guide-detail').textContent=active?(active.kind==='Main story'?'Story':'Optional')+' · '+active.world:'You can still check off other optional quests below.';
 finish.disabled=!active&&!onward;skip.hidden=!active||!isSide(active);
 if(onward)finish.onclick=()=>{guideFocusId=null;el('qworld').value=onward;el('qfind').value='';drawQuestCatalog();focusQuickGuide()};
 if(active){finish.onclick=()=>applyQuestCheckpoint(w,active,all,route,{complete:true});skip.onclick=()=>applyQuestCheckpoint(w,active,all,route,{skip:true})}
}
function focusChecklist(){
 el('quest-heading').focus({preventScroll:true});
 el('quest-catalog').scrollIntoView({block:'start'});
}
function focusQuickGuide(){
 const quick=el('guide-progress');
 const target=quick.hidden?el('next-activity-heading'):quick;
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
}
function showPercent(done,total){
 if(!total||!done)return '0%';if(done===total)return '100%';
 return Math.min(99.9,Math.max(.1,Math.round(done*1000/total)/10)).toLocaleString()+'%';
}
function percentOf(list,done){return [list.filter(q=>done.has(q.id)).length,list.length]}
function storyRows(world){return catalog.filter(q=>q.world===world&&q.kind==='Main story')}
function showWorld(world,kind='',search=''){
 if(kind==='Main story')el('qshowstory').checked=true;
 if(kind==='Side quest'){el('qshowside').checked=true;el('qtracked').checked=false}
 el('qworld').value=world;
 guideFocusId=null;
 el('quest-catalog').hidden=false;
 const manual=!el('quest-catalog').hidden;
 el('qfind').value=manual?search:'';
 if(search&&!manual){
  const w=current(), done=new Set(w.questDone), title=fold(search);
  const chain=sideChains.find(c=>c.world===world&&fold(c.name)===title);
  const chosen=catalog.concat(w.customQuests).find(q=>q.world===world&&fold(q.name)===title&&!done.has(q.id));
  guideFocusId=chain?.ids.find(id=>!done.has(id))??chosen?.id??null;
 }
 drawQuestCatalog();
 if(manual)focusChecklist();else focusQuickGuide();
}
function storyProgressFor(rows,done){
 const story=rows.filter(q=>q.kind==='Main story');
 const baseSet=new Set(arcDefinitions[0].worlds);
 const worlds=worldDestinationList([...new Set(story.map(q=>q.world))]).filter(w=>w.kind==='story').map(w=>w.world);
 const next=worlds.flatMap(w=>story.filter(q=>q.world===w&&!done.has(q.id)).sort((a,b)=>(a.order||Infinity)-(b.order||Infinity)))[0];
 return {rows:[
  ['Main story',...percentOf(story,done)],
  ['Base story',...percentOf(story.filter(q=>baseSet.has(q.world)),done)],
  ['Expansions',...percentOf(story.filter(q=>!baseSet.has(q.world)),done)]
 ],next};
}
function openStoryProgress(){
 const w=current();
 const progress=storyProgressFor(catalog,new Set(w.questDone));
 el('story-wizard').textContent=w.name;
 el('story-breakdown').replaceChildren(...progress.rows.map(([label,count,total])=>{
  const row=make('div'), term=make('dt',label), detail=make('dd'), percent=make('strong',total?showPercent(count,total):'Not available');
  detail.append(percent);
  if(total)detail.append(make('small',count.toLocaleString()+' / '+total.toLocaleString()+' quests'));
  row.append(term,detail);
  return row;
 }));
 const next=el('story-next');
 next.hidden=!progress.next;
 next.replaceChildren();
 if(progress.next)next.append(make('strong','Next unmarked story quest'),make('span',progress.next.name+' · '+progress.next.world));
 el('story-progress').showModal();
}
el('open-story-progress').addEventListener('click',openStoryProgress);
function drawCharacterProgress(w,all,done){
 el('charname').textContent=w.name;
 el('charmeta').textContent=[w.school,w.level?'Level '+w.level:''].filter(Boolean).join(' · ')||'School and level not set.';
 const [count,total]=percentOf(all,done);
 const portion=total?count*100/total:0;
 el('overallpercent').textContent=showPercent(count,total);
 el('overallcounts').textContent=count.toLocaleString()+' / '+total.toLocaleString()+' listed';
 el('overallbar').setAttribute('aria-valuenow',portion.toFixed(2));el('overallbar').firstElementChild.style.width=portion+'%';
 const next=arcDefinitions.flatMap(a=>a.worlds).find(world=>storyRows(world).some(q=>!done.has(q.id)));
 drawNextActivities(w,all,done);
 drawWorldRail([...new Set(all.map(q=>q.world))],el('qworld').value,done);
}
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[’']/g,'').replace(/[\u0300-\u036f]/g,'');
function questWikiUrl(quest){
 const link=questLinks[quest.id];
 if(typeof link==='string'&&/^https:\/\/(?:www\.)?wizard404\.com\/quest\/\d+$/.test(link))return link;
 if(quest.id===smithsId)return 'https://www.wizard404.com/quest/4611686019512685043';
 const term='Wizard101 quest "'+quest.name+'" '+quest.world;
 return 'https://www.google.com/search?q='+encodeURIComponent(term+' wiki');
}
function drawQuestCatalog(){
 if(!qready)return;
 const w=current(), all=catalog.concat(w.customQuests), done=new Set(w.questDone);
 const select=el('qworld'), oldWorld=select.value, worlds=[...new Set([...all.map(q=>q.world),'Arcanum'])];
 select.replaceChildren(...worlds.map(x=>{let o=make('option',x);o.value=x;return o}));
 select.value=worlds.includes(oldWorld)?oldWorld:worlds[0]??'';
 if(selectedCharacterForCatalog!==w.id){
  selectedCharacterForCatalog=w.id;guideFocusId=null;
  const saved=worlds.find(x=>fold(x)===fold(w.world));
  select.value=saved??(worlds.includes('Wizard City')?'Wizard City':'');el('qfind').value='';
 }
 const tracked=new Set(w.sideTracked);
 el('quest-heading').textContent=select.value?select.value+' quests':'Quest checklist';
 const world=select.value, search=fold(el('qfind').value.trim());
 const showStory=el('qshowstory').checked, showSide=el('qshowside').checked;
 el('qtracked').disabled=!showSide;
 const onlyTracked=showSide&&el('qtracked').checked;
 const visibleKind=q=>q.kind==='Dungeon step'?false:q.kind==='Main story'?showStory:showSide&&(!onlyTracked||tracked.has(q.id));
 const manual=!el('quest-catalog').hidden;
 const guideWorld=world||worlds.find(x=>fold(x)===fold(w.world))||worlds[0];
 const orderFor=where=>orderGuidedWorld(all.filter(q=>q.world===where),sideChains,routeBranches);
 const ordered=world?orderFor(world):worlds.flatMap(orderFor);
 const route=(world?ordered:orderFor(guideWorld)).filter(q=>!manual||visibleKind(q));
 renderGuideControls(w,all,route,done,Boolean(route.length));drawCheckpointUndo(w);
 drawCharacterProgress(w,all,done);
 renderWorldExtras(w,world,done);
 if(activeJournalView==='badges'){el('badge-wizard').textContent=w.name;drawJournalBadges(w,world)}
 const audited=catalogAudit[world];
 const auditText=el('catalog-audit');
 if(audited){const ref=make('a','Audit source');ref.href=audited.source;auditText.replaceChildren(document.createTextNode(audited.scope+' · '+audited.date+' · '),ref)}
 else auditText.textContent='Other worlds: listed routes are available, but have not had this journal’s verification pass.';
 el('qatlas').href=catalogLinks[world]??'https://www.wizard404.com/quests/tree';
 el('qatlas').textContent=world&&catalogLinks[world]?'Wizard404: '+world:'Wizard404’s Quest Atlas';
 el('qguide').href=orderGuides[world]??'https://spiraltracker.com/';
 if(!manual)return;
 const filtered=ordered.filter(q=>(q.id!==smithsId||done.has(smithsId)||smithsReady(done))&&visibleKind(q)&&(!search||[q.name,q.zone,branchLabels.get(q.id),detourLabels[q.id],sideChainByQuest.get(q.id)?.name,sideChainByQuest.get(q.id)?.alias].some(s=>s&&fold(s).includes(search))));
 const hideDone=el('qhide').checked;
 const removeOnCheck=hideDone;
 const updateCount=()=>{
  const completed=filtered.filter(q=>done.has(q.id)).length;
  const shown=filtered.length-(hideDone?completed:0);
  el('qcount').textContent=shown.toLocaleString()+' shown · '+completed.toLocaleString()+' / '+filtered.length.toLocaleString()+' complete';
 };
 updateCount();
 const focusedBranch=routeBranches[world];
 const showFork=focusedBranch&&!search&&showStory;
 const zoneStops=showFork?guidedZoneStops(ordered,sideChains):null;
 const branchedIds=new Set(showFork?focusedBranch.lanes.flatMap(lane=>lane.ids):[]);
 const printable=filtered.filter(q=>!branchedIds.has(q.id)&&!(showFork&&laneAnchoredOptional(q,focusedBranch.lanes,sideChainByQuest,zoneStops)));
 const paths=showFork?visibleQuestLanes(focusedBranch,filtered,zoneStops,done,hideDone):[];
 if(paths.length){
  const forkAt=printable.findIndex(q=>q.id===focusedBranch.fork), joinAt=printable.findIndex(q=>q.id===focusedBranch.join);
  const remainingStory=printable.findIndex(q=>q.kind==='Main story'&&q.order>=((catalogById.get(focusedBranch.join)?.order)||0));
  printable.splice(forkAt>=0?forkAt+1:joinAt>=0?joinAt:remainingStory>=0?remainingStory:0,0,{inlineFork:true});
 }
 const list=el('qlist');list.classList.toggle('quest-flow',Boolean(world&&!search&&showStory));const keep=document.activeElement?.dataset?.qid, scroll=keep?list.scrollTop:0;
 const sections=makeQuestSections(printable,world,Boolean(world));
 const shownSections=hideDone?sections.filter(g=>g.inlineFork||hasUnfinished(g.rows,done)):sections;
 const savedSection=shownSections.find(g=>g.rows?.some(q=>(!hideDone||!done.has(q.id))&&(q.id===w.guideQuest||(q.name===w.quest&&q.world===w.world))));
 const autoSection=savedSection||shownSections.find(g=>g.rows&&hasUnfinished(g.rows,done))||shownSections.find(g=>g.rows?.length);
 const mount=q=>{
  let item=make('li'),label=make('label'), cb=make('input'), body=make('span'), title=make('a',q.name), meta=make('small',q.world+' · '+(branchLabels.get(q.id)||sideChainByQuest.get(q.id)?.name||detourLabels[q.id]||[q.zone,q.kind].filter(Boolean).join(' · '))), button=make('button','Set current');
  item.className='qlrow';item.classList.toggle('story-node',q.kind==='Main story'&&q.order>0);item.classList.toggle('optional-quest',isSide(q));item.classList.toggle('tracked-quest',q.id===w.guideQuest||(!w.guideQuest&&w.quest===q.name&&w.world===q.world));body.className='qlbody';cb.type='checkbox';cb.checked=done.has(q.id);cb.dataset.qid=q.id;
  cb.addEventListener('change',()=>holdQuestPosition(list,item,()=>{
   if(checkpointUndo?.owner===w){checkpointUndo=null;drawCheckpointUndo(w)}
   if(cb.checked)done.add(q.id);else done.delete(q.id);
   w.questDone=[...done];persist();
   if(removeOnCheck||q.id==='1d412lk'||q.id==='yct18h'){drawQuestCatalog();return}
   updateCount();renderGuideControls(w,all,route,done,Boolean(route.length));drawCharacterProgress(w,all,done);renderWorldExtras(w,world,done);
   refreshBranchProgress(focusedBranch,document.getElementById('quest-branch-fork'),done);refreshZones(list,sections,done);
  },{removing:removeOnCheck}));
  const actions=make('div');actions.className='quest-actions';
  button.type='button';button.setAttribute('aria-label','Set current quest to '+q.name);
  button.onclick=()=>holdQuestPosition(list,item,()=>previewQuestCheckpoint(w,q,all,route));
  actions.append(button);
  if(isSide(q)){
   const pin=make('button');pin.type='button';pin.className='track-side';
   const updateTrack=()=>{
    const pinned=tracked.has(q.id);
    pin.textContent=pinned?'★':'☆';
    pin.setAttribute('aria-label','Track side quest: '+q.name);
    pin.setAttribute('aria-pressed',String(pinned));pin.title=pinned?'Stop tracking':'Track side quest';
   };
   updateTrack();
   pin.onclick=()=>holdQuestPosition(list,item,()=>{
    if(tracked.has(q.id))tracked.delete(q.id);else tracked.add(q.id);
    w.sideTracked=[...tracked];persist();
    if(onlyTracked){drawQuestCatalog();return}
    updateTrack();updateCount();drawNextActivities(w,all,done);
   },{removing:onlyTracked});
   actions.append(pin);
  }
  title.href=questWikiUrl(q);title.target='_blank';title.rel='noopener noreferrer';title.className='quest-wiki';
  title.title='Look up '+q.name+' on the wiki';title.addEventListener('click',e=>e.stopPropagation());
  cb.setAttribute('aria-label','Complete '+q.name);
  body.append(title,meta);
  const dungeonSteps=q.world==='Krokotopia'&&({16:[17,18,19],49:[50],51:[52,53,54,55],61:[62,63]})[q.order];
  if(dungeonSteps&&q.kind==='Main story'){
   const inside=all.filter(x=>x.world===q.world&&x.kind==='Dungeon step'&&dungeonSteps.includes(x.order)).sort((a,b)=>a.order-b.order);
   body.append(make('small','Inside the dungeon: '+inside.map(x=>x.name).join(', ')));
  }
  if(isSide(q)&&sidePlacements[q.id]?.note){const tip=make('small',sidePlacements[q.id].note);tip.className='quest-placement';body.append(tip)}
  label.append(cb,body);item.append(label,actions);return item;
 };
 list.replaceChildren();
 const fragment=document.createDocumentFragment();
 for(const group of shownSections){
  const open=group===autoSection||Boolean(search)||Boolean(world&&group.optional&&!group.chain)||Boolean(onlyTracked&&group.rows?.some(isSide));
  fragment.append(group.inlineFork?viewBranchFork(focusedBranch,world,done,mount,hideDone,paths):viewQuestZone(group,[w.id,world,showStory,showSide,onlyTracked,search].join('|'),open,done,mount,hideDone));
 }
 list.append(fragment);
 if(!filtered.length){const row=make('li',!showStory&&!showSide?'Check Show story or Show side quests to see quests.':onlyTracked?'No matching tracked quests. Uncheck Tracked side quests only to see every listed side quest.':'No matching quests. Try a shorter search or another world.');row.className='muted';list.append(row)}
 if(filtered.length&&!shownSections.length){const row=make('li','All matching quests are complete. Turn off Hide completed to see them.');row.className='muted';list.append(row)}
 list.scrollTop=scroll;
 if(keep)Array.from(list.querySelectorAll('input')).find(x=>x.dataset.qid===keep)?.focus({preventScroll:true});
}
for(const id of ['qfind','qworld','qshowstory','qshowside','qhide','qtracked'])el(id).addEventListener(id==='qfind'?'input':'change',()=>{drawQuestCatalog()});
el('qadd').addEventListener('submit',e=>{
 e.preventDefault();
 const w=current(), name=str(el('qcustomname').value,140), world=str(el('qcustomworld').value,100), error=el('qadderror');
 error.textContent='';
 if(!name||!world){error.textContent='Enter a quest title and world.';return}
 if(w.customQuests.length>=500){error.textContent='This wizard’s custom quest list is full.';return}
 if(catalog.concat(w.customQuests).some(q=>fold(q.name)===fold(name)&&fold(q.world)===fold(world))){error.textContent='That quest is already listed for this world.';return}
 const canonicalWorld=catalog.concat(w.customQuests).find(q=>fold(q.world)===fold(world))?.world??world;
 w.customQuests.push({id:'custom-'+newId(),name,world:canonicalWorld,kind:'Custom'});
 if(!persist()){w.customQuests.pop();error.textContent='Could not save in this browser.';return}
 el('qcustomname').value='';el('qcustomworld').value='';
 el('settingsdialog').close();
 // Populate the world selector first so a new collection is selectable.
 drawQuestCatalog();showWorld(canonicalWorld,'Side quest',name);
 note('Quest added to '+w.name+'.');
});

(async()=>{
 try{
  const response=await fetch('quests.json?v=wizard-city-qa-1');if(!response.ok)throw Error('Catalog is unavailable');
  const data=await response.json();
  questLinks=data.questLinks??{};
  catalog=data.rows.map(([id,name,world,kind,order,zone])=>({id,name,world,kind,order,zone}));catalogLinks=data.sources;orderGuides=data.guides??{};
  catalogAudit=data.audit??{};routeBranches=data.branches??{};detourLabels=data.detours??{};catalogById=new Map(catalog.map(q=>[q.id,q]));
  sidePlacements=data.sidePlacements??{};
  sideChains=[...(data.sideChains??[])].sort(bySuggestedLevel);sideChainByQuest=new Map(sideChains.flatMap(chain=>chain.ids.map(id=>[id,chain])));
  branchLabels=new Map(Object.values(routeBranches).flatMap(b=>b.lanes.flatMap(l=>l.ids.map(id=>[id,l.name+' · Story path']))));
  const w=current();qready=true;drawQuestCatalog();
  if(w.world&&catalog.some(q=>fold(q.world)===fold(w.world))){el('qworld').value=catalog.find(q=>fold(q.world)===fold(w.world)).world;drawQuestCatalog()}
 }catch{qready=true;drawQuestCatalog();el('qcount').textContent='Catalog could not load. Custom quests still work.'}
})();