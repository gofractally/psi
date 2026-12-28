// Maintainer cross-check only. Nothing here attaches to a running network.
// Use psitest-rs only for trusted test modules. This host exposes WASI and
// the native tester ABI and is not a sandbox for arbitrary guest code.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {buildPsiPackage, installServices, verifyRelease} from '../package.mjs';

const stageOnly = process.argv[2] === '--stage-only';
const argv = process.argv.slice(stageOnly ? 3 : 2);
if (argv.length !== 7) throw Error('node native-psi-test.mjs KIT PSITEST-RS PACKAGES TOKENS-RELEASE PSI-RELEASE TEST-MODULES NEW-WORK-DIRECTORY');
const [kit,host,base,tokensDir,psiDir,modules,work] = argv.map(path => resolve(path));
const sdk = name => pathToFileURL(join(kit,'ide',name));
const {createFilesVerifier} = await import(sdk('files-handle.mjs'));
const files = createFilesVerifier(await readFile(sdk('files-handle.wasm')));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const text = data => JSON.stringify(data);
const json = async file => JSON.parse(await readFile(file,'utf8'));
const metadata = new Map();
const index = await json(join(base,'index.json'));
const out = join(work,'data','packages');
const report = {sourceIndex:sha(await readFile(join(base,'index.json'))), host:sha(await readFile(host)), services:{}, packages:{}, tests:{}};
await mkdir(work,{mode:0o700});
const tokens = await verifyRelease(join(kit,'ide'), tokensDir, 'tokens');
const psi = await verifyRelease(join(kit,'ide'), psiDir, 'psi');
report.releases = {};
for (const {services,report:verified} of [tokens,psi]) {
  report.releases[verified.account] = {bundle:verified.bundle, sdk:verified.sdk};
  for (const {name,wasm,wrapper} of services) {
    report.services[name] = {wasm:sha(wasm),schema:sha(text(wrapper.schema))};
  }
}
const compiled = await json(join(modules,'tests.json'));
assert.equal(compiled.sdk,psi.report.sdk,'Test and release SDKs differ');
for (const path of ['profile.json','appstore/listing.md']) {
  assert.equal(compiled.sources[path],sha(psi.get(path)),path+' changed since compiling the tests');
}
await mkdir(out,{recursive:true});
for (const name of ['home','tmp']) await mkdir(join(work,name), {mode:0o700});
const env = {HOME:join(work,'home'), TMPDIR:join(work,'tmp')+'/', PATH:'/nonexistent', PSIBASE_DATADIR:join(work,'data'), RUST_TEST_THREADS:'1'};
for (const row of index) {
  assert.match(row.file, /^[a-zA-Z0-9_+.-]+\.psi$/);
  assert(!metadata.has(row.name));
  const bytes = await readFile(join(base,row.file));
  assert.equal(sha(bytes),row.sha256,row.file);
  metadata.set(row.name,row);
  if (!['Tokens','VirtualServer','Psi'].includes(row.name)) await writeFile(join(out,row.file),bytes);
}
const date = new Date('1980-01-01T00:00:00Z');
const put = (zip,name,data) => zip.file(name,data,{date,createFolders:false});
async function load(name) {
  const row = metadata.get(name);
  const zip = await JSZip.loadAsync(await readFile(join(base,row.file)),{checkCRC32:true});
  const meta = JSON.parse(await zip.file('meta.json').async('string'));
  assert.equal(meta.name, name);
  assert.deepEqual(meta.depends, row.depends);
  return [zip,meta];
}
async function repack(zip,meta) {
  put(zip,'meta.json',text(meta));
  const bytes = await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:6}});
  await register(meta,bytes);
}
async function register(meta,bytes) {
  // Read back the exact archive an operator would install.
  const packed = await JSZip.loadAsync(bytes,{checkCRC32:true});
  const field = async key => JSON.parse(await packed.file(key).async('string'));
  assert.deepEqual(await field('meta.json'),meta);
  for (const account of meta.services) {
    if (!report.services[account]) continue;
    const key = 'service/'+account.replace('+','/');
    assert.equal(sha(await packed.file(key+'.wasm').async('nodebuffer')),report.services[account].wasm);
    assert.equal(sha(text((await field(key+'.json')).schema)),report.services[account].schema);
  }
  if (meta.name === 'Psi') {
    const profile = await field('site/psi/profile.json');
    assert.deepEqual(profile, psi.json('profile.json'));
    assert(profile.name === 'psi' && typeof profile.summary === 'string' &&
      profile.summary.length > 0 && Buffer.byteLength(profile.summary) <= 100 && profile.category === 'money');
    assert.equal(sha(await packed.file('site/psi/appstore/listing.md').async('nodebuffer')),
      sha(psi.get('appstore/listing.md')));
    report.issuerScripts = {};
    for (const step of ['postinstall','postboot']) {
      const actions = await field('script/'+step+'.json');
      assert.deepEqual(actions,[{sender:'psi',service:'appstore',method:'listIfReady',rawData:null,
        data:{folder:'/site',name:profile.name,line:profile.summary,category:profile.category}}]);
      report.issuerScripts[step]=actions;
    }
  }
  const record = {...meta,file:meta.name+'.psi',sha256:sha(bytes),ipfs:files.handle(bytes)};
  metadata.set(meta.name,record);
  await writeFile(join(out,record.file),bytes);
  report.packages[meta.name]={sha256:record.sha256,ipfs:record.ipfs};
}
// The pinned VirtualServer script calls transact.setbillingservice. Its
// package names the Transact app but misses its already-transitive service.
// Correct the direct metadata dependency only in this disposable registry.
{
  const [zip,meta] = await load('VirtualServer');
  const dep = metadata.get('TransactService');
  if (!meta.depends.some(row=>row.name===dep.name)) {
    assert(meta.depends.some(row=>row.name==='Transact'));
    assert(metadata.get('Transact').depends.some(row=>row.name===dep.name));
    meta.depends.push({name:dep.name,version:dep.version});
    report.addedDependency='VirtualServer -> TransactService';
  }
  await repack(zip,meta);
}
// Keep the chain's auxiliary terms service, site and installation scripts.
// Tokens itself and its query service are the supplied SDK-built bytes.
{
  const [zip,meta] = await load('Tokens');
  zip.remove('service/tokens/1.query.graphql');
  installServices(zip,tokens);
  await repack(zip,meta);
}
{
  const meta = psi.json('source/tools/network.json');
  for (const dep of meta.depends) {
    assert.equal(metadata.get(dep.name)?.version, dep.version, 'Package version mismatch for '+dep.name);
  }
  await register(meta,await buildPsiPackage(psi));
}
await writeFile(join(out,'index.json'),text([...metadata.values()]));
const save = async () => writeFile(join(work,'report.json'),JSON.stringify(report,null,2)+'\n');
await save();
if (stageOnly) process.exit(0);
for (const name of ['psi-core-tests','psi-tests']) {
  const wasm = join(modules,name+'.wasm');
  const digest = sha(await readFile(wasm));
  assert.equal(digest,compiled.tests.find(test=>test.file===name+'.wasm')?.sha256,'Test module changed');
  const args = ['--timeout','600',wasm,'-Z','unstable-options','--force-run-in-process','--test-threads=1'];
  const execute = mode => {
    const start = Date.now();
    const r = spawnSync(host,[...args,mode],{env,cwd:work,encoding:'utf8',maxBuffer:8*1024*1024,timeout:660000});
    if (r.error) throw r.error;
    return {text:r.stdout + r.stderr,status:r.status,elapsedMs:Date.now()-start};
  };
  const list = execute('--list');
  assert.equal(list.status,0,list.text.slice(0,1200));
  const names = list.text.split('\n').filter(line=>line.endsWith(': test')).map(line=>line.slice(0,-6));
  assert(names.length>0 && new Set(names).size===names.length);
  const result = execute('--nocapture');
  await writeFile(join(work,name+'.log'),result.text);
  report.tests[name]={sha256:digest, names, status:result.status, elapsedMs:result.elapsedMs};
  await save();
  process.stdout.write(result.text);
  assert.equal(result.status,0,name+' failed');
  assert(result.text.includes('test result: ok. '+names.length+' passed; 0 failed; 0 ignored;'));
}
