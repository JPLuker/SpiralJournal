const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const field=fs.readFileSync('docs/app/field-guide.js','utf8');
const app=fs.readFileSync('docs/app/app.js','utf8');
const elements=new Map();
function el(id){
 if(!elements.has(id))elements.set(id,{value:'',textContent:'',handlers:{},
  addEventListener(k,f){this.handlers[k]=f},showModal(){this.open=true},close(){this.open=false}});
 return elements.get(id);
}
let stateText,fail=false,answer=true,asked=0,blob,feedback,drawings=0;
const localStorage={getItem:k=>k==='spiral-journal.v1'?stateText??null:null,
 setItem:(k,v)=>{if(fail)throw Error('storage denied');if(k==='spiral-journal.v1')stateText=v}};
const sandbox=vm.createContext({el,Blob,crypto,localStorage,
 document:{getElementById:el,body:{append(){}},createElement:()=>({click(){},remove(){}})},
 URL:{createObjectURL:b=>(blob=b,'blob:test'),revokeObjectURL(){}},
 confirm:()=>{asked++;return answer},setTimeout(){},clearTimeout(){},
 draw:()=>{drawings++},note:m=>{feedback=m},markWelcomeSeen(){},returnFromBackup:false});
vm.runInContext(field.slice(0,field.indexOf('function drawFieldGuide')),sandbox);
const definitions=app.slice(0,app.indexOf('const welcomeKey'));
const storage=app.slice(app.indexOf('function persist('),app.indexOf('const current='));
const io=app.slice(app.indexOf("el('export').onclick"),app.lastIndexOf('draw();showJournalScreen()'));
vm.runInContext(definitions+'\nlet state=initial();\n'+storage+'\n'+io,sandbox);
const getState=()=>JSON.parse(vm.runInContext('JSON.stringify(state)',sandbox));
const start=getState();
const wizard=(id,school,questDone,guideQuest)=>({id,name:'Test '+id,school,level:'12',world:'Wizard City',
 notes:'test only',questDone,guideQuest,guideSkipped:['1t8aihf'],customQuests:[{id:'local-'+id,name:'Local quest',world:'Wizard City'}],
 fieldGuide:{smiths:['commons'],badges:['unicorn']},goals:[{id:'goal-'+id,text:'Find a badge',done:true}]});
const fixture={version:1,active:'b',wizards:[wizard('a','Life',['11sh0sm'],'19mfp35'),wizard('b','Death',['yct18h','ina4vt-2'],'1d412lk')]};
async function importText(s){await el('importfile').handlers.change({target:{files:[{size:s.length,text:async()=>s}]}});}
(async()=>{
 await importText('not-json');assert.equal(asked,0);assert.deepEqual(getState(),start);
 await importText(JSON.stringify({...fixture,wizards:[fixture.wizards[0],fixture.wizards[0]]}));
 assert.equal(asked,0);assert.deepEqual(getState(),start);
 answer=false;await importText(JSON.stringify(fixture));assert.deepEqual(getState(),start);
 answer=true;fail=true;await importText(JSON.stringify(fixture));assert.deepEqual(getState(),start);assert.match(el('backuperror').textContent,/Nothing was replaced/);
 fail=false;await importText(JSON.stringify(fixture));assert.equal(drawings,1);assert.equal(feedback,'Backup imported.');
 const restored=getState();
 assert.equal(restored.active,'b');
 assert.deepEqual(restored.wizards.map(w=>w.questDone),[['11sh0sm'],['yct18h','ina4vt']]);
 assert.deepEqual(restored.wizards.map(w=>w.guideQuest),['19mfp35','1d412lk']);
 assert.deepEqual(restored.wizards.map(w=>w.fieldGuide.badges),[['unicorn'],['unicorn']]);
 assert.deepEqual(restored.wizards.map(w=>w.customQuests[0].id),['local-a','local-b']);
 assert.deepEqual(JSON.parse(stateText),restored);
 el('export').onclick();const download=await blob.text();assert.deepEqual(JSON.parse(download),restored);
 vm.runInContext('state=initial()',sandbox);await importText(download);
 assert.deepEqual(getState(),restored);
 console.log('Backup export → replacement → restore kept both wizards, active profile, quest marks, guide, badges, and custom data.');
})().catch(e=>{console.error(e);process.exitCode=1});
