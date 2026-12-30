// Local network packaging only. The native reference uses the very same
// verified service bytes and Psi archive that an operator can generate here.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const date = new Date("1980-01-01T00:00:00Z");

export async function verifyRelease(sdk, directory, account) {
  const ide = resolve(sdk);
  const kit = dirname(ide);
  const root = resolve(directory);
  const load = (path) => import(pathToFileURL(resolve(ide, path)));
  const { readTree } = await load("host.mjs");
  const { fingerprint } = await load("files.mjs");
  await load("sdk/jszip.js");
  const result = spawnSync(resolve(kit, "psidk"), [
    "verify", root, "--profile", "release", "--report", "json",
  ], {
    env: { ...process.env, PSIDK_HOME: kit },
    encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, "psidk verify failed for " + account);
  const report = JSON.parse(result.stdout);
  assert(report.ok && report.locked && report.account === account, report.summary);
  const files = await readTree(root);
  // Bind the exact in-memory snapshot used below to the clean rebuild,
  // including source/tools/network.json. Never execute a release's scripts.
  assert.equal(await fingerprint(files), report.bundle, "Release changed after verification");
  function get(path) {
    const bytes = files.get(path);
    assert(bytes?.length, "Missing " + path);
    return bytes;
  }
  const json = (path) => JSON.parse(new TextDecoder().decode(get(path)));
  const manifest = json("psibase.json");
  assert.equal(manifest.account, account);
  assert.deepEqual(manifest.code, {
    ["server/" + account + ".wasm"]: "",
    ["server/" + account + "-query.wasm"]: "+1",
  });
  const services = [];
  for (const [path, suffix] of Object.entries(manifest.code)) {
    const name = account + suffix;
    const wasm = get(path);
    assert(WebAssembly.validate(wasm), path);
    const schema = json(path.replace(/\.wasm$/, ".schema.json"));
    assert.equal(schema.service, name);
    const wrapper = { flags: [], server: suffix ? null : account + "+1", schema };
    const receipt = json("interfaces/" + name + "/interface.json");
    assert.equal(receipt.module, path);
    assert.equal(receipt.wasm, sha(wasm));
    assert.equal(receipt.schema, sha(JSON.stringify(wrapper) + "\n"));
    services.push({ name, wasm, wrapper });
  }
  return { files, get, json, services, report };
}

export function installServices(zip, release) {
  for (const { name, wasm, wrapper } of release.services) {
    const key = "service/" + name.replace("+", "/");
    zip.file(key + ".wasm", wasm, { date, createFolders: false });
    zip.file(key + ".json", JSON.stringify(wrapper), { date, createFolders: false });
  }
}

export async function buildPsiPackage(release) {
  const { files, get, json } = release;
  const meta = json("source/tools/network.json");
  assert.deepEqual(meta.accounts, ["psi", "psi+1"]);
  assert.deepEqual(meta.services, ["psi", "psi+1"]);
  assert.equal(meta.scope, "network");
  assert.equal(meta.name, "Psi");
  const pkg = new globalThis.JSZip();
  function add(name, bytes) {
    assert(!pkg.file(name), "Duplicate package entry " + name);
    pkg.file(name, bytes, { date, createFolders: false });
  }
  installServices(pkg, release);
  for (const path of ["site/index.html", "site/app.js", "site/_csp", "cli/cli.wasm",
    "client/client-plugin.wasm", "appstore/img/icon.svg", "appstore/listing.md"]) get(path);
  for (const path of [...files.keys()].sort()) {
    if (/^(source|server|interfaces)\//.test(path) || path === "psibase.json") continue;
    assert(/^(site\/|client\/|cli\/|appstore\/|profile\.json$|terms-of-service\.md$)/.test(path), path);
    add("site/psi/" + path.replace(/^site\//, ""), files.get(path));
  }
  const { name, summary: line, category } = json("profile.json");
  assert.equal(name, "psi");
  assert.equal(category, "money");
  assert(typeof line === "string" && line.length && Buffer.byteLength(line) <= 100,
    "App Store summary must fit in 100 UTF-8 bytes");
  const listing = JSON.stringify([{
    sender: "psi", service: "appstore", method: "listIfReady", rawData: null,
    data: { folder: "/site", name, line, category },
  }]);
  for (const step of ["postinstall", "postboot"]) add("script/" + step + ".json", listing);
  add("meta.json", JSON.stringify(meta));
  return pkg.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [sdk, release, output] = process.argv.slice(2);
  if (!sdk || !release || !output?.endsWith(".psi") || process.argv.length !== 5) {
    throw Error("Usage: node tools/package.mjs SDK_IDE_DIR RELEASE_DIR NEW_FILE.psi");
  }
  const verified = await verifyRelease(sdk, release, "psi");
  const bytes = await buildPsiPackage(verified);
  await writeFile(output, bytes, { flag: "wx" });
  console.log(verified.report.summary, "\n" + sha(bytes), output);
}
