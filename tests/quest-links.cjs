const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const d=require('../docs/app/quests.json'),source=fs.readFileSync('docs/app/catalog.js','utf8');
const lookup=source.slice(source.indexOf('function questWikiUrl'),source.indexOf('function drawQuestCatalog'));
const questWikiUrl=vm.runInNewContext(lookup+'\nquestWikiUrl',{questLinks:d.questLinks,smithsId:'1het2al'});
const rows=d.rows.map(([id,name,world])=>({id,name,world}));
const ak=rows.find(x=>x.name==="Akilles' Deal");
assert.equal(questWikiUrl(ak),'https://www.wizard404.com/quest/4611686018961803390');
for(const row of rows){
 const u=new URL(questWikiUrl(row));
 assert.equal(u.protocol,'https:');
 assert.ok(u.hostname==='www.wizard404.com'||u.searchParams.get('q').includes(row.name));
}
const html=fs.readFileSync('docs/app/index.html','utf8');
assert.match(html,/id="settings"[^>]*aria-label="Settings"[^>]*><svg/);
assert.doesNotMatch(source,/Search every world|label:'Search every world'/);
assert.doesNotMatch(html,/id="field-guide"/);
console.log('Direct quest links, exact-title fallbacks, and simplified navigation checks passed.');
