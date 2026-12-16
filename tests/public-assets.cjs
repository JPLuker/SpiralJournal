const assert=require('node:assert/strict'),fs=require('node:fs');
assert.equal(fs.existsSync('dist/art'),false);
const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest'));
assert.equal(manifest.id,'/');
for(const {src,sizes} of manifest.icons){
 const data=fs.readFileSync('dist'+src), size=Number(sizes.split('x')[0]);
 assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);
}
for(const f of ['catalog.js','style.css','index.html','sw.js']){
 assert.doesNotMatch(fs.readFileSync('dist/'+f,'utf8'),/(?:\/art\/|url\(['"]?art\/)/);
}
console.log('Standalone PWA icons and artwork exclusions verified.');
