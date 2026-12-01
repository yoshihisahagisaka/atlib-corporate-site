const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {test}=require('node:test');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const dir='scripts/production-overlay/v382/';
const m=JSON.parse(read(dir+'manifest.json'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
test('v3.8.2 accepted public files and historical recipe hashes',()=>{
 assert.deepEqual(Object.keys(m.publicFiles).sort(),['public/css/service-guide-v38.css','public/guide/index.html','public/images/service-refresh/guide-hero-v382.webp'].sort());
 for(const [f,h] of Object.entries({...m.publicFiles,...m.recipeFiles}))assert.equal(sha(read(f)),h,f);
 const old=JSON.parse(read(dir+'manifest-v38.json'));
 assert.equal(sha(read(dir+'guide-v38.html')),old.files['public/guide/index.html']);
});
test('v3.8.2 retains 31 exact request rows and original JSON-LD',()=>{
 const old=require('node:child_process').execFileSync('git',['show',m.gitBase+':public/guide/index.html'],{cwd:root}).toString('utf8');
 const now=read('public/guide/index.html').toString('utf8');
 const rows=s=>[...s.matchAll(/<a href="([^"]+)"><span class="sg-task">([^<]+)<\/span><span class="sg-target">([^<]+)<\/span>/gu)].map(x=>x.slice(1));
 assert.equal(rows(now).length,31);assert.deepEqual(rows(now),rows(old));
 const graph=s=>s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1];
 assert.equal(graph(now),graph(old));
 assert.equal((now.match(/<h1\b/gu)||[]).length,1);
 assert.match(now,/guide-hero-v382\.webp/u);assert.doesNotMatch(now,/sg38-float-icons/u);
});
test('v3.8.1 pinned OS overlay is inherited by v3.8.2',()=>{
 assert.equal(Object.keys(m.packages).length,6);
 const d=read(dir+'v381.Dockerfile').toString('utf8');
 for(const [k,v] of Object.entries(m.packages))assert.ok(d.includes(k+'='+v),k);
 assert.ok(d.startsWith('FROM '+m.v38Image+'\n'));
 assert.ok(read(dir+'v382.Dockerfile').toString('utf8').startsWith('FROM '+m.v381Image+'\n'));
});
