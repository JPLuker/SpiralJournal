const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('docs/app/app.js','utf8');
const colors=fs.readFileSync('docs/app/style.css','utf8');
let browserColor;
const document={documentElement:{dataset:{}},querySelector:()=>({setAttribute:(_,v)=>{browserColor=v}})};
const setup=src.slice(src.indexOf('const schoolChrome='),src.indexOf('function draw(){'));
const apply=vm.runInNewContext(setup+'\napplySchoolTheme', {document});
const lum=hex=>hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const n=[lum(a),lum(b)].sort((x,y)=>y-x);return (n[0]+.05)/(n[1]+.05)};
for(const school of ['Fire','Ice','Storm','Myth','Life','Death','Balance']){
 apply(school);assert.equal(document.documentElement.dataset.school,school.toLowerCase());
 const line=colors.split('\n').find(l=>l.startsWith(':root[data-school="'+school.toLowerCase()+'"]{'));
 const tokens=Object.fromEntries([...line.matchAll(/--school-(\w+):(#[\da-f]{6})/gi)].map(x=>[x[1],x[2]]));
 assert.equal(browserColor,tokens.base);
 assert.ok(ratio(tokens.accent,tokens.base)>=4.5,school);
 assert.ok(ratio(tokens.bright,'#1d1921')>=4.5,school);
}
apply('unsupported');assert.equal(document.documentElement.dataset.school,'');assert.equal(browserColor,'#201628');
assert.match(src,/const w=current\(\);applySchoolTheme\(w.school\)/);
console.log('Seven school palettes, contrast, active-wizard switching and default fallback passed.');
