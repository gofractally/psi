// Use the actual DOM and click events. Give each mount its own same-document
// history, so 100s of test navigations neither fill the user's Back stack nor
// trip a browser's rate limit. This also works on an opaque file: origin.
export function navigation(doc: Document, initial: string) {
    const win = doc.defaultView!;
    const routes = new EventTarget();
    let url = new URL("https://psi.test/");
    url.hash = initial;
    let entries = 1;
    const location = {
        get hash() { return url.hash; },
        get pathname() { return url.pathname; },
        get search() { return url.search; },
        set hash(next: string) {
            const oldURL = url.href;
            url.hash = next;
            if (url.href === oldURL) return;
            entries++;
            const event = new HashChangeEvent("hashchange", { oldURL, newURL: url.href });
            queueMicrotask(() => routes.dispatchEvent(event));
        },
    };
    const history = {
        state: null as unknown,
        get length() { return entries; },
        replaceState(state: unknown, _title: string, target: string) {
            const next = new URL(target, url);
            if (next.origin !== url.origin) throw Error("Unexpected cross-origin navigation");
            url = next;
            history.state = state;
        },
        pushState(state: unknown, title: string, target: string) {
            history.replaceState(state, title, target);
            entries++;
        },
    };
    const target = (type: string) => type === "hashchange" ? routes : win;
    const view = {
        history, location, Element: win.Element, HTMLInputElement: win.HTMLInputElement,
        scrollTo: win.scrollTo.bind(win),
        addEventListener(type: string, listener: EventListener) { target(type).addEventListener(type, listener); },
        removeEventListener(type: string, listener: EventListener) { target(type).removeEventListener(type, listener); },
    };
    const mounted = new Proxy(doc, {
        get(document, key) {
            if (key === "defaultView") return view;
            const value = Reflect.get(document, key, document);
            return typeof value === "function" ? value.bind(document) : value;
        },
        set(document, key, value) { return Reflect.set(document, key, value, document); },
    });
    return { mounted, history, location };
}
