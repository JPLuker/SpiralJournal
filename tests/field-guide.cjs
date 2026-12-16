const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(require('node:path').resolve(__dirname,'../docs/app/field-guide.js'),'utf8')+`
 const t=normalizeFieldGuide({smiths:['commons','commons','bad'],badges:['protector'],planning:true,badgesMissing:true,professions:{fishing:{rank:' 4 ',goal:' Catch a Fire fish '},gardening:{goal:'Plant seeds'}},dailies:[{date:'2026-02-29',title:'Invalid'},{date:'2026-12-15',title:' Ravenwood ',done:true}],craftQuantity:2,materials:{Sapphire:25}});
 globalThis.data={t,practice:fieldShopping(t.craftQuantity,t.materials),smithCount:new Set(fieldSmiths.map(x=>x[0])).size};
`,context);
const {t,practice,smithCount}=JSON.parse(JSON.stringify(context.data));
assert.deepEqual(t.smiths,['commons']);
assert.deepEqual(t.badges,['protector']);
assert.equal(t.planning,true);
assert.equal(t.badgesMissing,true);
assert.deepEqual(t.professions,{fishing:{rank:'4',goal:'Catch a Fire fish'},gardening:{rank:'',goal:'Plant seeds'},monstrology:{rank:'',goal:''}});
assert.deepEqual(t.dailies,[{date:'2026-12-15',title:'Ravenwood',done:true}]);
assert.equal(smithCount,10);
assert.deepEqual(practice.map(x=>x.required),[4,8,4,4]);
assert.equal(practice[0].missing,0);
assert.equal(practice[1].missing,8);
console.log('Field guide catalog, backup normalization, valid dates, deduplication and materials passed.');
