// The same tests run as ES modules in Node and in the browser.
// The browser supplies layout, focus, keyboard, pointer and history APIs.
import { once } from "./spec";
import "./format.test";
import "./model.test";
import "./live.test";
import "./chart.test";
import "./markdown.test";
import "./page.test";

type Run = Awaited<ReturnType<typeof once>>;
type Settings = { repeat: number; warmup: number };
const browser = typeof document !== "undefined";
const host = globalThis as typeof globalThis & {
    __psideArtifacts?: Record<string, Uint8Array>;
    __psideTests?: unknown;
    __psideTestSettings?: Settings;
};
const ms = (duration: number) => duration.toFixed(2);
const lines = (runs: Run[], warmups: Run[], errors: string[]) => {
    const r = runs[0];
    return [
        (errors.length ? "Failed" : "Passed") + " · " + r.passed + "/" + r.total + " tests · " + r.assertions + " assertions",
        ...(r.skipped ? [r.skipped + " additional tests require a browser. Use --html for all suites."] : []),
        ...(warmups.length ? ["Warmup (ms)  " + warmups.map((x) => ms(x.ms)).join("  ")] : []),
        "Measured (ms)  " + runs.map((x) => ms(x.ms)).join("  "),
        "Suite     Passed    Assertions    Milliseconds per run",
        ...r.suites.map((s, i) => s.name.padEnd(10) + (s.passed + "/" + s.total).padEnd(10) +
            String(s.assertions).padEnd(14) + runs.map((x) => ms(x.suites[i].ms)).join("  ")),
        ...errors,
    ].join("\n");
};

async function run({repeat, warmup}: Settings) {
    host.__psideTests = { status: "running" };
    const warmups: Run[] = [], runs: Run[] = [], errors: string[] = [];
    if (browser) {
        // The upstream layout fixtures use the chart's narrowest 280px plot.
        document.documentElement.dataset.testing = "";
        document.body.style.cssText = "margin:0;width:280px;opacity:0";
    }
    for (let i = 0; i < warmup + repeat; i++) {
        if (browser) {
            document.documentElement.dataset.testing = "Running tests · " + (i + 1) + " of " + (warmup + repeat);
            document.body.replaceChildren();
        }
        const result = await once(browser);
        const warming = i < warmup;
        const target = warming ? warmups : runs;
        target.push(result);
        for (const error of result.errors) errors.push((warming ? "Warmup " : "Run ") + target.length + " · " + error);
    }
    const report = {
        ...runs[0], status: errors.length ? "failed" : "passed", warmups, runs, errors,
        text: lines(runs, warmups, errors),
    };
    if (browser) display(report.text, runs, report.status, {repeat, warmup});
    host.__psideTests = report;
}

function display(text: string, runs: Run[], status: string, options: Settings) {
    document.body.removeAttribute("style");
    delete document.documentElement.dataset.testing;
    document.title = "Psi tests · " + status;
    document.body.replaceChildren();
    const add = (tag: string, parent: HTMLElement, text: string) => {
        const el = document.createElement(tag);
        el.textContent = text;
        parent.append(el);
        return el;
    };
    const results = add("main", document.body, "");
    add("h1", results, "Psi UI tests");
    const log = add("pre", results, text);
    log.id = "test-status";
    log.dataset.status = status;
    log.setAttribute("role", "status");
    const again = add("button", results, "Run again");
    again.onclick = () => { again.setAttribute("disabled", ""); void run(options); };
    for (const [i, suite] of runs[0].suites.entries()) {
        const details = add("details", results, "");
        add("summary", details, suite.name + " · " + suite.total + " tests");
        for (const [j, test] of suite.checks.entries()) {
            const failed = runs.some((r) => r.suites[i].checks[j].error);
            add("p", details, (failed ? "Failed" : "Passed") + " · " + test.name);
        }
    }
}

if (browser) {
    const style = document.createElement("style");
    style.textContent = `
        html[data-testing]::before{content:attr(data-testing);position:fixed;inset:36px 6%;font:20px system-ui}
        html:not([data-testing]){color-scheme:light dark;font:16px/1.6 system-ui}
        body>main{margin:3vh auto;width:min(920px,92%)}
        #test-status{border-inline-start:4px solid #15956c;padding:12px 20px;overflow:auto;white-space:pre-wrap}
        #test-status[data-status="failed"]{border-color:#db4a42}
        details{border-top:1px solid #8886;padding:10px 0}
        summary{cursor:pointer;font-weight:600}
        button{margin:0 0 24px;font:inherit;padding:6px 18px;border-radius:8px;cursor:pointer}
    `;
    document.head.append(style);
}
const settings = host.__psideTestSettings ?? {repeat:1, warmup:0};
// Older editors ignored new suite fields. Refuse to report a UI-only pass
// when this project is opened in one of those runners.
if (host.__psideArtifacts) {
    for (const crate of ["psi-core", "psi"]) {
        if (!host.__psideArtifacts["rust-tests/" + crate + ".wasm.json"])
            throw Error("Update PsiSDK to run the Rust service tests with this project.");
    }
}
await run(settings);
