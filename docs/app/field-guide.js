'use strict';

const fieldSmiths = [
 ['commons','Commons','Fairegrounds, behind a tent'],['unicorn','Unicorn Way','Near the Hedge Maze entrance'],
 ['ravenwood','Ravenwood','Between the Myth School and the chasm'],['shopping','Shopping District','Behind the Wand Shop'],
 ['golem','Golem Court','Behind the tower, near a tree'],['olde','Olde Town','Across from the Bazaar'],
 ['firecat','Firecat Alley','Outside the Fireglobe Theater, by a statue'],['cyclops','Cyclops Lane','By the Festival Park wall'],
 ['triton','Triton Avenue','Four Falls Mill, across the falls'],['colossus','Colossus Boulevard','Near Hildreth Perch, by a tree']
];
const fieldSmithSource='https://www.swordroll.com/2020/12/wizard-city-zeke-quest-guide-smiths-wizard101.html';
const fieldRecipe={Sapphire:2,'Black Coal':4,'Mist Wood':2,'Cat Tail':2};
const fieldBadges=[
 ['unicorn','Hero of Unicorn Way','Finish the Unicorn Way story through Grim Tales, plus Pesky Pirates and Saving Private O’Ryan.','https://www.wizard404.com/badge/1439636755'],
 ['three-streets','Three Streets Savior','Complete the eligible side quests on the Three Streets.','https://www.wizard404.com/badge/1602907356'],
 ['explorer','Wizard City Explorer','Turn in Find the Smiths to Prospector Zeke.','https://www.wizard404.com/badge/1307647251'],
 ['protector','Wizard City Protector','Defeat Lord Nightshade.','https://www.wizard404.com/badges'],
 ['sunken','Sunken City Survivor','Complete the Sunken City quests in Nightside.','https://www.wizard404.com/badge/1021546735','Dungeons & detours'],
 ['golem','Golem Tower Champion','Defeat the Iron Golem in Golem Tower.','https://www.wizard404.com/badge/1295477674','Dungeons & detours'],
 ['diplomat','Master Diplomat','Finish the Colossus Boulevard quest line.','https://www.wizard404.com/badge/1436146963','Dungeons & detours'],
 ['underwater','Triton Underwater Hero','Defeat King Amadeo in Crab Alley.','https://www.wizard404.com/badge/107553268','Dungeons & detours'],
 ['overachiever','Overachiever','Finish the Wizard City side quests.','https://www.wizard404.com/badge/211566334'],
 ['savior','Savior of Wizard City','Finish the Wizard City quests.','https://www.wizard404.com/badge/1427484691'],
 ['undead-50','Undead Stalker','Defeat 50 Undead.','https://www.wizard404.com/badge/1623459278','Combat milestones'],
 ['undead-100','Undead Hunter','Defeat 100 Undead.','https://www.wizard404.com/badge/1623721422','Combat milestones'],
 ['undead-500','Undead Conquerer','Defeat 500 Undead.','https://www.wizard404.com/badge/1623983566','Combat milestones'],
 ["gobbler-25","Gobbler Chaser","Defeat 25 Gobblers.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Gobbler%20Chaser","Combat milestones","Wizard City"],
 ["gobbler-50","Gobbler Catcher","Defeat 50 Gobblers.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Gobbler%20Catcher","Combat milestones","Wizard City"],
 ["gobbler-100","Gobbler Gobbler","Defeat 100 Gobblers.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Gobbler%20Gobbler","Combat milestones","Wizard City"],
 ["golem-50","Golem Breaker","Defeat 50 Golems.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Golem%20Breaker","Combat milestones","Wizard City"],
 ["golem-200","Golem Destroyer","Defeat 200 Golems.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Golem%20Destroyer","Combat milestones","Wizard City"],
 ["elemental-50","Elemental Dispeller","Defeat 50 Elementals.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Elemental%20Dispeller","Combat milestones","Wizard City"],
 ["elemental-250","Elemental Banisher","Defeat 250 Elementals.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Elemental%20Banisher","Combat milestones","Wizard City"],
 ["giant-50","Giant Hunter","Defeat 50 Giants.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Giant%20Hunter","Combat milestones","Wizard City"],
 ["giant-100","Giant Smasher","Defeat 100 Giants.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Giant%20Smasher","Combat milestones","Wizard City"],
 ["briskbreeze","Briskbreeze Champion","Clear Briskbreeze Tower.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Briskbreeze%20Champion","Dungeons & detours","Wizard City"],
 ["waterworks","Waterworks Warrior","Defeat Sylster Glowstorm in Waterworks.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Waterworks%20Warrior","Dungeons & detours","Wizard City"],
 ["undead-crusader","Undead Crusader","Defeat 1,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Crusader","Extra credit","Wizard City"],
 ["undead-slayer","Undead Slayer","Defeat 2,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Slayer","Extra credit","Wizard City"],
 ["undead-enforcer","Undead Enforcer","Defeat 4,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Enforcer","Extra credit","Wizard City"],
 ["undead-assassin","Undead Assassin","Defeat 8,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Assassin","Extra credit","Wizard City"],
 ["undead-cutthroat","Undead Cutthroat","Defeat 10,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Cutthroat","Extra credit","Wizard City"],
 ["undead-master","Undead Master","Defeat 15,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Master","Extra credit","Wizard City"],
 ["undead-executioner","Undead Executioner","Defeat 20,000 Undead.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Undead%20Executioner","Extra credit","Wizard City"],
 ["technomancer","Technomancer","Defeat 500 Golems.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Technomancer","Extra credit","Wizard City"],
 ["elementalist","Elementalist","Defeat 500 Elementals.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Elementalist","Extra credit","Wizard City"],
 ["giants-blood","Blood of the Giants","Defeat 350 Giants.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Blood%20of%20the%20Giants","Extra credit","Wizard City"],
 ["promotions","Promotions Associate","Awarded by the retired Marketing is Everything quest.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Promotions%20Associate","Retired","Wizard City"],
 ["delivery","Associate Delivery Person","Awarded by the retired Life Is Like… quest.","https://finalbastion.com/wizard101-guides/w101-badges/wizard-city-badges/#:~:text=Associate%20Delivery%20Person","Retired","Wizard City"],
 ["krok-fang","Order of the Fang","Finish the story through Back to Balance.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Order%20of%20the%20Fang","Story","Krokotopia"],
 ["krok-hero","Hero of Krokotopia","Defeat Krokopatra.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Hero%20of%20Krokotopia","Story","Krokotopia"],
 ["krok-explorer","Krokotopia Explorer","Turn in Find the Beetles to Prospector Zeke.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Krokotopia%20Explorer","Collectibles","Krokotopia"],
 ["krok-archaeologist","Junior Archeologist","Finish the Pyramid of the Sun story and side quests.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Junior%20Archeologist","World milestones","Krokotopia"],
 ["krok-delver","Krokosphinx Delver","Finish the Krokosphinx story and side quests.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Krokosphinx%20Delver","World milestones","Krokotopia"],
 ["krok-raider","Tomb Raider","Finish the Tomb of Storms quests, excluding Tomb of the Beguiler.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Tomb%20Raider","World milestones","Krokotopia"],
 ["krok-mander","Mander Savior","Clear Tomb of the Beguiler.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Mander%20Savior","Dungeons & detours","Krokotopia"],
 ["krok-clock","Kroked Around the Clock","Finish Krokotopia’s side quests.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Kroked%20Around%20the%20Clock","World milestones","Krokotopia"],
 ["krok-oasis","Master of the Oasis","Finish Krokotopia’s story and side quests.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Master%20of%20the%20Oasis","World milestones","Krokotopia"],
 ["krok-krok-0","Krok Thrasher","Defeat 50 Krokotopians.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Krok%20Thrasher","Combat milestones","Krokotopia"],
 ["krok-krok-1","Krok Hunter","Defeat 100 Krokotopians.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Krok%20Hunter","Combat milestones","Krokotopia"],
 ["krok-krok-2","Krok Slayer","Defeat 200 Krokotopians.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Krok%20Slayer","Combat milestones","Krokotopia"],
 ["krok-spider-0","Spider Squisher","Defeat 50 spiders.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Spider%20Squisher","Combat milestones","Krokotopia"],
 ["krok-spider-1","Web Cutter","Defeat 100 spiders.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Web%20Cutter","Combat milestones","Krokotopia"],
 ["krok-spider-2","Chitin Crusher","Defeat 250 spiders.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Chitin%20Crusher","Combat milestones","Krokotopia"],
 ["krok-spider-3","Spiderbane","Defeat 500 spiders.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Spiderbane","Combat milestones","Krokotopia"],
 ["krok-shopper","Secret Shopper","Enter Krokotopia’s Secret Shop five times.","https://finalbastion.com/wizard101-guides/w101-badges/krokotopia-badges-badge-busters/#:~:text=Secret%20Shopper","Extra credit","Krokotopia"]
];
if(typeof expandedWorldBadges!=='undefined')fieldBadges.push(...expandedWorldBadges);
const badgeIds=new Set(fieldBadges.map(row=>row[0]));
const fieldProfessions=[
 ['fishing','Fishing','At level 7, speak with Lucky Hookline in the Wizard City Commons.','https://www.wizard101.com/w101playersguide/fishing'],
 ['gardening','Gardening','At level 12, visit Moolinda Wu in Ravenwood.','https://www.wizard101.com/forum/housing-gardening/gardening-27725'],
 ['monstrology','Monstrology','At level 12, visit Monstrologist Burke in Ravenwood.','https://www.wizard101.com/home5/w101playersguide/page_8ad6a42a71941d3201719d97c6be2e87']
];
function fieldDate(x){
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return '';
 const n=new Date(x+'T00:00:00Z');
 return Number.isFinite(+n)&&n.toISOString().slice(0,10)===x?x:'';
}
function normalizeFieldGuide(saved){
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const list=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
 const flags=(v,ids)=>[...new Set(list(v,2000).filter(x=>ids.includes(x)))];
 const log=(v)=>list(v,60).map(x=>({date:fieldDate(x?.date),title:clean(x?.title,120),done:x?.done===true})).filter(x=>x.date&&x.title);
 const count=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 return {
  smiths:flags(saved?.smiths,fieldSmiths.map(x=>x[0])),badges:[...new Set(list(saved?.badges,10000).filter(id=>badgeIds.has(id)))],
  missing:saved?.missing===true,badgesMissing:saved?.badgesMissing===true,
  professions:Object.fromEntries(fieldProfessions.map(([id])=>[id,{rank:clean(saved?.professions?.[id]?.rank,40),goal:clean(saved?.professions?.[id]?.goal,120)}])),
  planning:saved?.planning===true,dailies:log(saved?.dailies),events:log(saved?.events),
  craftQuantity:saved?.craftQuantity==null?2:Math.max(1,count(saved.craftQuantity,99)),
  materials:Object.fromEntries(Object.keys(fieldRecipe).map(k=>[k,count(saved?.materials?.[k],99999)]))
 };
}
function fieldShopping(quantity,materials){
 return Object.entries(fieldRecipe).map(([name,perUnit])=>({name,required:perUnit*quantity,missing:Math.max(0,perUnit*quantity-(materials[name]||0))}));
}
function drawFieldGuide(w){
 const host=el('field-guide');
 if(!host||!w)return;
 const data=normalizeFieldGuide(w.fieldGuide),done=new Set(w.questDone);
 const smithTurnedIn=done.has('1het2al');
 const unlocked=smithTurnedIn||(typeof smithsReady==='function'&&smithsReady(done));
 const signature=JSON.stringify([w.id,data,smithTurnedIn,unlocked]);
 if(host.dataset.signature===signature)return;
 const opened=new Set([...host.querySelectorAll('details[open]')].map(n=>n.dataset.section));
 const focusKey=host.contains(document.activeElement)?document.activeElement.dataset.fgKey:null;
 host.dataset.signature=signature;
 function save(patch){
  const before=w.fieldGuide;
  w.fieldGuide=normalizeFieldGuide({...data,...patch});
  if(!persist())w.fieldGuide=before;
  delete host.dataset.signature;
  drawFieldGuide(w);
 }
 function details(key,title){const box=make('details'),head=make('summary',title);box.dataset.section=key;box.open=opened.has(key);box.append(head);return box}
 function link(text,url){const a=make('a',text);a.href=url;a.target='_blank';a.rel='noopener';return a}
 function check(key,title,checked,act){
  const label=make('label'),input=make('input');
  input.type='checkbox';input.checked=checked;input.dataset.fgKey=key;
  if(act)input.onchange=()=>act(input.checked);else input.disabled=true;
  label.className='field-check';label.append(input,make('span',title));return label;
 }
 const keep=(xs,id,on)=>on?[...xs,id]:xs.filter(x=>x!==id);
 const shell=details('main','Field guide');
 const completed=smithTurnedIn?fieldSmiths.length:data.smiths.length;
 const smith=details('smiths','Find the Smiths · '+completed+' / 10');
 smith.append(make('p',unlocked?'Find each Smith, then return to Prospector Zeke in the Commons.':'You can pick up the quest earlier. The Journal recommends finishing it once all required areas, including Colossus Boulevard, are unlocked.'));
 if(unlocked){
  smith.append(check('missing','Show missing only',data.missing,v=>save({missing:v})));
  const list=make('ul');
  for(const [id,zone,hint] of fieldSmiths){
   const found=smithTurnedIn||data.smiths.includes(id);
   if(data.missing&&found)continue;
   const item=make('li');item.append(check('smith-'+id,zone,found,smithTurnedIn?null:v=>save({smiths:keep(data.smiths,id,v)})), make('small',hint));list.append(item);
  }
  smith.append(list);
  if(completed===10)smith.append(make('p',smithTurnedIn?'Quest turned in.':'All Smiths found. Return to Zeke and mark the quest complete on the route.'));
 }
 smith.append(link('Smiths location guide',fieldSmithSource));
 shell.append(smith,check('planning','Show planning tools',data.planning,v=>save({planning:v})));
 if(data.planning){
  const plan=details('plan','Planning tools');
  function journal(key,title,help,url){
   const box=details(key,title);
   box.append(make('p',help),link('Official information',url));
   const form=make('form'),dt=make('input'),txt=make('input'),btn=make('button','Add');
   const dl=make('label','Date'),tl=make('label',key==='dailies'?'Assignment or location':'Event name');
   dt.type='date';dt.required=true;txt.required=true;txt.maxLength=120;
   dl.append(dt);tl.append(txt);form.append(dl,tl,btn);
   form.onsubmit=e=>{e.preventDefault();if(fieldDate(dt.value)&&txt.value.trim())save({[key]:[{date:dt.value,title:txt.value,done:false},...data[key]]})};
   box.append(form);
   data[key].forEach((entry,i)=>{
    const row=make('div'),del=make('button','Remove');row.className='field-log';
    del.type='button';del.setAttribute('aria-label','Remove '+entry.title);
    del.onclick=()=>save({[key]:data[key].filter((_,n)=>i!==n)});
    row.append(check(key+'-'+i,entry.date+' · '+entry.title,entry.done,v=>save({[key]:data[key].map((x,n)=>i===n?{...x,done:v}:x)})),del);box.append(row);
   });
   return box;
  }
  plan.append(journal('dailies','Daily assignment log','Unlocks at level 12 via Aegon Statz in Ravenwood. Enter the assignment you see in-game; the journal does not infer the daily reset.','https://www.wizard101.com/forum/ravenwood-commons/new-feature-daily-assignments-8ad6a414537e7c0c0153804aa93c231a'),
   journal('events','Event watchlist','Personal dates only. These entries do not report live status. Check platform, dates and region on the official news page. Mark an event once you’ve checked it.','https://www.play.wizard101.com/news'));
  shell.append(plan);
 }
 host.replaceChildren(shell);
 if(focusKey)[...host.querySelectorAll('[data-fg-key]')].find(n=>n.dataset.fgKey===focusKey)?.focus({preventScroll:true});
}

function journalFieldView(w, id, render, viewKey=''){
 const host=el(id);
 if(!host||!w)return;
 const data=normalizeFieldGuide(w.fieldGuide);
 const signature=JSON.stringify([w.id,data,viewKey,id==='journal-badges'&&w.questDone.includes('1het2al')]);
 if(host.dataset.signature===signature)return;
 const focus=host.contains(document.activeElement)?document.activeElement.dataset.fieldName:null;
 const wasOpen=Boolean(host.querySelector('.craft-materials[open]'));
 host.dataset.signature=signature;
 const save=patch=>{
  const before=w.fieldGuide;
  w.fieldGuide=normalizeFieldGuide({...data,...patch});
  if(!persist())w.fieldGuide=before;
  delete host.dataset.signature;
  journalFieldView(w,id,render,viewKey);
  if(id==='journal-badges'&&typeof drawQuestCatalog==='function')drawQuestCatalog();
 };
 host.replaceChildren(...render(data,save));
 const materials=host.querySelector('.craft-materials');if(materials&&wasOpen)materials.open=true;
 if(focus)[...host.querySelectorAll('[data-field-name]')].find(x=>x.dataset.fieldName===focus)?.focus({preventScroll:true});
}
function journalFieldLink(label,url){
 const a=make('a',label);
 a.href=url;a.target='_blank';a.rel='noopener';
 return a;
}
let badgeEarnedOnly=false, pickedProfession='crafting';
function redrawJournalView(w,id,draw){delete el(id).dataset.signature;draw(w)}
function badgeRowsFor(world){return fieldBadges.filter(row=>(row[5]??'Wizard City')===world)}
function badgeProgressFor(w,world){
 const owned=new Set(w.fieldGuide?.badges??[]);
 owned.delete('explorer');if(w.questDone.includes('1het2al'))owned.add('explorer');
 const rows=badgeRowsFor(world);
 const standard=rows.filter(row=>!['Extra credit','Retired','Unavailable'].includes(row[4]));
 return {rows,owned,earned:standard.filter(row=>owned.has(row[0])).length,total:standard.length};
}
function drawJournalBadges(w,world='Wizard City'){
 journalFieldView(w,'journal-badges',(data,save)=>{
  const {owned:earned,rows,total,earned:count}=badgeProgressFor(w,world);
  const status=make('div'),statusText=make('span',total?count+' / '+total+' standard badges':rows.length?'No standard badges listed':'Catalog pending'),progress=make('progress');
  status.className='badge-progress';progress.max=total||1;progress.value=count;progress.setAttribute('aria-label','Tracked badge progress');
  status.append(make('strong',world),statusText);
  if(!rows.length)return [status,make('p','No badges from this world have been verified in Spiral Journal yet.'),journalFieldLink('Browse the game badge index','https://www.wizard404.com/badges')];
  if(total)status.append(progress);
  const filters=make('div');filters.className='journal-switches';filters.setAttribute('role','group');filters.setAttribute('aria-label','Badge filter');
  const selected=badgeEarnedOnly?'earned':data.badgesMissing?'missing':'all';
  for(const [key,title] of [['all','All'],['missing','Missing'],['earned','Earned']]){
   const b=make('button',title);b.type='button';b.dataset.fieldName='filter-'+key;b.setAttribute('aria-pressed',String(key===selected));
   b.onclick=()=>{badgeEarnedOnly=key==='earned';save({badgesMissing:key==='missing'})};filters.append(b);
  }
  const groups=new Map();
  for(const [id,title,hint,url,area='World milestones'] of rows){
   const has=earned.has(id);if(selected==='missing'&&has||selected==='earned'&&!has)continue;
   if(!groups.has(area)){const group=make('section'),items=make('ul');group.className='badge-group';group.append(make('h2',area),items);groups.set(area,{group,items})}
   const row=make('li'),box=make('input'),text=make('div');
   row.className='badge-row';box.type='checkbox';box.checked=has;box.disabled=id==='explorer';box.dataset.fieldName='badge-'+id;
   box.setAttribute('aria-label','Earned: '+title);
   box.onchange=()=>save({badges:box.checked?[...data.badges,id]:data.badges.filter(b=>b!==id)});
   const link=journalFieldLink(title,url);
   if(id==='explorer')box.title='Checked automatically when you mark Find the Smiths complete';
   text.append(link);if(hint)text.append(make('small',hint));row.append(box,text);groups.get(area).items.append(row);
  }
  const extras=rows.length-total;
  const coverage=make('p',rows.length+' listed'+(extras?' · includes extra credit, retired or unavailable badges shown below':''));
  coverage.className='muted';
  return [status,coverage,filters,...(groups.size?[...groups.values()].map(x=>x.group):[make('p',selected==='earned'?'No badges marked earned yet.':'All tracked badges are earned.')]),journalFieldLink('Browse game badge index', 'https://www.wizard404.com/badges'),journalFieldLink('101Resources badge checklist and requirements','https://docs.google.com/spreadsheets/d/1esPOzDpjp9cichhwPuE1mQr-WjLF9jaUlPsX5f1p_dE/edit')];
 },world);
}
function drawJournalProfessions(w){
 journalFieldView(w,'journal-professions',(data,save)=>{
  function input(label,key,value,commit,number){
   const wrap=make('label',label),i=make('input');i.dataset.fieldName=key;
   if(number){i.type='number';i.min=number.min;i.max=number.max;i.inputMode='numeric'}else i.maxLength=key.endsWith('-rank')?40:120;
   i.value=value;i.onchange=()=>commit(i.value);wrap.append(i);return wrap;
  }
  const picker=make('div');picker.className='profession-picker';picker.setAttribute('role','group');picker.setAttribute('aria-label','Select a profession');
  const list=[['crafting','Crafting','Material planner'],...fieldProfessions.map(([id,name])=>[id,name,data.professions[id].rank||'Rank not set'])];
  for(const [id,title,hint] of list){
   const b=make('button');b.type='button';b.dataset.fieldName='profession-'+id;b.setAttribute('aria-pressed',String(pickedProfession===id));b.append(make('strong',title),make('small',hint));
   b.onclick=()=>{pickedProfession=id;redrawJournalView(w,'journal-professions',drawJournalProfessions)};
   picker.append(b);
  }
  const body=make('section');body.className='profession-detail';
  if(pickedProfession==='crafting'){
   const materials=make('details'),sum=make('summary','Dagger of Absolution materials');
   materials.className='craft-materials';
   const list=make('ul');
   for(const {name,required,missing} of fieldShopping(data.craftQuantity,data.materials)){
    const row=make('li');row.className='field-material';row.append(make('strong',name),make('small',missing+' of '+required+' still needed'),input('Owned','material-'+name,data.materials[name],x=>save({materials:{...data.materials,[name]:x}}),{min:0,max:99999}));list.append(row);
   }
   materials.append(sum,input('Daggers to make','yield',data.craftQuantity,x=>save({craftQuantity:x}),{min:1,max:99}),list,journalFieldLink('Recipe', 'https://www.wizard404.com/recipe/4611686019477259912'));
   body.append(make('h2','Crafting'),make('p','Start with Eudora Tangletree in Olde Town.'),materials,journalFieldLink('Crafting guide','https://www.wizard101.com/w101playersguide/crafting'));
  }else{
   const [id,title,hint,url]=fieldProfessions.find(([id])=>id===pickedProfession);
   const entry=data.professions[id],update=(key,value)=>save({professions:{...data.professions,[id]:{...entry,[key]:value}}});
   body.append(make('h2',title),make('p',hint),input('Current rank',id+'-rank',entry.rank,v=>update('rank',v)),input('Personal goal',id+'-goal',entry.goal,v=>update('goal',v)),journalFieldLink(title+' guide',url));
  }
  return [picker,body];
 });
}
