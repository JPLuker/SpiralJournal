'use strict';
const worldList={
 story:['Wizard City','Krokotopia','Marleybone','Mooshu','Dragonspyre','Celestia','Zafaria','Avalon','Azteca','Khrysalis','Polaris','Mirage','Empyrea','Karamelle','Lemuria','Novus','Wallaru','Selenopolis','Darkmoor','Ahmarra'],
 side:['Grizzleheim','Wintertusk','Wysteria','Aquila','Four Dungeons','Catacombs']};
const key='spiral-journal.v1', el=id=>document.getElementById(id);
const make=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
const newId=()=>crypto.randomUUID();
const blank=(name='My wizard')=>({id:newId(),name,school:'',level:'',world:'',quest:'',recommendZone:'',guideQuest:'',guideSkipped:[],notes:'',questDone:[],sideTracked:[],sideActivityDone:[],fieldGuide:normalizeFieldGuide(),customQuests:[],completed:[],extra:{story:[],side:[]},goals:[]});
const initial=()=>{const w=blank();return {version:1,active:w.id,wizards:[w]}};
const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const arr=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
const questKey=v=>v==='ina4vt-2'?'ina4vt':v;
function normalize(source){
 if(source?.version!==1||!Array.isArray(source.wizards)||!source.wizards.length)throw Error('Not a Spiral Journal backup.');
 const wizards=arr(source.wizards,40).map(x=>{
  if(!x||typeof x!=='object')throw Error('Invalid wizard profile.');
  const w=blank(str(x.name,50)||'My wizard');
  w.id=str(x.id,70)||w.id;w.school=str(x.school,12);
  const n=Number(x.level);w.level=Number.isInteger(n)&&n>=1&&n<=999?String(n):'';
  w.world=str(x.world,100);w.recommendZone=str(x.recommendZone,100);w.quest=str(x.quest,160);w.notes=str(x.notes,1500);w.guideQuest=questKey(str(x.guideQuest,70));w.guideSkipped=[...new Set(arr(x.guideSkipped,4000).map(v=>questKey(str(v,70))).filter(Boolean))];
  w.questDone=[...new Set(arr(x.questDone,10000).map(v=>questKey(str(v,70))).filter(Boolean))];
  w.sideTracked=[...new Set(arr(x.sideTracked,4000).map(v=>questKey(str(v,70))).filter(Boolean))];
  w.fieldGuide=normalizeFieldGuide(x.fieldGuide);
  w.sideActivityDone=[...new Set(arr(x.sideActivityDone,1000).map(v=>str(v,70)).filter(Boolean))];
  if(x.fieldGuide==null)w.fieldGuide=normalizeFieldGuide({...w.fieldGuide,badges:[
   ...(w.sideActivityDone.includes('wc-hero-unicorn')?['unicorn']:[]),
   ...(w.sideActivityDone.includes('wc-three-streets')?['three-streets']:[])
  ]});
  w.customQuests=arr(x.customQuests,500).filter(q=>q&&str(q.name,140)&&str(q.world,100)).map(q=>({id:str(q.id,70)||'custom-'+newId(),name:str(q.name,140),world:str(q.world,100),kind:'Custom'}));
  w.completed=[...new Set(arr(x.completed,220).map(v=>str(v,110)).filter(Boolean))];
  for(const g of ['story','side'])w.extra[g]=[...new Set(arr(x.extra?.[g],90).map(v=>str(v,100)).filter(Boolean))];
  w.goals=arr(x.goals,250).filter(g=>g&&str(g.text,140)).map(g=>({id:str(g.id,70)||newId(),text:str(g.text,140),category:str(g.category,24)||'Other',done:g.done===true}));
  return w;
 });
 if(new Set(wizards.map(w=>w.id)).size!==wizards.length)throw Error('This backup contains duplicate wizard IDs.');
 return {version:1,active:wizards.some(w=>w.id===source.active)?source.active:wizards[0].id,wizards};
}
const welcomeKey='spiral-journal.welcome.v1';
function needsJournalWelcome(saved,seen){return saved===null&&seen!=='seen'}
let state, pendingWizard, timer, startup='', firstRun=false, welcomeSetup=false, returnFromSetup=false, returnFromBackup=false;
try{const raw=localStorage.getItem(key);firstRun=needsJournalWelcome(raw,localStorage.getItem(welcomeKey));state=raw?normalize(JSON.parse(raw)):initial()}
catch{state=initial();startup='Saved progress could not be read. Try importing a backup.'}
function note(text){clearTimeout(timer);el('feedback').textContent=text;timer=setTimeout(()=>el('feedback').textContent='',4200)}
function persist(next=state){
 try{localStorage.setItem(key,JSON.stringify(next));return true}
 catch{note('Could not save in this browser. Export a backup before leaving.');return false}
}
const current=()=>state.wizards.find(x=>x.id===state.active);
const worlds=(w,g)=>[...new Set([...worldList[g],...w.extra[g]])];
const schoolChrome={Fire:'#321b1c',Ice:'#162a3a',Storm:'#2a1b42',Myth:'#242741',Life:'#152f25',Death:'#222431',Balance:'#36271e'};
function applySchoolTheme(school){
 const name=Object.hasOwn(schoolChrome,school)?school:'';
 document.documentElement.dataset.school=name.toLowerCase();
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',schoolChrome[name]??'#201628');
}
function draw(){
 const w=current();applySchoolTheme(w.school);el('profile').replaceChildren(...state.wizards.map(x=>{let n=make('option',x.name);n.value=x.id;return n}));el('profile').value=w.id;
 el('worlds').replaceChildren(...[...new Set([...worlds(w,'story'),...worlds(w,'side')])].map(s=>{let n=make('option');n.value=s;return n}));
 if(typeof drawQuestCatalog==="function")drawQuestCatalog();
}
el('profile').addEventListener('change',e=>{state.active=e.target.value;persist();draw()});
function openWizard(edit,setup=false){
 if(!edit&&state.wizards.length>=40){note('This journal already has 40 wizard profiles.');return}
 pendingWizard=edit?current():blank('');
 el('wizardtitle').textContent=setup?'Set up your wizard':edit?'Edit wizard':'Add wizard';
 el('first-wizard-help').hidden=!setup;
 el('save-wizard').textContent=setup?'Start tracking':'Save wizard';
 for(const p of ['name','school','level'])el(p).value=setup?(p==='level'?'1':''):pendingWizard[p];
 el('wizard').showModal();if(!setup)el('name').focus();
}
el('edit').onclick=()=>{el('settingsdialog').close();openWizard(true)};el('new').onclick=()=>{el('settingsdialog').close();openWizard(false)};
el('wizardform').addEventListener('submit',e=>{e.preventDefault();const name=str(el('name').value,50);if(!name){note('Enter a wizard name.');return}
 pendingWizard.name=name;pendingWizard.school=el('school').value;pendingWizard.level=el('level').value;
 if(!state.wizards.includes(pendingWizard))state.wizards.push(pendingWizard);state.active=pendingWizard.id;
 if(persist()&&returnFromSetup){returnFromSetup=false;markWelcomeSeen()}
 el('wizard').close();draw();
});
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>el(b.dataset.close).close();
function journalRouteFor(hash){
 return hash==='#badges'?'badges':hash==='#professions'?'professions':'quests';
}
let activeJournalView='';
function showJournalScreen({scrollTarget=null}={}){
 const view=journalRouteFor(location.hash), changed=view!==activeJournalView;
 activeJournalView=view;
 for(const key of ['quests','badges','professions']){
  el(key+'-screen').hidden=key!==view;
  if(key===view)el('open-'+key).setAttribute('aria-current','page');else el('open-'+key).removeAttribute('aria-current');
 }
 const wizard=current();
 if(view==='badges'){el('badge-wizard').textContent=wizard.name;drawJournalBadges(wizard,el('qworld').value||'Wizard City')}
 if(view==='professions'){el('profession-wizard').textContent=wizard.name;drawJournalProfessions(wizard)}
 if(changed&&typeof drawQuestCatalog==='function')drawQuestCatalog();
 if(changed&&scrollTarget!==null){
  window.scrollTo({top:scrollTarget,behavior:'instant'});
  if(view==='badges')el('badges-title').focus({preventScroll:true});
 }else if(changed&&view!=='quests'){
  window.scrollTo(0,0);
  el(view==='badges'?'badges-title':'professions-title').focus({preventScroll:true});
 }else if(changed&&location.hash==='#quests'){window.scrollTo(0,0)}
 else if(changed&&location.hash==='#quest-catalog')requestAnimationFrame(()=>el('quest-catalog').scrollIntoView());
}
for(const tab of ['quests','badges']){
 const a=el('open-'+tab);
 a.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(journalRouteFor(location.hash)===tab)return;
  const stickyStart=document.querySelector('.character-shell').getBoundingClientRect().bottom+scrollY;
  const scrollTarget=Math.min(scrollY,stickyStart);
  history.pushState(null,'',a.hash);
  showJournalScreen({scrollTarget});
 });
}
addEventListener('hashchange',showJournalScreen);
addEventListener('popstate',showJournalScreen);
el('open-professions').onclick=()=>el('settingsdialog').close();
el('settings').onclick=()=>{
 el('settings-advanced').open=false;
 const w=current();el('settings-active').textContent=[w.name,w.school,w.level?'Level '+w.level:''].filter(Boolean).join(' · ');el('recommend-zone').value=w.recommendZone;
 const zones=typeof catalog==='undefined'?[]:catalog.filter(q=>q.world===(w.world||el('qworld').value)&&q.zone).map(q=>q.zone);
 el('recommend-zones').replaceChildren(...[...new Set(zones)].sort().map(zone=>{const opt=make('option');opt.value=zone;return opt}));
 el('qadderror').textContent='';
 if(!el('qcustomworld').value)el('qcustomworld').value=el('qworld').value;
 el('settingsdialog').showModal();
};
el('recommend-zone').onchange=e=>{const w=current(),old=w.recommendZone;w.recommendZone=str(e.target.value,100);if(!persist())w.recommendZone=old;draw()};
function openBackup(){el('backuperror').textContent='';el('backupdialog').showModal()}
el('backup').onclick=()=>{el('settingsdialog').close();openBackup()};
function markWelcomeSeen(){
 firstRun=false;
 try{localStorage.setItem(welcomeKey,'seen')}catch{}
}
function showWelcome(setup){
 welcomeSetup=setup;
 el('welcome-start').hidden=!setup;
 el('welcome-done').hidden=setup;
 el('welcome').showModal();
}
el('show-tour').onclick=()=>{el('settingsdialog').close();showWelcome(false)};
el('welcome-create').onclick=()=>{
 returnFromSetup=true;el('welcome').close();openWizard(true,true);
};
el('welcome-restore').onclick=()=>{
 returnFromBackup=true;el('welcome').close();openBackup();
};
el('welcome-skip').onclick=()=>{markWelcomeSeen();el('welcome').close()};
el('welcome-done').onclick=()=>el('welcome').close();
el('welcome').addEventListener('cancel',()=>{if(welcomeSetup)markWelcomeSeen()});
el('wizard').addEventListener('close',()=>{if(returnFromSetup){returnFromSetup=false;showWelcome(true)}});
el('backupdialog').addEventListener('close',()=>{if(returnFromBackup){returnFromBackup=false;showWelcome(true)}});

el('export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));let a=make('a');a.href=u;a.download='spiral-journal-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)};
el('import').onclick=()=>el('importfile').click();
el('importfile').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{if(file.size>3000000)throw Error('This backup file is too large.');
 const next=normalize(JSON.parse(await file.text()));if(!confirm('Replace the progress in this browser with this backup?'))return;
 if(!persist(next))throw Error('Browser storage is unavailable. Nothing was replaced.');state=next;returnFromBackup=false;markWelcomeSeen();draw();el('backupdialog').close();note('Backup imported.');
 }catch(err){el('backuperror').textContent=err instanceof SyntaxError?'That file is not valid JSON.':err.message}
});
draw();showJournalScreen();if(startup)note(startup);else if(firstRun)showWelcome(true);