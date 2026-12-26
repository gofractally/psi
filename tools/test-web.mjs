// No installs. This uses the same compiler and dependencies as PsiDE.
// node tools/test-web.mjs PATH_TO_PSiDE_SDK [--html FILE] [--warmup N] [--repeat N]
import { readFile, readdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [sdk, ...args] = process.argv.slice(2);
const options = { warmup: 0, repeat: 1 };
let html;
if (!sdk) throw Error("Pass the path to PsiDE’s lib/PsiDE directory.");
while (args.length) {
    const flag = args.shift(), arg = args.shift();
    if (flag === "--html" && arg) html = resolve(arg);
    else if ((flag === "--warmup" || flag === "--repeat") && /^\d+$/.test(arg) && +arg <= 50 && (+arg || flag === "--warmup")) {
        options[flag.slice(2)] = Number(arg);
    } else throw Error("Expected --html FILE, --warmup 0–50 or --repeat 1–50");
}

const project = new Map();
const root = new URL("../", import.meta.url);
for (const dir of ["tests", "ui"]) {
    const base = new URL(dir + "/", root);
    for (const path of (await readdir(base, {recursive: true})).sort()) {
        if (/\.(?:tsx?|css|json)$/.test(path)) project.set(dir + "/" + path, await readFile(new URL(path, base)));
    }
}
const page = await readFile(new URL("site/index.html", root), "utf8");
if (!page.includes('src="/ui/main.ts"')) throw Error("Expected the Psi UI entry in site/index.html");
project.set("index.html", Buffer.from(page.replace('src="/ui/main.ts"', 'src="/tests/web.ts"')));
project.set("pside.json", Buffer.from(JSON.stringify({ name: "Psi UI tests", entry: "tests/web.ts" })));
project.set("release/psibase.json", Buffer.from('{"account":"psi"}'));

const started = performance.now();
const { build } = await import(pathToFileURL(resolve(sdk, "engine.mjs")));
const { files } = await build(project);
const js = Buffer.from(files.get("site/app.js"));
const setup = "globalThis.__psideTestSettings=" + JSON.stringify(options) + ";\n";
console.log("SDK compile and bundle", (performance.now() - started).toFixed(2), "ms ·", js.length, "bytes");
if (html) {
    const isolated = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">';
    const code = Buffer.concat([Buffer.from(setup), js]).toString("base64");
    const document = Buffer.from(files.get("site/index.html")).toString()
        .replace("<head>", "<head>" + isolated)
        .replace('src="./app.js"', 'src="data:text/javascript;base64,' + code + '"');
    await writeFile(html, document, {flag:"wx"});
    console.log("Open", html, "in a browser to run the complete offline suite.");
} else {
    globalThis.__psideTestSettings = options;
    await import("data:text/javascript;base64," + js.toString("base64"));
    const report = globalThis.__psideTests;
    console.log(report.text);
    if (report.status !== "passed") process.exitCode = 1;
}
