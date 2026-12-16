'use strict';

const worldExtras={
 'Wizard City':[
  ['Optional dungeons',[
   {id:'wc-golem',title:'Golem Tower',hint:'Defeat the Iron Golem in Golem Court.',source:'https://www.wizard404.com/badge/1295477674'},
   {id:'wc-sunken',title:'Sunken City',hint:'Defeat Grubb in Nightside.',quest:'1yq73fu',source:'https://www.wizard101.com/forum/wizard-city/a-guide-to-sunken-city-1948?page=1'},
   {id:'wc-brisk',title:'Briskbreeze Tower',hint:'Level 50 · Colossus Boulevard',quest:'wvdg73',source:'https://www.wizard101.com/forum/wizard-city/mystery-quest-14837/83098'},
   {id:'wc-waterworks',title:'Waterworks',hint:'Level 60 · Crab Alley',quest:'wc-waterworks-moon-river',source:'https://www.wizard404.com/quest/4611686018687765479'}
  ]],

 ]
};
function renderWorldExtras(w,world,done){
 const card=el('world-extras'); let groups=worldExtras[world];
 card.hidden=!groups;
 if(!groups){card.open=false;return}
 groups=groups.filter(([category])=>category!=='Collectibles'||done.has(smithsId)||smithsReady(done));
 const checked=new Set(w.sideActivityDone);
 const isDone=a=>a.quest?done.has(a.quest):checked.has(a.id);
 const manual=groups.flatMap(([,entries])=>entries).filter(a=>a.id!=='wc-explorer');
 el('world-extras-count').textContent=manual.filter(isDone).length+' / '+manual.length+' tracked goals complete';
 const body=el('world-extras-body');
 body.replaceChildren(...groups.map(([category,entries])=>{
  const group=make('section'),heading=make('h3',category),list=make('ul');
  for(const a of entries){
   const row=make('li'),label=make('label'),input=make('input'), name=make('strong',a.title), hint=make('small',a.hint), text=make('span'), src=make('a','Guide');
   input.type='checkbox';input.checked=isDone(a);input.dataset.activityKey=a.id;
     if(a.id==='wc-explorer'){
    input.disabled=true;input.title='Updates from Find the Smiths';
   }else input.addEventListener('change',()=>{
    const desired=input.checked, ids=a.quest?new Set(w.questDone):new Set(w.sideActivityDone), key=a.quest??a.id;
    const field=a.quest?'questDone':'sideActivityDone',before=w[field];
    if(desired)ids.add(key);else ids.delete(key);
    w[field]=[...ids];
    if(!persist()){w[field]=before;input.checked=!desired;return}
    if(a.quest&&checkpointUndo?.owner===w)checkpointUndo=null;
    drawQuestCatalog();
    body.querySelector('[data-activity-key="'+a.id+'"]')?.focus({preventScroll:true});
   });
   src.href=a.source;src.setAttribute('aria-label','Guide: '+a.title);
   text.append(name,hint);label.append(input,text);row.append(label,src);list.append(row);
  }
  group.append(heading,list);return group;
 }));
}
