// Builds a local, installable network package. No network or account access.
// Supply the path to the same SDK used to build the PsiDE release directory.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, constants } from "node:zlib";

const [sdk, release, output] = process.argv.slice(2);
if (!sdk || !release || !output?.endsWith(".psi")) {
  throw Error("Usage: node tools/package.mjs SDK_DIR RELEASE_DIR NEW_FILE.psi");
}
const load = (file) => import(pathToFileURL(resolve(sdk, file)).href);
const { readTree } = await load("host.mjs");
const { verifyBundle } = await load("unit-project.mjs");
await load("sdk/jszip.js");
const releaseFiles = await readTree(release);
const report = await verifyBundle(releaseFiles, console.log);
assert(report.ok && report.locked && report.account === "psi", report.summary);
const text = (name) => JSON.parse(new TextDecoder().decode(releaseFiles.get(name)));
const meta = text("source/tools/network.json");
assert.deepEqual(meta.accounts, ["psi", "psi+1"]);
assert.deepEqual(meta.services, ["psi", "psi+1"]);
assert.equal(meta.scope, "network");
assert.equal(meta.name, "Psi");
assert.equal(text("psibase.json").account, "psi");
const pkg = new globalThis.JSZip();
const date = new Date("2000-01-01T00:00:00Z");
function add(name, bytes) {
  assert(!pkg.file(name), "Duplicate package entry " + name);
  pkg.file(name, bytes, { date, createFolders: false });
}
add("meta.json", JSON.stringify(meta));
const service = new Map([
  ["server/psi.wasm", "service/psi.wasm"],
  ["schema/psi.json", "service/psi.json"],
  ["server/psi+1.wasm", "service/psi/1.wasm"],
  ["schema/psi-rpc.json", "service/psi/1.json"],
]);
for (const [path, target] of service) {
  const bytes = releaseFiles.get(path);
  assert(bytes?.length, "Missing " + path);
  if (path.endsWith(".json")) {
    const schema = text(path);
    const query = path.includes("-rpc");
    assert.deepEqual(schema.flags, []);
    assert.equal(schema.schema.service, query ? "psi+1" : "psi");
    assert.equal(schema.server, query ? null : "psi+1");
  } else assert(WebAssembly.validate(bytes), path);
  add(target, bytes);
}
for (const path of ["site/index.html", "site/app.js", "site/_csp", "cli/cli.wasm", "client/client-plugin.wasm"]) {
  assert(releaseFiles.has(path), "Missing " + path);
}
for (const path of [...releaseFiles.keys()].sort()) {
  if (path.startsWith("source/") || path === "psibase.json" || service.has(path)) continue;
  assert(/^(site\/|client\/|cli\/|appstore\/|profile\.json$|terms-of-service\.md$)/.test(path), path);
  const name = path.replace(/^site\//, "");
  const bytes = releaseFiles.get(path);
  const compressed = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });
  const useBrotli = !name.startsWith("_") && compressed.length < bytes.length;
  add("site/psi/" + name + (useBrotli ? ".br" : ""), useBrotli ? compressed : bytes);
}
const { name, summary: line, category } = text("profile.json");
assert(line && Buffer.byteLength(line) <= 100, "App Store summary must fit in 100 UTF-8 bytes");
const listing = JSON.stringify([{
  sender: "psi", service: "appstore", method: "listifready", rawData: null,
  data: { folder: "/site", name, line, category },
}]);
for (const script of ["postinstall", "postboot"]) add("script/" + script + ".json", listing);
const bytes = await pkg.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } });
await writeFile(output, bytes, { flag: "wx" });
console.log(report.summary, "\n" + createHash("sha256").update(bytes).digest("hex"), output);
