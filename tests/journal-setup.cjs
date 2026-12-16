const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('docs/app/index.html','utf8');
assert.equal((html.match(/id="profile"/g)||[]).length,1);
const cardStart=html.indexOf('id="character-card"'), cardEnd=html.indexOf('</section>',cardStart);
assert.ok(cardStart>=0&&cardEnd<html.indexOf('id="world-rail"'));
assert.ok(cardEnd<html.indexOf('id="quests-screen"'));
for(const id of ['profile','charname','charmeta','overallpercent','overallcounts','overallbar']){
 const i=html.indexOf('id="'+id+'"');
 assert.ok(i>cardStart&&i<cardEnd,id+' must be inside the shared card');
 assert.equal(html.split('id="'+id+'"').length,2,id+' must appear once');
}
assert.ok(html.indexOf('id="world-rail"')<html.indexOf('id="open-quests"'));
assert.ok(html.indexOf('id="settingsdialog"')<html.indexOf('id="edit"'));
assert.ok(html.indexOf('id="settings-advanced"')<html.indexOf('id="open-professions"'));
const source=(file,name)=>fs.readFileSync('docs/app/'+file,'utf8').match(new RegExp('function '+name+'\\([^]*?\\n\\}|function '+name+'\\([^\\n]+'))?.[0];
const app=fs.readFileSync('docs/app/app.js','utf8');
const onboarding=vm.runInNewContext(app.split('\n').find(l=>l.startsWith('function needsJournalWelcome'))+'\nneedsJournalWelcome');
assert.equal(onboarding(null,null),true);
assert.equal(onboarding(null,'seen'),false);
assert.equal(onboarding('existing progress',null),false);
const percent=vm.runInNewContext(source('catalog.js','worldProgressLabel')+'\nworldProgressLabel');
assert.equal(percent(32,38,'story'),'84% story');
assert.equal(percent(0,54,'story'),'0% story');
assert.equal(percent(249,250,'quests'),'99% quests');
assert.equal(percent(24,24,'badges'),'100% badges');
assert.equal(percent(0,0,'badges'),'No badges listed');
console.log('Character placement, settings, fresh/returning onboarding and world progress labels passed.');

const questControls=html.split('id="quest-catalog"')[1].split('id="qlist"')[0];
assert.ok(!questControls.includes('QUEST LOG')&&!questControls.includes('id="quest-help"'));
assert.match(questControls,/<label class="sr" for="qfind">Search quests<\/label>/);
for(const id of ['qshowstory','qshowside','qhide','qtracked'])assert.ok(questControls.includes('id="'+id+'"'));
assert.ok(html.includes('id="checkpoint-mark"'));
const footer=html.match(/<footer class="journal-footer">([^]*?)<\/footer>/)[1];
assert.match(footer,/<details><summary>Unofficial fan tracker · About &amp; credits<\/summary>/);
assert.match(footer,/Backup &amp; restore/);
assert.match(footer,/does not distribute game artwork/);
