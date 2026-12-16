const assert=require('node:assert/strict');
const d=require('../docs/app/quests.json');
const rows=new Map(d.rows.map(q=>[q[0],q]));
assert.equal(rows.size,d.rows.length);
for(const branch of Object.values(d.branches)){
 const keep=[branch.fork,branch.join,...branch.lanes.flatMap(x=>x.ids)];
 assert.equal(new Set(keep).size,keep.length);
 for(const id of keep)assert.ok(rows.has(id),id);
}
const city=d.branches['Wizard City'];
assert.deepEqual(city.lanes.map(l=>rows.get(l.ids.at(-1))[1]).sort(),["Akilles' Deal","Firecat's In The Bag","Triton Report"].sort());
assert.equal(rows.get('yct18h')[1],'A Brief History of the Spiral');
const kro=d.rows.filter(q=>q[2]==='Krokotopia');
assert.deepEqual(kro.filter(q=>q[3]==='Dungeon step').map(q=>q[4]).sort((a,b)=>a-b),[17,18,19,50,52,53,54,55,62,63]);
assert.equal(kro.filter(q=>q[3]==='Main story').sort((a,b)=>a[4]-b[4]).at(-1)[1],'Missing Souls');
assert.deepEqual(Object.keys(d.audit),['Wizard City','Krokotopia']);
console.log('Catalog and route audit checks passed.');
