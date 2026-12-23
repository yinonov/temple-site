







const listed = (() => {
  try { return JSON.parse(document.getElementById("boot-files")?.textContent ?? "[]"); } catch { return []; }
})();
const KINDS = { m: { rel: "modulepreload" }, f: { rel: "preload", as: "fetch", cors: true }, i: { rel: "preload", as: "image", cors: true } };
const want = new Map(); // absolute URL → bytes listed for it
let total = 0, arrived = 0;
const done = new Set();


export function preload() {
  if (!listed.length || want.size) return;
  try { performance.setResourceTimingBufferSize(Math.max(500, listed.length * 2)); } catch { /* not every browser */ }
  for (const { u, k, b = 0, p } of listed) {
    const kind = KINDS[k];
    if (!kind) continue;
    const href = new URL(u, document.baseURI).href;
    want.set(href, b); total += b;
    const link = document.createElement("link");
    link.rel = kind.rel;
    if (kind.as) link.as = kind.as;
    if (kind.cors) link.crossOrigin = "anonymous"; // three's loaders fetch same-origin with CORS; a mismatch would fetch twice
    if (p) link.fetchPriority = p;
    link.href = href;
    document.head.append(link);
  }
  const count = (entries) => {
    for (const e of entries) {
      if (!want.has(e.name) || done.has(e.name)) continue;
      done.add(e.name); arrived += want.get(e.name);
    }
  };
  try {
    count(performance.getEntriesByType("resource"));
    new PerformanceObserver((l) => count(l.getEntries())).observe({ type: "resource", buffered: true });
  } catch { total = 0; } // no resource timing: the bar falls back to the scene's stages
}


export const arrivedShare = () => (total > 0 ? Math.min(1, arrived / total) : null);



let stage = () => 0, shown = 0, painting = false;

export function progress() {
  const share = arrivedShare(), s = Math.min(1, Math.max(0, stage()));
  shown = Math.max(shown, share === null ? s : 0.85 * share + 0.15 * s);
  return shown;
}

export function setStage(fn) { stage = fn; }

export function startBar() {
  if (painting) return;
  painting = true;
  const bar = document.getElementById("load-bar"), box = document.getElementById("load");
  const paint = () => {
    if (!painting) return;
    const p = Math.round(progress() * 100);
    if (bar) bar.style.width = `${p}%`;
    box?.setAttribute("aria-valuenow", String(p));
    requestAnimationFrame(paint);
  };
  paint();
}
export function stopBar() { painting = false; }




let asked = false;

export function markWaiting() {
  const go = document.getElementById("go");
  if (!go) return;
  go.dataset.state = "waiting";
  go.setAttribute("aria-busy", "true");
  go.dataset.he = go.dataset.waitHe; go.dataset.en = go.dataset.waitEn; // setLang (main.js) keeps the waiting words
  go.textContent = document.documentElement.lang === "en" || new URLSearchParams(location.search).get("lang") === "en" ? go.dataset.waitEn : go.dataset.waitHe;
}
const early = () => { asked = true; markWaiting(); };

export function catchEarlyPress() { document.getElementById("go")?.addEventListener("click", early); }

export function takeOverPress() { document.getElementById("go")?.removeEventListener("click", early); return asked; }
