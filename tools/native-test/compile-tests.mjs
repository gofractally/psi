#!/usr/bin/env node
// Native acceptance build for PSI. Use the installed SDK chosen by pside.lock.
// node --stack-size=12288 compile-tests.mjs KIT PSI_SOURCE NEW_OUTPUT
// KIT contains ide/ and profiles/. Keep test-link.rs alongside this script.
// No host Rust, Cargo, linker, npm packages, network, or published chain.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync as read, readdirSync,
         realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const cli = process.argv.slice(2);
assert.equal(cli.length, 3, 'Expected KIT PSI_SOURCE NEW_OUTPUT');
const kit = realpathSync(cli[0]);
const source = realpathSync(cli[1]);
const output = join(realpathSync(dirname(resolve(cli[2]))), resolve(cli[2]).split(sep).at(-1));
for (const base of [kit, source])
  assert(output !== base && !output.startsWith(base + sep), 'Choose output outside source and kit');
assert(!existsSync(output), 'Choose a fresh output directory');
const hash = b => createHash('sha256').update(b).digest('hex');
const sources = {};
function project(key) {
  const file = join(source, key);
  assert(lstatSync(file).isFile() && realpathSync(file) === file, 'Expected a source file: ' + key);
  const bytes = read(file);
  sources[key] = hash(bytes);
  return bytes;
}
const lock = JSON.parse(project('pside.lock'));
assert.equal(lock.profile, 'pside-units');
const profiles = join(kit, 'profiles');
const choices = readdirSync(profiles).map(dir => join(profiles, dir, 'ide/units'))
  .filter(dir => existsSync(join(dir, 'network/sdk/unit-inventory.json')))
  .map(dir => ({dir, index: JSON.parse(read(join(dir, 'network/sdk/unit-inventory.json')))}))
  .filter(({index}) => index.profile === lock.profile && index.sdk === lock.sdk);
assert.equal(choices.length, 1, 'Install the matching units profile first');
const [{dir, index}] = choices;
const ide = join(kit, 'ide');
function input(key) {
  const bytes = read(index.aliases[key] ? join(ide, index.aliases[key]) : join(dir, key));
  assert.equal(hash(bytes), index.files[key], 'SDK input mismatch: ' + key);
  return bytes;
}
const SDK = JSON.parse(input('network/sdk/units.lock'));
for (const field of ['format', 'profile', 'sdk', 'handle']) assert.equal(lock[field], SDK[field], field);
const graph = JSON.parse(input('sdk/cargo/manifest.json'));
assert.equal(graph.target, 'wasm32-wasip1');
const rustc = input('sdk/rust/rustc.wasm');
assert.equal(hash(rustc), graph.compilerSha256);
const {execute, volume} = await import(pathToFileURL(join(ide, 'cargo-driver.mjs')));
const {default: bootstrap} = await import(pathToFileURL(join(ide, 'sdk/rust/libs.mjs')));

// Parse dependency declarations with the SDK's own TOML reader.
const paths = ['rust/psi-core', 'rust/psi'];
const docs = paths.map(p => project(p + '/Cargo.toml').toString('utf8'));
const toml = volume();
toml.writeFile('/tmp/input', Buffer.from(JSON.stringify(docs)));
execute(new WebAssembly.Module(input('sdk/cargo/tools.wasm')), toml, ['cargo-tools', 'manifest']);
const manifests = JSON.parse(Buffer.from(toml.readFile('/tmp/output')));
assert.deepEqual(manifests.map(m => m.package.name), ['psi-core', 'psi']);

const fs = volume();
for (const item of graph.files) {
  const data = input('sdk/cargo/files/' + item.sha256);
  assert.equal(hash(data), item.sha256, item.path);
  assert.equal(data.length, item.size, item.path);
  fs.writeFile(item.path, data);
}
for (const name of bootstrap)
  fs.writeFile('/sysroot/lib/rustlib/' + graph.target + '/lib/' + name, input('sdk/rust/' + name));
for (const p of paths) {
  fs.writeFile('/work/' + p + '/Cargo.toml', project(p + '/Cargo.toml'));
  fs.writeFile('/work/' + p + '/src/lib.rs', project(p + '/src/lib.rs'));
}
for (const file of ['rust/psi/src/tests.rs', 'profile.json', 'app.toml', 'appstore/listing.md', 'site/index.html'])
  fs.writeFile('/work/' + file, project(file));
const linker = read(new URL('./test-link.rs', import.meta.url));
fs.writeFile('/work/test-link.rs', linker);

function resolveLib(name) {
  if (name === 'psi_core') return '/out/libpsi_core.rlib';
  const selected = graph.bindings[name];
  const matches = graph.files.filter(({path}) => typeof selected === 'string'
    ? path === '/deps/' + selected
    : path === '/deps/lib' + name + '.rlib' ||
      path.startsWith('/deps/lib' + name + '-') && path.endsWith('.rlib'));
  assert.equal(matches.length, 1, 'Expected one locked dependency for ' + name);
  return matches[0].path;
}
const compiler = await WebAssembly.compile(rustc);
function compile(name, root, edition, version, kind, deps, entry, filename) {
  const args = [
    'rustc', '--sysroot', '/sysroot', '--target=' + graph.target, '--edition=' + edition,
    '-Zwasm-proc-macros', '--crate-name', name, '-Copt-level=s', '-Ccodegen-units=1',
    '-Cembed-bitcode=no', '-Cpanic=abort', '-Cstrip=symbols', '--color=never',
    '-Ldependency=/deps', '-Ldependency=/out',
    ...(kind === 'test' ? ['--test', '-Zpanic-abort-tests', '-Clink-arg=--import-undefined']
                       : ['--crate-type=' + kind]),
  ];
  for (const pkg of Object.keys(deps).sort()) {
    const symbol = pkg.replaceAll('-', '_');
    args.push('--extern', symbol + '=' + resolveLib(symbol));
  }
  execute(compiler, fs, [...args, root + '/' + entry, '-o', filename], [
    'RUST_SYSROOT=/sysroot', 'TMPDIR=/tmp', 'PSISERVE_WASM_CWD=/work', 'PWD=/work',
    'HOME=/work', 'LANG=C', 'RUSTC_BOOTSTRAP=1', 'CARGO_CRATE_NAME=' + name,
    'CARGO_MANIFEST_DIR=' + root, 'CARGO_PKG_VERSION=' + version, 'SOURCE_DATE_EPOCH=946684800',
  ], true);
  return fs.readFile(filename);
}

const module = new WebAssembly.Module(compile('test_link', '/work', '2021', '0.0.0', 'bin',
  {wasmparser: true, wasm_encoder: true}, 'test-link.rs', '/out/link.wasm'));
function crate(i, kind, filename) {
  const m = manifests[i];
  const deps = {...m.dependencies, ...(kind === 'test' ? m['dev-dependencies'] : {})};
  return compile(m.package.name.replaceAll('-', '_'), '/work/' + paths[i], m.package.edition,
                 m.package.version, kind, deps, m.lib.path, filename);
}
crate(0, 'rlib', '/out/libpsi_core.rlib');
const tests = [];
const artifacts = [];
for (const i of [0, 1]) {
  const file = manifests[i].package.name + '-tests.wasm';
  const raw = crate(i, 'test', '/out/' + file);
  const stage = volume();
  stage.writeFile('/tmp/raw.wasm', raw);
  execute(module, stage, ['test-link']);
  const bytes = stage.readFile('/tmp/test.wasm');
  const test = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(test).map(i => i.module + '.' + i.name);
  assert(imports.every(k => /^(psibase|wasi_snapshot_preview1)\./.test(k)), file);
  assert(WebAssembly.Module.exports(test).some(e => e.name === '_start'), file);
  tests.push({file, bytes: bytes.length, sha256: hash(bytes), rawSha256: hash(raw), imports});
  artifacts.push({file, bytes});
  console.log(file, bytes.length, hash(bytes));
}
mkdirSync(output);
for (const {file, bytes} of artifacts) writeFileSync(join(output, file), bytes, {flag:'wx'});
const report = {sdk: lock.sdk, rustc: graph.compilerSha256, target: graph.target,
                linker: hash(linker), sources, tests};
writeFileSync(join(output, 'tests.json'), JSON.stringify(report, null, 2) + '\n', {flag:'wx'});
