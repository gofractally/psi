// A small shared runner for these six suites. Browser tests use the real DOM.
type Work = () => unknown;
type Test = { name: string; dom: boolean; run: Work; cleanup: Work[] };
const suites = new Map<string, Test[]>();
const contains = Symbol("arrayContaining");
let assertions = 0;

function equal(a: any, b: any): boolean {
    if (Object.is(a, b)) return true;
    if (b && b[contains]) return Array.isArray(a) && b[contains].every((item: unknown) => a.some((v) => equal(v, item)));
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b) || a.length !== b.length) return false;
    if (typeof Node !== "undefined" && (a instanceof Node || b instanceof Node)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]));
}
function show(value: unknown) {
    try {
        return (JSON.stringify(value, (_k, v) => typeof v === "bigint" ? v + "n" : v) ?? String(value)).slice(0, 350);
    } catch { return String(value); }
}
function check(value: any, negative = false) {
    const assert = (ok: boolean, label: string) => {
        assertions++;
        if (negative === ok) throw Error("Expected " + show(value) + (negative ? " not " : " ") + label);
    };
    return {
        get not(): ReturnType<typeof check> { return check(value, !negative); },
        toEqual: (v: unknown) => assert(equal(value, v), "to equal " + show(v)),
        toBe: (v: unknown) => assert(Object.is(value, v), "to be " + show(v)),
        toBeLessThan: (v: number) => assert(value < v, "to be less than " + v),
        toBeCloseTo: (v: number, digits = 2) => assert(Math.abs(value - v) < .5 * 10 ** -digits, "to be close to " + v),
        toBeNull: () => assert(value === null, "to be null"),
        toBeTruthy: () => assert(Boolean(value), "to be truthy"),
        toBeUndefined: () => assert(value === undefined, "to be undefined"),
        toContain: (v: any) => assert(value.includes(v), "to include " + show(v)),
        toThrow: (message?: string) => {
            try { value(); }
            catch (e) { return assert(message === undefined || String(e).includes(message), "to throw " + message); }
            assert(false, "to throw");
        },
    };
}
const expect = Object.assign(check, { arrayContaining: (items: unknown[]) => ({ [contains]: items }) });

export function suite(file: string) {
    const tests: Test[] = [];
    suites.set(file, tests);
    let group = "";
    const cleanup: Work[] = [];
    const add = (dom: boolean) => (label: string, run: Work) =>
        tests.push({ name: group + " › " + label, run, cleanup: [...cleanup].reverse(), dom });
    return {
        expect,
        describe(label: string, define: () => void) {
            const count = cleanup.length;
            group = label;
            define();
            cleanup.length = count;
            group = "";
        },
        afterEach: (fn: Work) => cleanup.push(fn),
        it: Object.assign(add(["page", "chart", "markdown"].includes(file)), { pure: add(false) }),
    };
}

export async function once(browser: boolean) {
    const results = [];
    const errors: string[] = [];
    assertions = 0;
    const start = performance.now();
    for (const [name, tests] of suites) {
        const began = performance.now();
        const before = assertions;
        const checks = [];
        for (const test of tests) {
            if (test.dom && !browser) continue;
            const host = globalThis as typeof globalThis & { __psideDiscover?: boolean; __psideFilter?: string[][] };
            if (host.__psideFilter && !host.__psideFilter.some(([s,c])=>s===name && c===test.name)) continue;
            if (host.__psideDiscover) {
                checks.push({ name:test.name, assertions:0, error:"" });
                continue;
            }
            const count = assertions;
            const failures = [];
            try {
                await test.run();
                if (count === assertions) throw Error("No assertions were made");
            } catch (e) { failures.push(String(e)); }
            for (const end of test.cleanup) {
                try { await end(); } catch (e) { failures.push(String(e)); }
            }
            const error = failures.join(" · ");
            if (error) errors.push(name + " › " + test.name + " — " + error);
            checks.push({ name: test.name, assertions: assertions - count, error });
        }
        results.push({
            name, checks, assertions: assertions - before, skipped: tests.length - checks.length,
            passed: (globalThis as any).__psideDiscover ? 0 : checks.filter((t) => !t.error).length, total: checks.length, ms: performance.now() - began,
        });
    }
    const total = results.reduce((n, x) => n + x.total, 0);
    const skipped = results.reduce((n, x) => n + x.skipped, 0);
    return { ms: performance.now() - start, total, skipped, assertions, passed: total - errors.length, failed: errors.length, errors, suites: results };
}
