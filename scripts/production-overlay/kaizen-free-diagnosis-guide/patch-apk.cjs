'use strict';
// Scope: exact previously built Corporate KAIZEN guide candidate only.
// Request the same six upgrades; allow only the two additionally observed APK-tool upgrades.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');

const fixes = Object.freeze({
  busybox: { from: '1.37.0-r31', to: '1.37.0-r35' },
  openssl: { from: '3.5.9-r1', to: '3.5.10-r0' },
});
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function inventory(source) {
  assert.ok(!source.includes('\0'), 'STOP: unsupported installed APK database');
  const entries = new Map();
  for (const record of source.trim().split(/\r?\n\r?\n/)) {
    const fields = {};
    for (const line of record.split(/\r?\n/)) {
      if (/^[PVo]:/.test(line)) {
        const key = line[0];
        assert.equal(fields[key], undefined, 'STOP: duplicate APK identity field');
        fields[key] = line.slice(2);
      }
    }
    assert.match(fields.P || '', /^[A-Za-z0-9_.+\-]+$/, 'STOP: invalid APK name');
    assert.ok(fields.V && fields.o, 'STOP: incomplete APK identity ' + fields.P);
    assert.ok(!entries.has(fields.P), 'STOP: duplicate package ' + fields.P);
    entries.set(fields.P, {origin:fields.o,version:fields.V});
  }
  assert.ok(entries.size, 'STOP: empty APK inventory');
  return entries;
}
function plan(before) {
  const selected = new Map();
  for (const [name, item] of before) {
    if (!Object.hasOwn(fixes,item.origin)) continue;
    const fix = fixes[item.origin];
    assert.equal(item.version,fix.from,'STOP: unverified package version '+name);
    selected.set(name,{origin:item.origin,version:fix.to});
  }
  assert.ok(selected.has('busybox'),'STOP: BusyBox missing');
  assert.ok(selected.has('libssl3') && selected.has('libcrypto3'),'STOP: OpenSSL runtime libraries missing');
  return selected;
}
function includeObservedApkTools(before, selected) {
  // The previous exact simulation emitted these two additional actions.
  // Keep the original six packages as the actual apk command arguments.
  const expected=new Map(selected);
  for(const name of ['libapk','apk-tools']) {
    assert.ok(!expected.has(name),'STOP: duplicate observed APK tool '+name);
    assert.deepEqual(before.get(name),{origin:'apk-tools',version:'3.0.9-r0'},'STOP: unexpected APK tool preimage '+name);
    expected.set(name,{origin:'apk-tools',version:'3.0.14-r0'});
  }
  return expected;
}
function verify(before, after, selected) {
  assert.equal(after.size,before.size,'STOP: APK added or removed');
  for (const [name,item] of before) {
    assert.deepEqual(after.get(name),selected.get(name)||item,'STOP: unexpected APK delta '+name);
  }
}
// Preserve every byte except the three observed exact OpenSSL world pins.
function repinWorld(raw) {
  const text=raw.toString('utf8');
  assert.ok(Buffer.from(text,'utf8').equals(raw) && !text.includes('\0'),'STOP: unsupported APK world encoding');
  const tokens=text.split(/(\s+)/);
  for(const name of ['libcrypto3','libssl3','openssl']) {
    const matches=tokens.map((token,i)=>({token,i})).filter(({token})=>token===name || /^[<>=~@]/.test(token.slice(name.length)) && token.startsWith(name));
    assert.equal(matches.length,1,'STOP: expected one world constraint '+name);
    assert.equal(matches[0].token,name+'='+fixes.openssl.from,'STOP: unexpected world pin '+name);
    tokens[matches[0].i]=name+'='+fixes.openssl.to;
  }
  return Buffer.from(tokens.join(''),'utf8');
}
function verifySimulation(output,before,selected) {
  // apk's numbered package actions must be precisely the expected upgrades.
  const rows=output.split(/\r?\n/).filter(line=>/^\s*\(\d+\/\d+\)/.test(line));
  assert.equal(rows.length,selected.size,'STOP: unexpected APK simulation action count');
  const seen=new Set(), ordinals=new Set();
  for(const row of rows) {
    const m=/^\s*\((\d+)\/(\d+)\)\s+Upgrading\s+(\S+)\s+\((\S+)\s+->\s+(\S+)\)\s*$/.exec(row);
    assert.ok(m,'STOP: unexpected APK simulation action '+row);
    const [,ordinal,total,name,from,to]=m;
    assert.ok(Number(total)===selected.size && Number(ordinal)>=1 && Number(ordinal)<=selected.size && !ordinals.has(ordinal),'STOP: unexpected APK simulation numbering');
    assert.ok(selected.has(name) && !seen.has(name),'STOP: unexpected APK simulation package '+name);
    assert.equal(from,before.get(name).version,'STOP: unexpected APK simulation preimage '+name);
    assert.equal(to,selected.get(name).version,'STOP: unexpected APK simulation target '+name);
    ordinals.add(ordinal); seen.add(name);
  }
}
function selfTest() {
  const before=inventory('P:busybox\nV:1.37.0-r31\no:busybox\n\nP:busybox-binsh\nV:1.37.0-r31\no:busybox\n\nP:libcrypto3\nV:3.5.9-r1\no:openssl\n\nP:libssl3\nV:3.5.9-r1\no:openssl\n\nP:zlib\nV:1.4-r0\no:zlib\n');
  const selected=plan(before);
  assert.equal(selected.size,4);
  const after=new Map(before);
  for(const [name,item] of selected) after.set(name,item);
  verify(before,after,selected);
  const bad=new Map(after); bad.set('zlib',{origin:'zlib',version:'1.4-r1'});
  assert.throws(()=>verify(before,bad,selected));
  const added=new Map(after); added.set('openssl',{origin:'openssl',version:'3.5.10-r0'});
  assert.throws(()=>verify(before,added,selected));
  const removed=new Map(after); removed.delete('zlib');
  assert.throws(()=>verify(before,removed,selected));
  assert.throws(()=>verify(before,before,selected));
  const wrong=new Map(before); wrong.set('libssl3',{origin:'openssl',version:'3.5.8-r0'});
  assert.throws(()=>plan(wrong));
  assert.throws(()=>inventory('P:busybox\nV:1.37.0-r31\n'));
  console.log('CORPORATE_APK_SCOPE_FIXTURE=PASS (positive + 6 negative)');
  const w=Buffer.from('busybox\nlibcrypto3=3.5.9-r1\nlibssl3=3.5.9-r1\nopenssl=3.5.9-r1\nzlib\n');
  assert.deepEqual(repinWorld(w),Buffer.from('busybox\nlibcrypto3=3.5.10-r0\nlibssl3=3.5.10-r0\nopenssl=3.5.10-r0\nzlib\n'));
  for (const badWorld of [
    w.toString().replace('openssl=3.5.9-r1','openssl'),
    w.toString().replace('openssl=3.5.9-r1','openssl=3.5.8-r0'),
    w.toString()+'openssl=3.5.9-r1\n',
    w.toString().replace('libssl3=3.5.9-r1\n','')
  ]) assert.throws(()=>repinWorld(Buffer.from(badWorld)));
  const sim=[...selected].map(([name,item],i)=>'('+(i+1)+'/'+selected.size+') Upgrading '+name+' ('+before.get(name).version+' -> '+item.version+')').join('\n');
  verifySimulation(sim,before,selected);
  assert.throws(()=>verifySimulation(sim.replace('Upgrading','Installing'),before,selected));
  assert.throws(()=>verifySimulation(sim.replace('1.37.0-r35','1.37.0-r36'),before,selected));
  assert.throws(()=>verifySimulation(sim+'\n(5/5) Installing other (1.0-r0)',before,selected));
  console.log('CORPORATE_APK_WORLD_AND_PLAN_FIXTURE=PASS');
  const base8=new Map(before);
  base8.set('ssl_client',{origin:'busybox',version:fixes.busybox.from});
  base8.set('openssl',{origin:'openssl',version:fixes.openssl.from});
  for(const name of ['libapk','apk-tools']) base8.set(name,{origin:'apk-tools',version:'3.0.9-r0'});
  const primary=plan(base8);
  assert.equal(primary.size,6);
  const expected8=includeObservedApkTools(base8,primary);
  assert.equal(primary.size,6);
  assert.equal(expected8.size,8);
  const sim8=[...expected8].map(([name,item],i)=>'('+(i+1)+'/8) Upgrading '+name+' ('+base8.get(name).version+' -> '+item.version+')').join('\n');
  verifySimulation(sim8,base8,expected8);
  const after8=new Map(base8);
  for(const [name,item] of expected8) after8.set(name,item);
  verify(base8,after8,expected8);
  assert.throws(()=>verifySimulation(sim8.replace('3.0.14-r0','3.0.15-r0'),base8,expected8));
  assert.throws(()=>verifySimulation(sim8.replace('Upgrading libapk','Upgrading zlib'),base8,expected8));
  assert.throws(()=>verifySimulation(sim8+'\n(9/9) Upgrading zlib (1.4-r0 -> 1.4-r1)',base8,expected8));
  assert.throws(()=>verifySimulation(sim8.split('\n').slice(0,6).join('\n'),base8,expected8));
  const missingTool=new Map(base8); missingTool.delete('libapk');
  assert.throws(()=>includeObservedApkTools(missingTool,primary));
  const wrongTool=new Map(base8); wrongTool.set('apk-tools',{origin:'apk-tools',version:'3.0.8-r0'});
  assert.throws(()=>includeObservedApkTools(wrongTool,primary));
  const wrongOrigin=new Map(base8); wrongOrigin.set('libapk',{origin:'other',version:'3.0.9-r0'});
  assert.throws(()=>includeObservedApkTools(wrongOrigin,primary));
  const otherDelta=new Map(after8); otherDelta.set('zlib',{origin:'zlib',version:'1.4-r1'});
  assert.throws(()=>verify(base8,otherDelta,expected8));
  console.log('CORPORATE_APK_EXACT_EIGHT_FIXTURE=PASS');
}
selfTest();
if(process.argv[2]==='--self-test') process.exit(0);
assert.equal(process.argv.length,2,'STOP: invalid arguments');
assert.equal(process.getuid(),0,'STOP: candidate runtime user is not root; do not change USER');
assert.match(fs.readFileSync('/etc/alpine-release','utf8').trim(),/^3\.24(?:\.|$)/,'STOP: different Alpine branch');
assert.equal(process.arch,'x64','STOP: different architecture');
const db='/lib/apk/db/installed';
const before=inventory(fs.readFileSync(db,'utf8'));
const selected=plan(before);
const world='/etc/apk/world';
const worldBefore=fs.readFileSync(world);
const worldExpected=repinWorld(worldBefore);
const preserved=['/etc/apk/repositories','/usr/local/bin/node'];
const beforeHashes=new Map(preserved.map(p=>[p,sha(fs.readFileSync(p))]));
const names=[...selected.keys()].sort();
assert.deepEqual(names,['busybox','busybox-binsh','libcrypto3','libssl3','openssl','ssl_client'],'STOP: different APK package scope');
const expected=includeObservedApkTools(before,selected);
const expectedNames=[...expected.keys()].sort();
assert.deepEqual(expectedNames,['apk-tools','busybox','busybox-binsh','libapk','libcrypto3','libssl3','openssl','ssl_client'],'STOP: different exact APK action scope');
console.log('CORPORATE_APK_PLAN',JSON.stringify(expectedNames.map(name=>({name,before:before.get(name),after:expected.get(name)}))));
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'kaizen-apk-'));
try {
  // Use the approved distribution branch and Alpine signatures. No edge/mixed branches or untrusted keys.
  const repositories=path.join(temporary,'repositories');
  fs.writeFileSync(repositories,'https://dl-cdn.alpinelinux.org/alpine/v3.24/main\n',{mode:0o600});
  // Only the three approved exact pins change, inside this disposable build stage.
  fs.writeFileSync(world,worldExpected);
  assert.deepEqual(fs.readFileSync(world),worldExpected,'STOP: unexpected world write');
  const args=['--no-cache','--repositories-file',repositories,'upgrade','--preupgrade=no','--latest'];
  const sim=spawnSync('apk',[...args,'--simulate',...names],{encoding:'utf8',env:{...process.env,LC_ALL:'C'}});
  process.stdout.write(sim.stdout||'');
  process.stderr.write(sim.stderr||'');
  assert.ifError(sim.error);
  assert.equal(sim.status,0,'STOP: APK simulation failed');
  verifySimulation((sim.stdout||'')+'\n'+(sim.stderr||''),before,expected);
  assert.deepEqual(fs.readFileSync(world),worldExpected,'STOP: world changed during simulation');
  assert.deepEqual(inventory(fs.readFileSync(db,'utf8')),before,'STOP: installed APK database changed during simulation');
  // This is inside a disposable build stage; any extra/incorrect APK delta aborts the build.
  execFileSync('apk',[...args,...names],{stdio:'inherit'});
  const after=inventory(fs.readFileSync(db,'utf8'));
  verify(before,after,expected);
  execFileSync('apk',['--version'],{stdio:'inherit'});
  assert.deepEqual(fs.readFileSync(world),worldExpected,'STOP: unexpected world delta');
  console.log('CORPORATE_APK_WORLD_SCOPE=PASS',JSON.stringify({before:sha(worldBefore),after:sha(worldExpected)}));
  for(const [p,hash] of beforeHashes) assert.equal(sha(fs.readFileSync(p)),hash,'STOP: unexpected world/repos/node delta '+p);
  console.log('CORPORATE_APK_SCOPE=PASS',JSON.stringify(expectedNames.map(name=>({name,...after.get(name)}))));
} finally {
  fs.rmSync(temporary,{recursive:true,force:true});
}
