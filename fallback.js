


import { worldAt } from "./world/world.js";
import { NOTES } from "./world/notes.js";
import { UI, clockText } from "./ui-text.js";
import { sourcesLine, oursLine } from "./world/note-line.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const at = params.get("at") ? Date.parse(params.get("at")) : NaN;
const offset = Number.isFinite(at) ? at - Date.now() : 0;
let lang = params.get("lang") === "en" ? "en" : "he";

for (const id of ["stage", "enter", "stick", "keys", "when", "bar", "menu", "bubbles", "note", "follow", "back", "heard"]) $(id)?.setAttribute("hidden", "");
$("plain").hidden = false;

function notesNow(world) {
  const running = new Set(world.routines.map((r) => r.id));
  const live = NOTES.filter((n) => n.during && [].concat(n.during).some((d) => running.has(d)));
  return live.length ? live : NOTES.filter((n) => !n.during && n.radius > 60);
}

function render() {
  const world = worldAt(Date.now() + offset);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  $("plain-title").textContent = [...$("enter").querySelectorAll("h1 span")].map((part) => part.dataset[lang]).join(" "); // the welcome's name, set there in two parts
  $("plain-lead").textContent = UI[lang].plain;
  $("plain-clock").innerHTML = clockText(world, lang);
  $("plain-notes").replaceChildren(...notesNow(world).map((n) => {
    const card = document.createElement("article");
    card.className = n.imagined ? "imagined" : "";
    const kind = document.createElement("small");
    kind.textContent = n.imagined ? UI[lang].imagined : UI[lang].source;
    const text = document.createElement("p");
    text.textContent = n[lang];
    card.append(kind, text);
    const sources = sourcesLine(n, lang); // the same line the walk shows under a sourced note (world/note-line.js)
    if (sources) {

      const line = document.createElement("div"), row = (key, value) => {
        const p = document.createElement("p"), b = document.createElement("b");
        b.textContent = `${key}:`;
        p.append(b, ` ${value}`);
        return p;
      };
      line.className = "line";
      line.append(row(UI[lang].fromSources, sources), row(UI[lang].ours, oursLine(n, lang, UI[lang].oursAlways)));
      card.append(line);
    }
    return card;
  }));
  $("plain-disclaimer").textContent = $("enter").querySelector(".note").dataset[lang];
  $("plain-lang").textContent = UI[lang].lang; // a globe on screen (index.html); the word is its name
  $("plain-lang").title = UI[lang].lang;
  document.title = $("plain-title").textContent;
}
$("plain-lang").addEventListener("click", () => { lang = lang === "he" ? "en" : "he"; render(); });
render();
setInterval(render, 20000);
window.__temple = { plain: true, state: () => ({ plain: true, text: $("plain").innerText, dir: document.documentElement.dir }) };
