const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const data=require('../docs/app/quests.json');
const all=data.rows.map(([id,name,world,kind,order,zone])=>({id,name,world,kind,order,zone}));
const world='Krokotopia', rows=all.filter(q=>q.world===world);
const chains=data.sideChains.filter(c=>c.world===world);
assert.equal(chains.length,4);
assert.equal(new Set(chains.flatMap(c=>c.ids)).size,14);
for(const c of chains){
 assert.ok(all.some(q=>q.id===c.after&&q.kind==='Main story'));
 assert.ok(rows.some(q=>q.id===c.displayAfter&&q.kind==='Main story'));
 for(const id of c.ids){
  assert.ok(rows.some(q=>q.id===id&&q.kind==='Side quest'),id);
  assert.match(data.questLinks[id],/^https:\/\/www\.wizard404\.com\/quest\/\d+$/);
 }
}
const context=vm.createContext({data,all,rows,world,chains,assert,Set,Map});
for(const file of ['guided-route','next-activities']) vm.runInContext(fs.readFileSync('docs/app/'+file+'.js','utf8'),context);
vm.runInContext(`
 sidePlacements=data.sidePlacements;
 const route=orderGuidedWorld(rows,chains,data.branches);
 assert.equal(route.length,rows.length);
 const get=id=>route.find(q=>q.id===id);
 for(const c of chains)assert.deepEqual(JSON.stringify(route.filter(q=>c.ids.includes(q.id)).map(q=>q.id)),JSON.stringify(c.ids));
 const equip=chains.find(c=>c.id==='krok-equipment');
 const [first,second,last]=equip.ids;
 const equipment=route.filter(q=>equip.ids.includes(q.id));
 const after=new Set(['i37xrj','14frhp6','1b8i6x6']);
 const find=(afterQuest,done,level,skips=[])=>nextOnGuide(equipment,afterQuest,done,data.branches,chains,level,new Set(skips));
 assert.equal(find(null,new Set(['14frhp6']),14),undefined);
 assert.equal(find(null,after,11),undefined);
 assert.equal(find(null,after,12)?.id,first);
 assert.equal(find(get(first),new Set([...after,first]),13),undefined);
 assert.equal(find(get(first),new Set([...after,first]),14)?.id,second);
 assert.equal(find(get(first),after,15,[first]),undefined);
 assert.equal(find(get(second),new Set([...after,first,second]),14),undefined);
 assert.equal(find(get(second),new Set([...after,first,second]),15)?.id,last);
 const done=new Set([...after,...chains.filter(c=>c!==equip).flatMap(c=>c.ids),first]);
 const suggest=(level,guideSkipped=[])=>recommendActivities({wizard:{world,quest:get('1chuwd2').name,level,guideSkipped},all,done,storyWorlds:[world],branches:data.branches,chains});
 assert.notEqual(suggest(13).side?.chain.id,equip.id);
 assert.equal(suggest(14).side?.remaining[0],second);
 assert.notEqual(suggest(14,[second]).side?.chain.id,equip.id);
 assert.equal(suggest(13).nextStory?.id,'1chuwd2');
 const skippedFlow=nextOnGuide(route,get(first),after,data.branches,chains,12,new Set([first]));
 assert.equal(skippedFlow?.id,'1chuwd2');
 assert.equal(after.has(first),false);
`,context);
console.log('Krokotopia chains preserve story progression, level gates, order and exact quest links.');
