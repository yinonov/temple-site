

import { createWorldScene } from "./scene/world-scene.js";
import { createWalker, steer, hurryFromStick, stickAxes, lookDrag, clampLens } from "./controls.js";
import { arrivalPose, ARRIVAL_SECONDS, WELCOME } from "./scene/arrival.js";
import { OVERVIEW, FREE, orbitPose, openingAngle, transitionAt, cutClock, landingNear, sightHit, freeFrom, freePose, clampFree, zoomFree, settleAt } from "./scene/overview-camera.js";
import { floorY, underRoof } from "./world/places.js";
import { createAudio } from "./audio.js";
import { worldAt, soundsBetween, arrivalAt, viewPose, VANTAGES } from "./world/world.js";
import { dayMoments, aheadMoments, nextAct, offerAfter } from "./world/moments.js";
import { calendarAt } from "./world/calendar.js";
import { soundscapeAt, callsBetween, musicBetween, emittersAt } from "./world/soundscape.js";
import { notesAt, NOTES } from "./world/notes.js";
import { sourcesLine, oursLine } from "./world/note-line.js";
import { flightAt, flightCuesBetween, OFFER, FLIGHT } from "./world/jericho.js";
import { CAST } from "./world/cast.js";
import { UI, BAR, ACT, clockText, dayLine, momentText, liveText } from "./ui-text.js";
import { F, ALTAR, RAMP, HEICHAL, LAVER } from "./world/places.js";
import { priestBookmark } from "./world/bookmarks.js";
import { STANDARD } from "./world/units.js";
import { EYE, ME } from "./controls.js";
import { createCameraFeel } from "./scene/camera-feel.js";
import { COURTYARD } from "./scene/courtyard.js";
import { EMITTERS } from "./world/emitters.js";
import { setStage, stopBar, arrivedShare, markWaiting, takeOverPress } from "./boot.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);


const at = params.get("at") ? Date.parse(params.get("at")) : NaN;
const offset = Number.isFinite(at) ? at - Date.now() : 0;
const frozen = params.has("still");
if (params.has("clean")) document.body.classList.add("clean"); // tests and screenshots only: no chrome, so a still is the picture

let skew = 0;

let shift = 0;
const now = () => (frozen ? at : Date.now() + offset + skew + shift);
if (!params.has("at")) fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => { const s = Date.parse(r.headers.get("date")) - Date.now(); if (Math.abs(s) > 5000) skew = s; }).catch(() => {});
const lowPower = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 600;
let lang = params.get("lang") === "en" ? "en" : "he";


const richStats = params.get("rich") === "1" && !params.has("clean");
const stats = params.has("stats") || richStats ? (() => {
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;left:6px;${richStats ? "top:calc(env(safe-area-inset-top) + 76px)" : "bottom:6px"};z-index:99;direction:ltr;text-align:left;unicode-bidi:isolate;font:11px/1.35 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.62);padding:5px 7px;border-radius:6px;pointer-events:none;white-space:pre`;
  document.body.append(el);
  let t0 = performance.now(), n = 0, worst = 0, last = t0, shown = "";
  const win = [], minutes = [];
  let m0 = t0, mn = 0;
  return { tick(t) {
    n += 1; mn += 1; worst = Math.max(worst, t - last); last = t;
    if (t - t0 < 1000) return;
    const fps = (n * 1000) / (t - t0);
    win.push(fps); if (win.length > 10) win.shift();
    if (richStats) {
      if (!entered || worst > 2000) { m0 = t; mn = 0; } // the minutes start with the visit, and again after a pause
      if (t - m0 >= 60000) { minutes.push(Math.round((mn * 1000) / (t - m0))); m0 = t; mn = 0; }
      const { name, settings: s, steps } = scene.tier(), px = scene.renderer.getPixelRatio();
      el.textContent = `${fps.toFixed(0)} fps   ${name} x${px.toFixed(1)}${s.post === "glow" ? "" : " no glow"}${steps.length ? `   -${steps.length}` : ""}${minutes.length ? `\nmin ${minutes.slice(-8).join(" ")}` : ""}`;
      t0 = t; n = 0; worst = 0;
      return;
    }
    const info = scene.info();
    shown = `${fps.toFixed(0)} fps (min ${Math.min(...win).toFixed(0)} of last ${win.length} s)  worst frame ${worst.toFixed(0)} ms\n${info.calls} draws  ${(info.triangles / 1000).toFixed(0)}k tris  tier ${scene.tier().name}  px ${Math.min(devicePixelRatio, scene.tier().settings.pixelRatioMax)}\n${innerWidth}x${innerHeight}  ${[...params.keys()].filter((k) => ["stone", "walls", "hero", "ao"].includes(k)).join("+") || "plain"}`;
    el.textContent = shown; t0 = t; n = 0; worst = 0;
  } };
})() : null;
let lastNote = null;

const benchPromise = params.has("bench") ? import("./scene/bench.js") : null;



if (!params.has("at") && !params.has("enter")) $("live").innerHTML = liveText(worldAt(now()), lang);
const layout = await (await fetch("./content/layout.json")).json();
const canvas = $("stage");
const scene = createWorldScene(canvas, layout, { F, TOP: ALTAR.top, ALTAR: [ALTAR.x, ALTAR.top, ALTAR.z], RAMP, LAVER, HEICHAL }, CAST, { lowPower });

let entered = params.has("at") || params.has("enter");
if (entered) document.body.classList.add("in");
let above = null; // the view from above, while it is on: { phase, t0, home, angle, scale } (see riseAbove)
const audio = createAudio();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const feel = createCameraFeel({ calm: reducedMotion });
const feelLog = params.has("feelLog") ? [] : null; // tests only: the eye's own frame-to-frame record, for the judder metric

const aliveProbe = params.has("alive") ? (await import("./scene/bench.js")).createAliveProbe({ canvas: $("stage"), regions: () => aliveRegions() }) : null;
const bench = benchPromise ? (await benchPromise).createBench({ params, canvas, scene, state: () => ({ t: world?.t ?? now(), people: world ? Object.values(world.people).filter((p) => p.visible).length : null }) }) : null;
const spawn = (params.get("pos") ?? "").split(",").map(Number);

const walker = createWalker(spawn.length >= 2 && spawn.every(Number.isFinite) ? { x: spawn[0], z: spawn[1], yaw: spawn[2] ?? Math.PI / 2, ...(Number.isFinite(spawn[3]) ? { pitch: spawn[3] } : {}) } : arrivalAt(now()), { gateOpen: () => (world?.env.gate ?? 0) > 0.6 });



const momentsEl = $("moments"), shown = new Map();
function paintNow() {
  $("now").hidden = shift === 0;
  $("now").textContent = UI[lang].now;
  $("moments-btn").setAttribute("aria-label", BAR[lang].moments);
  $("moments-btn").title = BAR[lang].moments;
}

function paintClock(w) {
  $("clock").innerHTML = clockText(w, lang, shift !== 0);
}
function openMoments(open = momentsEl.hidden) {
  momentsEl.hidden = !open;
  $("moments-btn").setAttribute("aria-expanded", String(open));
  if (!open) return;
  openMenu(false);
  const t = now();


  const today = dayMoments(t);
  const current = today.findLast((m) => m.start <= t && t < m.end) ?? today.filter((m) => m.start <= t).at(-1) ?? today.findLast((m) => m.name === "night-watch");
  const item = (m, c) => { shown.set(String(m.at), m); return `<button type="button" data-at="${m.at}"${m === current ? ' aria-current="true"' : ""}>${momentText(m, lang, c)}</button>`; };
  shown.clear();
  momentsEl.innerHTML = `<p class="day-line">${dayLine(worldAt(t), lang)}</p><h2>${UI[lang].moments}</h2>${today.map((m) => item(m)).join("")}<h2>${UI[lang].ahead}</h2><p class="ahead">…</p>`;

  setTimeout(() => {
    const slot = momentsEl.querySelector(".ahead");
    if (momentsEl.hidden || !slot) return;
    const a = aheadMoments(t);
    slot.outerHTML = [a.shabbat, a.festival].filter(Boolean).map((m) => item(m, calendarAt(m.start))).join("");
  }, 30);
}


let act = null;
function stepTo(m) {
  if (flight) return;
  act = m?.act ? { id: m.act, from: m.at, next: nextAct(m.act, m.at) } : null;
  shift = m ? shift + m.at - now() : 0;
  const t = now();
  lastT = callT = t; musicT = t + LOOK; // nothing that "fell due" across the step is played
  lastNote = null; pinned = null; target = null;
  if (m && !above) {
    const p = m.view ? viewPose(m.view) : arrivalAt(m.start + 30 * 60000); // a moment with no view of its own: wherever its first half hour is best seen
    endArrival();
    walker.place(p.x, p.z, p.yaw, p.pitch ?? -0.05);
    feel.snap(walker.me);
    const note = m.view?.note && NOTES.find((n) => n.id === m.view.note);
    if (note) pinned = { note, x: p.x, z: p.z, at: Infinity }; // what the act is, until the visitor walks off
  }
  world = worldAt(t);
  paintClock(world);
  paintNow();
}
$("moments-btn").addEventListener("click", () => openMoments());
$("now").addEventListener("click", () => stepTo(null));
momentsEl.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-at]");
  if (!b) return;
  openMoments(false);
  stepTo(b.dataset.at === "now" ? null : shown.get(b.dataset.at));
});
addEventListener("keydown", (e) => { if (e.code === "Escape") { openMoments(false); openMenu(false); } });



const menuEl = $("menu");
function openMenu(open = menuEl.hidden) {
  menuEl.hidden = !open;
  $("menu-btn").setAttribute("aria-expanded", String(open));
  if (open) momentsEl.hidden = true, $("moments-btn").setAttribute("aria-expanded", "false");
}
$("menu-btn").addEventListener("click", () => openMenu());
addEventListener("pointerdown", (e) => {
  if (!menuEl.hidden && !e.target.closest("#menu, #menu-btn")) openMenu(false);
  if (!momentsEl.hidden && !e.target.closest("#moments, #moments-btn")) openMoments(false);
}, true);


function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";

  for (const id of ["lang", "enter-lang"]) { $(id).lang = lang === "he" ? "en" : "he"; $(id).title = UI[lang].lang; }
  $("lang").querySelector("b").textContent = UI[lang].lang;
  $("menu-btn").setAttribute("aria-label", BAR[lang].menuLabel);
  $("menu-btn").title = BAR[lang].menu;
  for (const el of document.querySelectorAll("[data-he]")) el.textContent = el.dataset[lang];
  lastNote = null;
  $("back").textContent = UI[lang].back;
  openMoments(false);
  paintClock(worldAt(now()));
  paintNow();
  paintAbove();
  $("stage").setAttribute("aria-label", UI[lang].canvas);
  if (!entered) $("live").innerHTML = liveText(worldAt(now()), lang);
  $("note").setAttribute("aria-label", UI[lang].noteRegion);
  paintSound();
  paintAuthority();
}


function paintAuthority() {
  const a = STANDARD.authority, tight = (s) => s.replace(/ /g, "\u00a0");

  const by = lang === "he" ? `${UI.he.measuresBy} ${tight(a.nameHe)} \u2066(${tight(a.name)})\u2069.` : `${UI.en.measuresBy} ${tight(a.name)} (${a.nameHe}).`;
  $("disclaimer").textContent = `${$("disclaimer").dataset[lang]} ${by}`;
}
setLang(lang);


const remembered = (() => { try { return localStorage.getItem("temple.sound"); } catch { return null; } })();
audio.mute(remembered === "off");
function paintSound() {


  $("sound").setAttribute("aria-pressed", String(audio.muted));
  $("sound").setAttribute("aria-label", UI[lang].sound);
  $("sound").title = audio.muted ? UI[lang].soundOff : UI[lang].soundOn;
}
$("sound").addEventListener("click", () => {
  audio.mute(!audio.muted);
  try { localStorage.setItem("temple.sound", audio.muted ? "off" : "on"); } catch { /* private window: it stays for this visit */ }
  paintSound();
  audio.start();
});
paintSound();



let arriving = false, arrivalT0 = 0, arrivalFrom = WELCOME.wide;
const MOVE_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
function startArrival() {
  if (reducedMotion || params.has("still") || params.has("at") || params.has("enter")) return;
  arriving = true;
  arrivalT0 = performance.now();


  arrivalFrom = innerWidth < innerHeight ? WELCOME.tall : WELCOME.wide;
  $("skip").hidden = false;
  const veil = $("veil");
  veil.hidden = false;
  veil.addEventListener("transitionend", () => { veil.hidden = true; }, { once: true });
  requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.add("gone")));
  setTimeout(() => { veil.hidden = true; }, 2500); // the dissolve's end, even where no transition runs
}
function endArrival() {
  if (!arriving) return;
  arriving = false;
  $("skip").hidden = true;
  $("veil").hidden = true;
  feel.snap(walker.me);
  lastNote = null;
}
$("enter").hidden = entered;
if (entered) scene.settleTier();

setStage(() => scene.progress());



const HOLD_MS = 20000;
const filesArriving = () => { const s = arrivedShare(); return s !== null && s < 1 && performance.now() < HOLD_MS; };



let entering = false;
function enter() {
  entering = false;
  entered = true;
  stopBar();
  document.body.classList.add("in");
  $("enter").hidden = true;
  audio.start(); // already running when the press itself came here; otherwise this asks, and a later touch or key resumes it
  ensureVoices();
  scene.settleTier();
  startArrival();
  paintAbove();
}
$("go").addEventListener("click", () => {
  if (entered || entering) return;
  audio.start();
  if (scene.ready()) { enter(); return; }
  entering = true;
  markWaiting();
});


if (takeOverPress() && !entered) {
  entering = true;
  addEventListener("keydown", () => audio.start(), { once: true });
}
$("skip").addEventListener("click", endArrival);
$("lang").addEventListener("click", () => { openMenu(false); setLang(lang === "he" ? "en" : "he"); });
$("enter-lang").addEventListener("click", () => setLang(lang === "he" ? "en" : "he"));

let folded = matchMedia("(max-width: 520px), (max-height: 500px)").matches;
const fold = (v) => { folded = v; $("note").classList.toggle("folded", folded); $("note-fold").setAttribute("aria-expanded", String(!folded)); };
fold(folded);
$("note").querySelector("header").addEventListener("click", () => fold(!folded));


const keys = new Set();
addEventListener("keydown", (e) => { if (!e.target.closest?.("button") && !e.ctrlKey && !e.metaKey) keys.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); });
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
const stick = { id: null, x: 0, y: 0, hurry: false };
const looks = new Map();

let pinch = null;

let walkLens = 1;
const setWalkLens = (k) => { walkLens = clampLens(k, innerWidth < innerHeight); scene.setLens(walkLens); };
canvas.addEventListener("pointerdown", (e) => {
  if (!momentsEl.hidden) openMoments(false);

  looks.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), slide: e.button === 1 || e.button === 2 || e.shiftKey });
  if (looks.size > 1) { for (const q of looks.values()) q.multi = true; pinch = null; } // a finger of a pinch is never a tap
  canvas.setPointerCapture?.(e.pointerId); audio.start();
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault()); // the right button slides the view from above
canvas.addEventListener("pointermove", (e) => {
  const p = looks.get(e.pointerId);
  if (!p || flight) return;
  if (looks.size > 1) { p.x = e.clientX; p.y = e.clientY; twoFingers(); return; }
  if (above) { // from above a drag turns the view around the Mount, and up and down changes how high the angle is
    if (above.phase === "above") {
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (p.slide) slideAbove(p.x, p.y, e.clientX, e.clientY);
      else { turnAbove(-dx * 0.006); if (dy) tiltAbove(dy * 0.005); }
    }
    p.x = e.clientX; p.y = e.clientY;
    return;
  }
  if (arriving) return; // the glide has the eye until it is skipped

  if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) return;
  const drag = lookDrag(e.clientX - p.x, e.clientY - p.y, coarse, innerWidth);
  walker.look(drag.yaw, drag.pitch);
  p.x = e.clientX; p.y = e.clientY;
});
addEventListener("touchmove", (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

function twoFingers() {
  const [a, b] = [...looks.values()];
  const was = pinch;
  pinch = { d: Math.hypot(b.x - a.x, b.y - a.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mid: [(a.x + b.x) / 2, (a.y + b.y) / 2] };
  if (!was || !(was.d > 0) || !(pinch.d > 0)) return;
  const k = pinch.d / was.d;
  if (above) {
    if (above.phase !== "above") return;
    slideAbove(was.mid[0], was.mid[1], pinch.mid[0], pinch.mid[1]);
    const twist = Math.atan2(Math.sin(pinch.ang - was.ang), Math.cos(pinch.ang - was.ang));
    if (twist) turnAbove(twist); // the view turns with the fingers
    if (k !== 1) zoomAbove(k, pinch.mid[0], pinch.mid[1]);
  } else if (entered && !arriving) setWalkLens(walkLens * k);
}


canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (!entered || flight) return;
  const delta = Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1) * (e.ctrlKey ? 4 : 1)));
  const k = Math.exp(-delta * 0.0015);
  if (above) { if (above.phase === "above") zoomAbove(k, e.clientX, e.clientY); }
  else if (!arriving) setWalkLens(walkLens * k);
}, { passive: false });
addEventListener("gesturestart", (e) => e.preventDefault());
const endLook = (e) => {
  const p = looks.get(e.pointerId);
  looks.delete(e.pointerId);
  if (looks.size < 2) pinch = null;

  if (e.type === "pointerup" && p && !p.multi && !flight && entered && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8 && performance.now() - p.t0 < 450) (above ? pickFromAbove : tap)(e.clientX, e.clientY);
};
canvas.addEventListener("pointerup", endLook);
canvas.addEventListener("pointercancel", endLook);
const pad = $("stick"), knob = $("knob");
pad.addEventListener("pointerdown", (e) => { stick.id = e.pointerId; pad.setPointerCapture(e.pointerId); moveStick(e); audio.start(); });
pad.addEventListener("pointermove", (e) => { if (e.pointerId === stick.id) moveStick(e); });
const endStick = () => { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ""; };
pad.addEventListener("pointerup", endStick);
pad.addEventListener("pointercancel", endStick);
function moveStick(e) {
  const r = pad.getBoundingClientRect();
  let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  const axes = stickAxes(dx, dy);
  stick.x = axes.x; stick.y = axes.y;
  knob.style.transform = `translate(${dx * 36}px, ${dy * 36}px)`;
}



let pinned = null, target = null;
const coarse = matchMedia("(pointer: coarse)").matches;
function tap(sx, sy) {
  if (!world) return;
  let best = null;
  for (const p of Object.values(world.people)) {
    if (!p.visible || Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z) > 45) continue;
    const a = scene.project([p.pos[0], p.pos[1] + 1, p.pos[2]], innerWidth, innerHeight);
    const d = a ? Math.hypot(a.x - sx, a.y - sy) : Infinity;
    if (d < (coarse ? 56 : 40) && (!best || d < best.d)) best = { d, x: p.pos[0], z: p.pos[2] };
  }
  if (best) {
    const note = notesAt(best.x, best.z, world.routines)[0];
    if (note) { pinned = { note, x: walker.me.x, z: walker.me.z, at: performance.now() }; lastNote = null; fold(false); }
    return;
  }
  const ground = scene.ground(sx, sy, innerWidth, innerHeight, walker.me.y - EYE);
  if (ground && Math.hypot(ground[0] - walker.me.x, ground[1] - walker.me.z) < 90) target = { x: ground[0], z: ground[1], from: [walker.me.x, walker.me.z], t0: performance.now() };
}



let voiceLines = {}, voicesAsked = false;
function ensureVoices() {
  if (voicesAsked) return;
  voicesAsked = true;
  fetch("./content/voices.json").then((r) => (r.ok ? r.json() : null)).then((m) => { voiceLines = m?.lines ?? {}; }).catch(() => {});
}
if (entered) ensureVoices();
const idHash = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7) / 97; // a fixed little variety per speaker


const bubbles = new Map();
function showSpeech(w) {
  const seen = new Set();
  if (flight || above) { for (const b of bubbles.values()) b.remove(); bubbles.clear(); return; } // only what is said where the visitor stands
  const rings = scene.rings();
  for (const p of Object.values(w.people)) {
    if (!p.say || !p.visible) continue;
    const d = Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z);


    if (d > Math.min(40, rings.seen)) continue;
    const s = scene.project([p.pos[0], p.pos[1] + 2.6, p.pos[2]], innerWidth, innerHeight);
    if (!s || s.x < -100 || s.x > innerWidth + 100 || s.y < -50 || s.y > innerHeight) continue;
    let b = bubbles.get(p.id);
    if (!b) {
      b = document.createElement("div");
      b.className = "bubble";
      b.innerHTML = '<span class="said" lang="he" dir="rtl"></span><span class="gloss"></span>';
      $("bubbles").append(b);
      bubbles.set(p.id, b);
    }
    if (b.line !== p.say.he) { b.line = p.say.he; b.spoken = false; }




    if (!b.spoken && voiceLines[p.say.he] && audio.state === "running") {
      b.spoken = true;
      audio.speak(`./content/${voiceLines[p.say.he]}`, { pos: [p.pos[0], p.pos[1] + 1.6, p.pos[2]], level: Math.max(0.2, 1 - d / 45), rate: 0.94 + 0.12 * idHash(p.id) });
    }

    const gloss = p.say.gloss[lang], dir = lang === "he" ? "rtl" : "ltr";
    if (b.firstChild.textContent !== p.say.he) b.firstChild.textContent = p.say.he;
    if (b.lastChild.textContent !== gloss) b.lastChild.textContent = gloss;
    if (b.lastChild.dir !== dir) b.lastChild.dir = dir;
    const scale = Math.max(0.8, Math.min(1, 14 / Math.max(d, 1))); // no smaller than 0.8, so the gloss stays legible
    b.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    seen.add(p.id);
  }
  for (const [id, b] of bubbles) if (!seen.has(id)) { b.remove(); bubbles.delete(id); }
}


function showNote(w) {
  if (pinned && (flight || above || performance.now() - pinned.at > 20000 || Math.hypot(walker.me.x - pinned.x, walker.me.z - pinned.z) > 4)) pinned = null;
  const note = flight ? EAST : above ? null : pinned?.note ?? notesAt(walker.me.x, walker.me.z, w.routines)[0] ?? null; // notes belong to where the visitor stands
  const key = note ? `${note.id}:${lang}` : null;
  if (key === lastNote) return;
  lastNote = key;
  $("note").hidden = !note || !entered || arriving;
  if (!note) return;
  $("note-kind").textContent = `${note.imagined ? UI[lang].imagined : UI[lang].source} · ${note[lang].split(/[.:]/)[0]}`;
  $("note-text").textContent = note[lang];
  $("note-text").className = note.imagined ? "imagined" : "";

  const sources = sourcesLine(note, lang);
  $("note-line").hidden = !sources;
  if (!sources) return;
  $("note-src-k").textContent = `${UI[lang].fromSources}:`;
  $("note-src").textContent = sources;
  $("note-ours-k").textContent = `${UI[lang].ours}:`;
  $("note-ours").textContent = oursLine(note, lang, UI[lang].oursAlways);
}



let flight = null, offered = null, declined = null;
const EAST = NOTES.find((n) => n.id === "east");
function startFlight() {
  if (above) return;
  const { x, y, z, yaw, pitch } = walker.me;
  const home = { pos: [x, y, z], look: [x - Math.sin(yaw) * Math.cos(pitch) * 10, y + Math.sin(pitch) * 10, z - Math.cos(yaw) * Math.cos(pitch) * 10] };
  flight = { started: performance.now(), s: 0, home, mark: offered };
  declined = offered; // offered once per opening
  offered = null;
  keys.clear(); endStick();
  $("follow").hidden = true;
  $("back").hidden = false;
  $("heard").hidden = true;
  document.body.classList.add("flying");
  for (let g = 0; g < 4; g += 1) scene.sneeze(g, -9);
  lastNote = null;
  audio.start();
}
function endFlight() {
  flight = null;
  feel.snap(walker.me); // back exactly where the visitor stood, with no glide
  document.body.classList.remove("flying");
  $("back").hidden = true;
  $("heard").hidden = true;
  $("fade").style.opacity = 0;
  lastNote = null;
}




const ABOVE_KEY = "KeyV";
function paintAbove() {
  const b = $("above");
  b.hidden = !entered;

  b.setAttribute("aria-label", UI[lang].above);
  b.title = UI[lang].above;
  b.setAttribute("aria-pressed", String(Boolean(above)));
}
function riseAbove() {
  if (above || flight || !entered) return;
  const { x, y, z, yaw, pitch } = walker.me;
  above = { phase: "rising", t0: performance.now(), home: { x, y, z, yaw, pitch, lens: walkLens }, angle: openingAngle(x, z), scale: innerWidth < innerHeight ? OVERVIEW.tall : 1 };
  keys.clear(); endStick();
  target = null; pinned = null; lastNote = null;
  document.body.classList.add("above");
  paintAbove();
}

function comeDown(spot = null) {
  if (!above || above.phase === "returning") return;

  if (above.phase === "settling") { above.settle.then = { spot }; return; }
  if (above.phase === "above" && above.free) { settleAbove({ spot }); return; }

  const into = above.phase === "rising" ? Math.min(OVERVIEW.rise, (performance.now() - above.t0) / 1000) : OVERVIEW.rise;
  if (spot && above.phase === "above") above.home = { ...above.home, x: spot[0], z: spot[1], y: floorY(spot[0], spot[1]) + EYE, landed: true };
  above.phase = "returning";
  above.black = false; // the way down owes its own fully dark frame, even if the rise already drew one
  above.t0 = performance.now() - (OVERVIEW.rise - into) * 1000;
}


const freeView = () => (above.free ??= clampFree(freeFrom(above.angle, above.scale, above.centre, above.aim), above.angle));
function turnAbove(d) { above.angle += d; if (above.free) above.free = clampFree(above.free, above.angle); }
function tiltAbove(d) { const f = freeView(); above.free = clampFree({ ...f, tilt: f.tilt + d }, above.angle); }
function zoomAbove(k, sx = null, sy = null) {
  const anchor = sx === null ? null : scene.ground(sx, sy, innerWidth, innerHeight, 0);
  above.free = zoomFree(freeView(), above.angle, k, anchor);
}

function slideAbove(sx0, sy0, sx1, sy1) {
  const g0 = scene.ground(sx0, sy0, innerWidth, innerHeight, 0), g1 = scene.ground(sx1, sy1, innerWidth, innerHeight, 0);
  if (!g0 || !g1) return; // a point on the sky slides nothing
  const f = freeView(), cap = f.dist * 0.5;
  let dx = g0[0] - g1[0], dz = g0[1] - g1[1];
  const m = Math.hypot(dx, dz);
  if (m > cap) { dx *= cap / m; dz *= cap / m; } // near the horizon a few pixels are a long way: no leap
  above.free = clampFree({ ...f, target: [f.target[0] + dx, f.target[1] + dz] }, above.angle);
}

function steerAbove(dt) {
  const on = (...c) => (c.some((k) => keys.has(k)) ? 1 : 0);
  const fwd = on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown"), side = on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft");
  const turn = on("KeyQ") - on("KeyE"), tilt = on("KeyR") - on("KeyF"), zoom = on("Equal", "NumpadAdd") - on("Minus", "NumpadSubtract");
  if (turn) turnAbove(turn * dt);
  if (tilt) tiltAbove(tilt * dt * 0.8);
  if (zoom) zoomAbove(Math.exp(zoom * dt * 1.4));
  if (fwd || side) {
    const f = freeView(), a = above.angle, s = (f.dist * 0.7 * dt) / f.lens;
    above.free = clampFree({ ...f, target: [f.target[0] + (-Math.sin(a) * fwd + Math.cos(a) * side) * s, f.target[1] + (-Math.cos(a) * fwd - Math.sin(a) * side) * s] }, above.angle);
  }
}

function settleAbove(then = null) {
  if (!above.free) { if (then) comeDown(then.spot); return; }
  above.settle = { from: freePose(above.free, above.angle), t0: performance.now(), then };
  above.phase = "settling";
}
function pickFromAbove(sx, sy) {
  if (above?.phase !== "above") return;

  const far = scene.ground(sx, sy, innerWidth, innerHeight, 0);
  const hit = far && sightHit(scene.camera.position.toArray(), [far[0], 0, far[1]]);
  const spot = hit && landingNear(hit[0], hit[1]);
  if (spot) comeDown(spot);
}
function stepAbove() {

  const opts = { scale: above.scale, cut: reducedMotion || underRoof(above.home.x, above.home.z) };
  const back = above.phase === "returning";

  const blackAlready = above.black === true;
  let s = (performance.now() - above.t0) / 1000;
  const due = s >= OVERVIEW.rise; // the real time since the press has reached the rise's length
  if (opts.cut && above.phase !== "above") s = cutClock(s, { back, black: blackAlready });
  let v, riseDone = false;
  if (above.phase === "rising") { v = transitionAt(s, above.home, above.angle, opts); riseDone = v.done; }
  else if (above.phase === "above") v = above.free ? { ...freePose(above.free, above.angle), fade: 0 } : { ...orbitPose(above.angle, above.scale, above.centre, above.aim), zoom: OVERVIEW.zoom, fade: 0 };
  else if (above.phase === "settling") {
    const k = reducedMotion ? 1 : (performance.now() - above.settle.t0) / (FREE.settle * 1000);
    v = { ...settleAt(above.settle.from, { ...orbitPose(above.angle, above.scale, above.centre, above.aim), zoom: OVERVIEW.zoom }, k), fade: 0 };
    if (k >= 1) {
      const then = above.settle.then;
      above.settle = null; above.free = null; above.phase = "above";
      if (then) comeDown(then.spot);
    }
  }
  else {
    v = transitionAt(s, above.home, above.angle, { ...opts, back: true });
    if (v.done && !(opts.cut && !blackAlready)) { // a cut that has not yet drawn its black frame waits one more
      if (above.home.landed) walker.place(above.home.x, above.home.z);
      above = null;
      feel.snap(walker.me); // back exactly where the visitor stood, with no glide
      document.body.classList.remove("above");
      $("fade").style.opacity = 0;
      lastNote = null;
      paintAbove();
      return null;
    }
  }
  if (opts.cut && v.fade === 1) above.black = true;
  $("fade").style.opacity = v.fade;
  above.darkest = Math.max(above.darkest ?? 0, v.fade);
  if (riseDone && !(opts.cut && !blackAlready)) above.phase = "above";


  if (above.took === undefined && !back) {
    above.cut = opts.cut;
    above.frames = (above.frames ?? 0) + 1;
    if (due && above.phase !== "above") above.late = (above.late ?? 0) + 1;
  }
  if (above.phase === "above" && above.took === undefined) above.took = performance.now() - above.t0;

  const span = (pose) => Math.hypot(...pose.pos.map((n, i) => n - pose.look[i]));
  const out = above.free && above.phase === "above" ? span(v) : 0, circle = out ? span(orbitPose(above.angle, above.scale, above.centre, above.aim)) : 0;
  return { pos: v.pos, look: v.look, zoom: v.zoom, above: true, clear: out > circle ? circle / out : 1, target: above.free ? above.free.target : above.centre ?? OVERVIEW.centre };
}

if (params.has("above") && entered) {
  const { x, y, z, yaw, pitch } = walker.me;


  const orbit = (params.get("orbit") ?? "").split(",").map(Number), near = Number(params.get("near"));
  above = { phase: "above", t0: performance.now(), home: { x, y, z, yaw, pitch, lens: walkLens }, angle: (Number(params.get("above")) * Math.PI) / 180, scale: (innerWidth < innerHeight ? OVERVIEW.tall : 1) * (near > 0 && near <= 1 ? near : 1), ...(near > 0 && near <= 1 ? { aim: 0 } : {}), ...(orbit.length === 2 && orbit.every(Number.isFinite) ? { centre: orbit } : {}) };
  document.body.classList.add("above");
  paintAbove();
}
$("above").addEventListener("click", () => (above ? comeDown() : riseAbove()));
$("ramp").addEventListener("click", () => {
  openMenu(false);
  if (above) comeDown();
  const b = priestBookmark(RAMP);
  walker.place(b.x, b.z, b.yaw, b.pitch);
  feel.snap(walker.me);
});

for (const b of document.querySelectorAll("#menu [data-place]")) b.addEventListener("click", () => {
  openMenu(false);
  if (above) comeDown();
  const p = viewPose(VANTAGES[Number(b.dataset.place)]);
  walker.place(p.x, p.z, p.yaw, -0.05);
  feel.snap(walker.me);
});
if (params.get("bookmark") === "priest") {
  const b = priestBookmark(RAMP);
  walker.place(b.x, b.z, b.yaw, b.pitch);
}
addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === ABOVE_KEY) (above ? comeDown() : riseAbove());
  else if (e.code === "Escape" && above) comeDown();
  else if (e.code === "Digit0" || e.code === "Numpad0") { if (above?.phase === "above") settleAbove(); else if (!above && !flight) setWalkLens(1); } // back to the circle, or the plain lens
});
$("follow").addEventListener("click", () => (act?.offered ? stepTo(act.next) : startFlight()));
$("back").addEventListener("click", endFlight);
addEventListener("keydown", (e) => { if (e.code === "Escape" && flight) endFlight(); });
function stepFlight() {
  const s = (performance.now() - flight.started) / 1000;
  for (const c of flightCuesBetween(flight.s, s)) {
    if (c.kind === "sneeze") scene.sneeze(c.goat, c.t);
    audio.play(c.id, c.kind === "ripple" ? 0.8 : 0.6);
    if (c.kind === "ripple") { $("heard").hidden = false; $("heard").innerHTML = `<small>${UI[lang].heard}</small>${c.ripple[lang]}`; flight.heard = s; }
  }
  if (flight.heard !== undefined && s - flight.heard > 3.5) $("heard").hidden = true;
  flight.s = s;
  const view = flightAt(s, flight.home);
  $("fade").style.opacity = view.fade;
  if (view.done) { endFlight(); return null; }
  return { ...view, s };
}

const resize = () => { scene.resize(innerWidth, innerHeight); setWalkLens(walkLens); };
addEventListener("resize", resize);
resize();

const LOOK = 600; // ms: notes are scheduled this far ahead so their rhythm is not ragged
let last = performance.now(), lastT = now(), musicT = lastT + LOOK, callT = lastT, frames = 0, world = null, heard = null, lostFade = false;
const cost = { n: 0, all: 0, world: 0, scene: 0, rest: 0 }; // ms per frame, summed: profile.js reads where the frame's own time goes
function frame(ms) {
  const began = performance.now();
  scene.hold(!entered && filesArriving());
  if (!entered && scene.ready() && !$("enter").classList.contains("ready")) $("enter").classList.add("ready"); // compiled and peopled: the bar has done its work
  if (entering && scene.ready()) enter(); // pressed early: the Mount is ready now, so in
  if (scene.lost()) { // the graphics context is away (a driver reset, a laptop woken): the calm black, and nothing drawn
    lostFade = true;
    $("fade").style.opacity = "1";
    last = ms; frame.prev = ms;
    requestAnimationFrame(frame);
    return;
  }
  if (lostFade) { lostFade = false; $("fade").style.opacity = flight ? "1" : "0"; } // the context is back: the black lifts


  const dt = frozen ? 0 : Math.min(0.1, (ms - last) / 1000);

  const step = frozen ? 0 : Math.min(0.25, (ms - (frame.prev ?? ms)) / 1000);
  last = ms;

  const steered = stick.id !== null ? steer(stick.x, stick.y) : null;
  let forward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) + (steered ? steered.forward : -stick.y);
  const right = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
  const scripted = bench?.frame(ms, frames, entered);
  if (scripted) { forward = scripted.forward; }

  if (arriving && (MOVE_KEYS.some((k) => keys.has(k)) || stick.id !== null || keys.has("Escape"))) endArrival();

  if (target && (forward || right || steered?.turn || flight || above || !entered || arriving)) target = null;
  if (target) {
    const dx = target.x - walker.me.x, dz = target.z - walker.me.z, d = Math.hypot(dx, dz);
    if (d < 0.7 || performance.now() - target.t0 > 60000) target = null;
    else {
      const want = Math.atan2(-dx, -dz);
      const diff = Math.atan2(Math.sin(want - walker.me.yaw), Math.cos(want - walker.me.yaw));
      walker.me.yaw += Math.max(-3 * dt, Math.min(3 * dt, diff));
      forward = Math.abs(diff) < 1 ? 1 : 0;


      target.clock = (target.clock ?? 0) + step;
      if (target.clock > 1.5) {
        target.clock = 0;
        if (Math.hypot(walker.me.x - target.from[0], walker.me.z - target.from[1]) < 0.4) target = null; // a wall
        else target.from = [walker.me.x, walker.me.z];
      }
    }
  }


  const turn = (keys.has("ArrowLeft") ? 1 : 0) - (keys.has("ArrowRight") ? 1 : 0) + (scripted?.turn ?? 0) / ME.turn;
  if (turn && !flight && !above && !arriving) walker.look(turn * dt * ME.turn, 0);
  if (steered?.turn && entered && !flight && !above && !arriving) walker.look(steered.turn * dt, 0); // sideways on the stick turns

  const lensKey = (keys.has("Equal") || keys.has("NumpadAdd") ? 1 : 0) - (keys.has("Minus") || keys.has("NumpadSubtract") ? 1 : 0);
  if (lensKey && entered && !flight && !above && !arriving) setWalkLens(walkLens * Math.exp(lensKey * dt * 1.4));
  if (above?.phase === "above" && !flight) steerAbove(dt);



  const push = Math.abs(stick.y); // only up and down walk, so only they hurry
  stick.hurry = stick.id !== null && hurryFromStick(push, stick.hurry);
  let walkF = Math.max(-1, Math.min(1, forward)), walkR = Math.max(-1, Math.min(1, right));
  if (stick.hurry && push > 0) { const m = Math.hypot(walkF, walkR) || 1; walkF /= m; walkR /= m; }
  if (entered && !flight && !above && !arriving) walker.step(step, { forward: walkF, right: walkR }, stick.hurry || keys.has("ShiftLeft") || keys.has("ShiftRight"));
  frame.prev = ms;
  const t = now();
  const w0 = performance.now();
  world = worldAt(t);
  cost.world += performance.now() - w0;

  for (const s of t - lastT < 10000 ? soundsBetween(lastT, t) : []) {
    if (s.id === "song") continue; // the song is the music's now (it comes from the same windows, in phrases)
    const p = world.people[s.who];
    const d = p ? Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z) : 0;
    audio.play(s.id, Math.max(0.15, 1 - d / 140), p ? [p.pos[0], p.pos[1] + 1.6, p.pos[2]] : null);
  }

  const fresh = world.gateOpenedAt !== null && t - world.gateOpenedAt >= OFFER.after && t - world.gateOpenedAt < OFFER.for;
  if (fresh && entered && !flight && offered === null && world.gateOpenedAt !== declined) offered = world.gateOpenedAt;
  if (!fresh && offered !== null) offered = null;
  if (act?.next && t - act.from >= offerAfter(act.id) * 1000) act.offered = true;
  $("follow").hidden = (offered === null && !act?.offered) || Boolean(flight) || Boolean(above); // an offer that comes while the visitor is above waits for them below
  const offer = act?.offered ? `${UI[lang].next}: ${ACT[lang][act.next.act]}` : UI[lang].follow;
  if ($("follow").textContent !== offer) $("follow").textContent = offer;
  let glide = null;
  if (arriving && !flight && !above) {
    const pose = arrivalPose((ms - arrivalT0) / (ARRIVAL_SECONDS * 1000), walker.me, arrivalFrom);
    if (pose.done) endArrival();
    else glide = { pos: pose.pos, look: pose.look, zoom: walkLens, arrival: true };
  }
  const view = flight ? stepFlight() : above ? stepAbove() : glide;
  const eye = view ? walker.me : feel.step(dt, walker.me);
  if (feelLog && !view) feelLog.push([ms, eye.x, eye.y, eye.z, eye.yaw, eye.pitch, walker.me.x, walker.me.z, walker.me.yaw]);
  const s0 = performance.now();
  scene.update(world, eye, dt, frozen ? (t / 1000) % 1000 : ms / 1000, view);
  cost.scene += performance.now() - s0;
  bench?.afterRender();
  aliveProbe?.afterRender(ms);

  audio.listen(walker.me);
  if (!heard || ms - heard.at > 250) {


    heard = { at: ms, scape: soundscapeAt(world, walker.me) };
    audio.hear(heard.scape, ms / 1000);
    audio.emitters(emittersAt(world, walker.me, { radius: scene.rings().seen }));
    for (const c of t - callT < 10000 ? callsBetween(callT, t, world, walker.me) : []) audio.play(c.id, c.level, c.pos);
    callT = t;
    for (const n of t + LOOK - musicT < 10000 ? musicBetween(musicT, t + LOOK, world, walker.me) : []) audio.note(n, (n.t - t) / 1000);
    musicT = t + LOOK;
  }
  lastT = t;
  audio.duck(flight ? 0.15 : above ? 0.5 : 1);
  audio.tick(dt, entered && !flight && !above ? walker.me.speed : 0);
  if (frames % 15 === 0) paintClock(world);
  if (!entered && frames % 15 === 0) $("live").innerHTML = liveText(world, lang);
  showSpeech(world);
  showNote(world);
  frames += 1;
  cost.n += 1; cost.all += performance.now() - began;
  if (stats) stats.tick(performance.now());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


function inView() {
  if (!world) return 0;
  let n = 0;
  for (const p of Object.values(world.people)) {
    if (!p.visible || Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z) > 40) continue;
    const s = scene.project([p.pos[0], p.pos[1] + 1.7, p.pos[2]], innerWidth, innerHeight);
    if (s && s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight) n += 1;
  }
  return n;
}






function aliveRegions() {
  const w = innerWidth, h = innerHeight, R = 34;
  const at = (pos, r = R) => {
    const p = scene.project(pos, w, h);
    return p && p.x > r && p.x < w - r && p.y > r && p.y < h - r ? { x: Math.round(p.x - r), y: Math.round(p.y - r), width: 2 * r, height: 2 * r } : null;
  };
  const flames = scene.life?.litFlames() ?? [];
  const bit = (list) => list.filter(Boolean);
  return {
    fire: bit(flames.map((f) => at([f[0], f[1] + 0.12, f[2]], 22))),
    smoke: bit(flames.map((f) => at([f[0], f[1] + 1, f[2]], 30))),
    cloth: bit(COURTYARD.dressing.filter((d) => d.prop === "banner").map((d) => at([d.at[0], F + 2.3, d.at[1]], 40))),

    sky: [{ x: Math.round(w * 0.58), y: 90, width: Math.round(w * 0.36), height: Math.round(h * 0.34) }],

    control: [{ x: Math.round(w * 0.05), y: Math.round(h * 0.3), width: 80, height: 80 }],
  };
}


window.__temple = {
  get frames() { return frames; },
  state: () => ({
    t: world?.t, shift, x: walker.me.x, y: walker.me.y, z: walker.me.z, yaw: walker.me.yaw, entered, dir: document.documentElement.dir,
    visible: world ? Object.values(world.people).filter((p) => p.visible).length : 0,
    moving: world ? Object.values(world.people).filter((p) => p.visible && p.moving).length : 0,
    routines: world?.routines.map((r) => r.id) ?? [], bubbles: [...bubbles.keys()], note: lastNote,
    flight: flight ? Number(flight.s.toFixed(1)) : null, above: above?.phase ?? null, lens: Number(walkLens.toFixed(3)), fov: Number(scene.camera.fov.toFixed(2)), free: above?.free ? { tilt: Number(above.free.tilt.toFixed(3)), dist: Number(above.free.dist.toFixed(1)), lens: Number(above.free.lens.toFixed(3)), target: above.free.target.map((v) => Number(v.toFixed(1))) } : null, aboveTook: above?.took ?? null, darkest: above?.darkest ?? 0, rise: above ? { scheduled: OVERVIEW.rise * 1000, cut: above.cut ?? null, phase: above.phase, frames: above.frames ?? 0, late: above.late ?? 0, darkest: above.darkest ?? 0, took: above.took ?? null } : null, fade: Number($("fade").style.opacity || 0), clock: now(), offered: offered !== null, camera: scene.camera.position.toArray().map((v) => Number(v.toFixed(2))), shabbat: world?.calendar.shabbat, audio: audio.state, muted: audio.muted, spoken: audio.spoken, walking: target !== null, pinned: pinned?.note.id ?? null, loudness: Number(audio.level.toFixed(4)), sound: heard?.scape.summary ?? null,
    draws: scene.info().calls, triangles: scene.info().triangles, inView: inView(), figures: scene.figures(), lost: scene.lost(), emitters: audio.emitterReport(), life: scene.life ? { ...scene.life.amounts(), shown: scene.life.shown() } : null, reducedMotion,
  }),
  tier: () => scene.tier().name,

  governor: () => ({ name: scene.tier().name, steps: scene.tier().steps.map((s) => { const v = (x) => (typeof x === "number" ? +x.toFixed(3) : typeof x === "object" ? JSON.stringify(x) : x); return `${s.what} ${v(s.from)}→${v(s.to)}`; }) }),

  probe: (id) => audio.probe(id),
  figureProbe: () => scene.figureProbe(),

  lodLog: () => scene.lodLog(),

  ready: () => scene.ready(),
  cost: () => { const k = Math.max(1, cost.n), r = { frames: cost.n, all: cost.all / k, world: cost.world / k, scene: cost.scene / k, render: scene.renderMs() / k }; Object.assign(cost, { n: 0, all: 0, world: 0, scene: 0 }); return r; }, // profile.js: ms per frame since the last call
  draw: (on) => scene.setDrawing(on), // profile.js only: false skips the drawing to time the rest of the frame
  figureList: () => scene.figureList(),
  census: () => scene.census(),
  drawShare: () => scene.drawShare(),
  place: (x, z, yaw) => { walker.place(x, z, yaw); feel.snap(walker.me); },

  project: (pos) => scene.project(pos, innerWidth, innerHeight),

  floorSample: (points) => scene.read(points.map((p) => scene.project(p, innerWidth, innerHeight))),

  frameMean: (n) => scene.frameMean(n),

  stats: () => scene.stats(),
  alive: aliveRegions,

  feelLog: () => feelLog,

  personOnScreen: () => {
    let best = null;
    for (const p of Object.values(world?.people ?? {})) {
      const d = Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z);
      if (!p.visible || p.moving || d > 25 || (best && d > best.d)) continue; // someone standing: a walker has moved on by the time the tap lands
      const s = scene.project([p.pos[0], p.pos[1] + 1, p.pos[2]], innerWidth, innerHeight);
      if (s && s.x > 40 && s.x < innerWidth - 40 && s.y > 80 && s.y < innerHeight - 160) best = { id: p.id, d, x: s.x, y: s.y };
    }
    return best;
  },
};
