// Boot: the world runs on Jerusalem's clock; the visitor walks through it. Nothing here decides what happens on the
// Mount — world/world.js does — this file only shows it: the scene, speech above heads, notes about the place, sound.
import { createWorldScene } from "./scene/world-scene.js";
import { createWalker, hurryFromStick, stickAxes, lookDrag } from "./controls.js";
import { arrivalPose, ARRIVAL_SECONDS } from "./scene/arrival.js";
import { OVERVIEW, orbitPose, openingAngle, transitionAt, cutClock, landingNear, sightHit } from "./scene/overview-camera.js";
import { floorY, underRoof } from "./world/places.js";
import { createAudio } from "./audio.js";
import { worldAt, soundsBetween, arrivalAt } from "./world/world.js";
import { soundscapeAt, callsBetween, musicBetween, emittersAt } from "./world/soundscape.js";
import { notesAt, NOTES } from "./world/notes.js";
import { flightAt, flightCuesBetween, OFFER, FLIGHT } from "./world/jericho.js";
import { CAST } from "./world/cast.js";
import { UI, clockText } from "./ui-text.js";
import { F, ALTAR, RAMP, HEICHAL, LAVER } from "./world/places.js";
import { priestBookmark } from "./world/bookmarks.js";
import { STANDARD } from "./world/units.js";
import { EYE, ME } from "./controls.js";
import { createCameraFeel } from "./scene/camera-feel.js";
import { COURTYARD } from "./scene/courtyard.js";
import { EMITTERS } from "./world/emitters.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
// Always now. `?at=<ISO instant>` exists for tests and screenshots only and is never offered in the page.
const at = params.get("at") ? Date.parse(params.get("at")) : NaN;
const offset = Number.isFinite(at) ? at - Date.now() : 0;
const frozen = params.has("still");
if (params.has("clean")) document.body.classList.add("clean"); // tests and screenshots only: no chrome, so a still is the picture
// The shared moment trusts the device clock, unless the server's own (its Date header) says the device is well off.
let skew = 0;
const now = () => (frozen ? at : Date.now() + offset + skew);
if (!params.has("at")) fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => { const s = Date.parse(r.headers.get("date")) - Date.now(); if (Math.abs(s) > 5000) skew = s; }).catch(() => {});
const lowPower = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 600;
let lang = params.get("lang") === "en" ? "en" : "he";
// `?stats=1` (fidelity spike): a small readout of frame rate and draw cost, for judging a real phone.
const stats = params.has("stats") ? (() => {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:99;direction:ltr;text-align:left;unicode-bidi:isolate;font:11px/1.35 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.62);padding:5px 7px;border-radius:6px;pointer-events:none;white-space:pre";
  document.body.append(el);
  let t0 = performance.now(), n = 0, worst = 0, last = t0, shown = "";
  const win = [];
  return { tick(t) {
    n += 1; worst = Math.max(worst, t - last); last = t;
    if (t - t0 < 1000) return;
    const fps = (n * 1000) / (t - t0);
    win.push(fps); if (win.length > 10) win.shift();
    const info = scene.info();
    shown = `${fps.toFixed(0)} fps (min ${Math.min(...win).toFixed(0)} of last ${win.length} s)  worst frame ${worst.toFixed(0)} ms\n${info.calls} draws  ${(info.triangles / 1000).toFixed(0)}k tris  tier ${scene.tier().name}  px ${Math.min(devicePixelRatio, scene.tier().settings.pixelRatioMax)}\n${innerWidth}x${innerHeight}  ${[...params.keys()].filter((k) => ["stone", "walls", "hero", "ao"].includes(k)).join("+") || "plain"}`;
    el.textContent = shown; t0 = t; n = 0; worst = 0;
  } };
})() : null;
let lastNote = null;
// `?bench=1`: a measured, scripted two-minute walk that posts its numbers to the LAN bench server (scene/bench.js). Tests only.
const benchPromise = params.has("bench") ? import("./scene/bench.js") : null;

const layout = await (await fetch("./content/layout.json")).json();
const canvas = $("stage");
const scene = createWorldScene(canvas, layout, { F, TOP: ALTAR.top, ALTAR: [ALTAR.x, ALTAR.top, ALTAR.z], RAMP, LAVER, HEICHAL }, CAST, { lowPower });
const reconstruct = scene.reconstruction;
// The arrival screen is skipped for a pinned instant (tests and screenshots) or when asked to enter directly.
let entered = params.has("at") || params.has("enter");
if (entered) document.body.classList.add("in");
let above = null; // the view from above, while it is on: { phase, t0, home, angle, scale } (see riseAbove)
const audio = createAudio();
// The eye follows the walker smoothly (camera-feel.js); the walker stays the truth for collision, sound, notes and tests.
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const feel = createCameraFeel({ calm: reducedMotion });
const feelLog = params.has("feelLog") ? [] : null; // tests only: the eye's own frame-to-frame record, for the judder metric
// `?alive=1`: the scene's own motion in fixed screen regions, for `bench.js --alive` (scene/bench.js). Tests only.
const aliveProbe = params.has("alive") ? (await import("./scene/bench.js")).createAliveProbe({ canvas: $("stage"), regions: () => aliveRegions() }) : null;
const bench = benchPromise ? (await benchPromise).createBench({ params, canvas, scene, state: () => ({ t: world?.t ?? now(), people: world ? Object.values(world.people).filter((p) => p.visible).length : null }) }) : null;
const spawn = (params.get("pos") ?? "").split(",").map(Number);
// Arrive facing whatever is going on now (or where a test asks).
const walker = createWalker(spawn.length >= 2 && spawn.every(Number.isFinite) ? { x: spawn[0], z: spawn[1], yaw: spawn[2] ?? Math.PI / 2, ...(Number.isFinite(spawn[3]) ? { pitch: spawn[3] } : {}) } : arrivalAt(now()), { gateOpen: () => (world?.env.gate ?? 0) > 0.6 });

// Text.
function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  $("lang").textContent = UI[lang].lang;
  for (const el of document.querySelectorAll("[data-he]")) el.textContent = el.dataset[lang];
  lastNote = null;
  $("follow").textContent = UI[lang].follow;
  $("back").textContent = UI[lang].back;
  paintAbove();
  $("stage").setAttribute("aria-label", UI[lang].canvas);
  $("note").setAttribute("aria-label", UI[lang].noteRegion);
  paintSound();
  paintReconstruction();
}
setLang(lang);
// `?view=reconstruction` exists for tests and screenshots only, like `?at=`; the visitor finds the view on the arrival
// screen and with I. Nothing is remembered between visits.
if (params.get("view") === "reconstruction") reconstruct.set(true);
paintReconstruction();

// Quiet mode: a setting, remembered on this device.
const remembered = (() => { try { return localStorage.getItem("temple.sound"); } catch { return null; } })();
audio.mute(remembered === "off");
function paintSound() {
  $("sound").setAttribute("aria-pressed", String(!audio.muted));
  $("sound").setAttribute("aria-label", audio.muted ? UI[lang].soundOff : UI[lang].soundOn);
}
$("sound").addEventListener("click", () => {
  audio.mute(!audio.muted);
  try { localStorage.setItem("temple.sound", audio.muted ? "off" : "on"); } catch { /* private window: it stays for this visit */ }
  paintSound();
  audio.start();
});
paintSound();

// The reconstruction view: a material override that marks what is inferred, not what the sources state (scene/world-scene.js).
// It is off by default and changes appearance only. Its control sits on the arrival screen and I toggles it anywhere: a
// permanent button in the frame would make the Mount with the view off different from the Mount as it was.
function captionText() {
  const a = STANDARD.authority;
  // A name is never broken across lines: the caption wraps between words of the sentence, not inside "The Temple Institute".
  const tight = (s) => s.replace(/ /g, "\u00a0");
  // The other language's name is a left-to-right run inside a right-to-left line; the isolates keep its brackets and its
  // full stop in their own order, so Hebrew does not read ".(The Temple Institute)".
  return lang === "he"
    ? `${UI.he.reconstructCaption} ${tight(a.nameHe)} \u2066(${tight(a.name)}).\u2069`
    : `${UI.en.reconstructCaption} ${tight(a.name)} (${a.nameHe}).`;
}
function paintReconstruction() {
  const on = reconstruct.on();
  $("reconstruct").setAttribute("aria-pressed", String(on));
  $("reconstruct").textContent = UI[lang].reconstruct;
  $("reconstruct").setAttribute("aria-label", UI[lang].reconstructLabel);
  $("reconstruct-hint").textContent = UI[lang].reconstructHint;
  $("reconstruct-text").textContent = captionText();
  $("reconstruct-off").setAttribute("aria-label", UI[lang].reconstructOff);
  $("reconstruct-note").hidden = !on || !entered;
}
function toggleReconstruction() { reconstruct.toggle(); paintReconstruction(); }
$("reconstruct").addEventListener("click", toggleReconstruction);
$("reconstruct-off").addEventListener("click", toggleReconstruction);
addEventListener("keydown", (e) => { if (e.code === "KeyI" && !e.metaKey && !e.ctrlKey && !e.altKey) toggleReconstruction(); });

// Arrival. The glide is the eye only: the walker stays where this hour places them, and the glide ends on those eyes.
let arriving = false, arrivalT0 = 0;
const MOVE_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
function startArrival() {
  if (reducedMotion || params.has("still") || params.has("at") || params.has("enter")) return;
  arriving = true;
  arrivalT0 = performance.now();
  $("skip").hidden = false;
}
function endArrival() {
  if (!arriving) return;
  arriving = false;
  $("skip").hidden = true;
  feel.snap(walker.me);
  lastNote = null;
}
$("enter").hidden = entered;
if (entered) scene.settleTier();
$("go").addEventListener("click", () => {
  entered = true;
  document.body.classList.add("in");
  $("enter").hidden = true;
  audio.start();
  ensureVoices();
  scene.settleTier();
  startArrival();
  paintReconstruction();
  paintAbove();
});
$("skip").addEventListener("click", endArrival);
$("lang").addEventListener("click", () => setLang(lang === "he" ? "en" : "he"));
// On a phone the note starts folded to one line, so the view stays clear; tap it to read.
let folded = matchMedia("(max-width: 520px), (max-height: 500px)").matches;
const fold = (v) => { folded = v; $("note").classList.toggle("folded", folded); $("note-fold").textContent = folded ? "▴" : "▾"; };
fold(folded);
$("note").querySelector("header").addEventListener("click", () => fold(!folded));

// Input: keys, mouse drag, a touch stick, touch drag.
const keys = new Set();
addEventListener("keydown", (e) => { if (!e.target.closest?.("button")) keys.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); });
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
const stick = { id: null, x: 0, y: 0, hurry: false };
const looks = new Map();
canvas.addEventListener("pointerdown", (e) => { looks.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() }); canvas.setPointerCapture?.(e.pointerId); audio.start(); });
canvas.addEventListener("pointermove", (e) => {
  const p = looks.get(e.pointerId);
  if (!p || flight || looks.size > 1) return; // a second finger does not spin the view
  if (above) { // from above a drag turns the view around the Mount
    if (above.phase === "above") above.angle -= (e.clientX - p.x) * 0.006;
    p.x = e.clientX; p.y = e.clientY;
    return;
  }
  if (arriving) return; // the glide has the eye until it is skipped
  // A tap that has not yet left its slop is not a look, so lifting it does not nudge the court.
  if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) return;
  const drag = lookDrag(e.clientX - p.x, e.clientY - p.y, coarse);
  walker.look(drag.yaw, drag.pitch);
  p.x = e.clientX; p.y = e.clientY;
});
addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener("gesturestart", (e) => e.preventDefault());
const endLook = (e) => {
  const p = looks.get(e.pointerId);
  looks.delete(e.pointerId);
  // A tap (barely moved, quickly lifted) reads a person or a place, or on a desktop walks to the spot.
  if (e.type === "pointerup" && p && !flight && entered && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8 && performance.now() - p.t0 < 450) (above ? pickFromAbove : tap)(e.clientX, e.clientY);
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

// Tap or click: a person gives the note of where they stand and what they are doing. The ground, on a phone or a
// desktop, is a place to walk to (the note follows on arrival).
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

// Spoken lines: clips made at authoring time (scripts/voices.js). The manifest waits until Enter (or a pinned instant,
// which is already inside), so a first visit does not fetch the clips' list before the visitor has chosen to come in.
let voiceLines = {}, voicesAsked = false;
function ensureVoices() {
  if (voicesAsked) return;
  voicesAsked = true;
  fetch("./content/voices.json").then((r) => (r.ok ? r.json() : null)).then((m) => { voiceLines = m?.lines ?? {}; }).catch(() => {});
}
if (entered) ensureVoices();
const idHash = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7) / 97; // a fixed little variety per speaker

// Speech bubbles, pooled.
const bubbles = new Map();
function showSpeech(w) {
  const seen = new Set();
  if (flight || above) { for (const b of bubbles.values()) b.remove(); bubbles.clear(); return; } // only what is said where the visitor stands
  const rings = scene.rings();
  for (const p of Object.values(w.people)) {
    if (!p.say || !p.visible) continue;
    const d = Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z);
    // A line is read and, when a clip exists, decoded out to 40 m, and never past the draw distance. The barkai call is
    // heard from across the court, so the near ring (a rig's full detail) is not what decides whether it is voiced.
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
    // Voiced once as the line shows, from where the speaker stands, unless quiet mode is on. The bubble's own lifetime is the
    // bound: it is removed below as soon as the line ends. A visitor who turns the sound on while a line is up hears it — the
    // old 6 s wall-clock guard meant that on a slow first load the line was already stale before the audio could start, and
    // nothing could ever retry it.
    if (!b.spoken && voiceLines[p.say.he] && audio.state === "running") {
      b.spoken = true;
      audio.speak(`./content/${voiceLines[p.say.he]}`, { pos: [p.pos[0], p.pos[1] + 1.6, p.pos[2]], level: Math.max(0.2, 1 - d / 45), rate: 0.94 + 0.12 * idHash(p.id) });
    }
    // Written only when they change: setting the same text each frame still costs the page a relayout.
    const gloss = p.say.gloss[lang], dir = lang === "he" ? "rtl" : "ltr";
    if (b.firstChild.textContent !== p.say.he) b.firstChild.textContent = p.say.he;
    if (b.lastChild.textContent !== gloss) b.lastChild.textContent = gloss;
    if (b.lastChild.dir !== dir) b.lastChild.dir = dir;
    const scale = Math.max(0.55, Math.min(1, 14 / Math.max(d, 1)));
    b.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    seen.add(p.id);
  }
  for (const [id, b] of bubbles) if (!seen.has(id)) { b.remove(); bubbles.delete(id); }
}

// The note about where you stand.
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
}

// The Jericho flight: offered for a while after the great gate opens, never forced. The world keeps running; only the
// camera flies, and it comes back to exactly where the visitor stood.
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
  $("reconstruct-note").hidden = true;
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
  paintReconstruction();
}

// The view from above (spec 011, scene/overview-camera.js): the visitor rises from where they stand to a circle over the
// whole Mount, turns it by dragging, and comes down where they stood, or on a spot they pick. The world keeps running; only
// the camera leaves. `above` is the visitor's own view, like where they stand: nothing of the world depends on it.
const ABOVE_KEY = "KeyV";
function paintAbove() {
  const b = $("above");
  b.hidden = !entered;
  b.textContent = UI[lang][above ? "down" : "above"];
  b.setAttribute("aria-pressed", String(Boolean(above)));
}
function riseAbove() {
  if (above || flight || !entered) return;
  const { x, y, z, yaw, pitch } = walker.me;
  above = { phase: "rising", t0: performance.now(), home: { x, y, z, yaw, pitch }, angle: openingAngle(x, z), scale: innerWidth < innerHeight ? OVERVIEW.tall : 1 };
  keys.clear(); endStick();
  target = null; pinned = null; lastNote = null;
  document.body.classList.add("above");
  paintAbove();
}
/** Come down: to where the visitor stood, or to `spot` ([x, z]) if they picked one. */
function comeDown(spot = null) {
  if (!above || above.phase === "returning") return;
  // Turned back in the middle of the rise: the return starts from the same point of the path.
  const into = above.phase === "rising" ? Math.min(OVERVIEW.rise, (performance.now() - above.t0) / 1000) : OVERVIEW.rise;
  if (spot && above.phase === "above") above.home = { ...above.home, x: spot[0], z: spot[1], y: floorY(spot[0], spot[1]) + EYE, landed: true };
  above.phase = "returning";
  above.black = false; // the way down owes its own fully dark frame, even if the rise already drew one
  above.t0 = performance.now() - (OVERVIEW.rise - into) * 1000;
}
function pickFromAbove(sx, sy) {
  if (above?.phase !== "above") return;
  // Where the line of sight through the tap first meets a roof or a floor (not the ground it would reach behind a building).
  const far = scene.ground(sx, sy, innerWidth, innerHeight, 0);
  const hit = far && sightHit(scene.camera.position.toArray(), [far[0], 0, far[1]]);
  const spot = hit && landingNear(hit[0], hit[1]);
  if (spot) comeDown(spot);
}
function stepAbove() {
  // With reduced motion the low part of the rise is never flown, from anywhere: the dark, then the view already high.
  const opts = { scale: above.scale, cut: reducedMotion || underRoof(above.home.x, above.home.z) };
  const back = above.phase === "returning";
  // cutClock holds the fully dark instant until a fade-1 frame is painted (overview-camera.js).
  const blackAlready = above.black === true;
  let s = (performance.now() - above.t0) / 1000;
  const due = s >= OVERVIEW.rise; // the real time since the press has reached the rise's length
  if (opts.cut && above.phase !== "above") s = cutClock(s, { back, black: blackAlready });
  let v, riseDone = false;
  if (above.phase === "rising") { v = transitionAt(s, above.home, above.angle, opts); riseDone = v.done; }
  else if (above.phase === "above") v = { ...orbitPose(above.angle, above.scale, above.centre, above.aim), zoom: OVERVIEW.zoom, fade: 0 };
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
  // The rise's own record, for the tests (spec 020): how many frames it took, and on how many of them it was already
  // due and still not there. Counting stops on the arrival frame.
  if (above.took === undefined && !back) {
    above.cut = opts.cut;
    above.frames = (above.frames ?? 0) + 1;
    if (due && above.phase !== "above") above.late = (above.late ?? 0) + 1;
  }
  if (above.phase === "above" && above.took === undefined) above.took = performance.now() - above.t0;
  return { pos: v.pos, look: v.look, zoom: v.zoom, above: true, target: above.centre ?? OVERVIEW.centre };
}
// Tests and screenshots only (`?above=<angle in degrees>`): open already above, at a fixed angle, so a still is the same every time.
if (params.has("above") && entered) {
  const { x, y, z, yaw, pitch } = walker.me;
  // `&orbit=x,z` moves the circle's middle, to look at the city beyond the Mount, and `&near=s` shrinks the circle to
  // that share of its size and looks at the middle itself, to look at one gate (scripts/views.js); stills only.
  const orbit = (params.get("orbit") ?? "").split(",").map(Number), near = Number(params.get("near"));
  above = { phase: "above", t0: performance.now(), home: { x, y, z, yaw, pitch }, angle: (Number(params.get("above")) * Math.PI) / 180, scale: (innerWidth < innerHeight ? OVERVIEW.tall : 1) * (near > 0 && near <= 1 ? near : 1), ...(near > 0 && near <= 1 ? { aim: 0 } : {}), ...(orbit.length === 2 && orbit.every(Number.isFinite) ? { centre: orbit } : {}) };
  document.body.classList.add("above");
  paintAbove();
}
$("above").addEventListener("click", () => (above ? comeDown() : riseAbove()));
$("ramp").addEventListener("click", () => {
  if (above) comeDown();
  const b = priestBookmark(RAMP);
  walker.place(b.x, b.z, b.yaw, b.pitch);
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
});
$("follow").addEventListener("click", startFlight);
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

const resize = () => scene.resize(innerWidth, innerHeight);
addEventListener("resize", resize);
resize();

const LOOK = 600; // ms: notes are scheduled this far ahead so their rhythm is not ragged
let last = performance.now(), lastT = now(), musicT = lastT + LOOK, callT = lastT, frames = 0, world = null, heard = null, lostFade = false;
const cost = { n: 0, all: 0, world: 0, scene: 0, rest: 0 }; // ms per frame, summed: profile.js reads where the frame's own time goes
function frame(ms) {
  const began = performance.now();
  if (!entered) {
    const p = scene.progress();
    $("load-bar").style.width = `${Math.round(p * 100)}%`;
    $("load").setAttribute("aria-valuenow", String(Math.round(p * 100)));
  }
  if ($("go").disabled && scene.ready()) $("go").disabled = false; // compiled and peopled: the Mount can be entered
  if (scene.lost()) { // the graphics context is away (a driver reset, a laptop woken): the calm black, and nothing drawn
    lostFade = true;
    $("fade").style.opacity = "1";
    last = ms; frame.prev = ms;
    requestAnimationFrame(frame);
    return;
  }
  if (lostFade) { lostFade = false; $("fade").style.opacity = flight ? "1" : "0"; } // the context is back: the black lifts
  // A still (`?still=1`) pins the instant, and with it the frame's own step: with `dt` 0 nothing integrates — no walk phase
  // advances, no blend weight moves — so two frames of one instant are identical, which is what a reproducible capture needs.
  const dt = frozen ? 0 : Math.min(0.1, (ms - last) / 1000);
  // The body's own step, capped so a stall never throws the visitor across a court; zero in a still, like `dt`.
  const step = frozen ? 0 : Math.min(0.25, (ms - (frame.prev ?? ms)) / 1000);
  last = ms;
  let forward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - stick.y;
  const right = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0) + stick.x;
  const scripted = bench?.frame(ms, frames, entered);
  if (scripted) { forward = scripted.forward; }
  // A movement key, the stick or Escape ends the glide on this same frame, so the step below is a real step.
  if (arriving && (MOVE_KEYS.some((k) => keys.has(k)) || stick.id !== null || keys.has("Escape"))) endArrival();
  // Walking to a clicked spot: turn toward it and go; any key or the stick takes over, and a wall ends it.
  if (target && (forward || right || flight || above || !entered || arriving)) target = null;
  if (target) {
    const dx = target.x - walker.me.x, dz = target.z - walker.me.z, d = Math.hypot(dx, dz);
    if (d < 0.7 || performance.now() - target.t0 > 60000) target = null;
    else {
      const want = Math.atan2(-dx, -dz);
      const diff = Math.atan2(Math.sin(want - walker.me.yaw), Math.cos(want - walker.me.yaw));
      walker.me.yaw += Math.max(-3 * dt, Math.min(3 * dt, diff));
      forward = Math.abs(diff) < 1 ? 1 : 0;
      // Every 1.5 s of the walker's own time (not the wall clock: a renderer that manages a frame a second holds one step in
      // 1.5 s, and a normal walk would read as a wall): still getting somewhere?
      target.clock = (target.clock ?? 0) + step;
      if (target.clock > 1.5) {
        target.clock = 0;
        if (Math.hypot(walker.me.x - target.from[0], walker.me.z - target.from[1]) < 0.4) target = null; // a wall
        else target.from = [walker.me.x, walker.me.z];
      }
    }
  }
  // Turning is a rate, not a ramp: the view follows the input at once (ME.turn rad/s). The stroll to a clicked spot turns
  // more slowly, because there the visitor is asking the place to carry them rather than turning their own head.
  const turn = (keys.has("ArrowLeft") ? 1 : 0) - (keys.has("ArrowRight") ? 1 : 0) + (scripted?.turn ?? 0) / ME.turn;
  if (turn && !flight && !above && !arriving) walker.look(turn * dt * ME.turn, 0);
  // Walking keeps real pace even when frames are slow (capped, so a stall never throws the visitor across a court).
  // A full push of the touch stick hurries (controls.js hurryFromStick); the push is then taken at full length, so the pace
  // does not dip at the threshold.
  const push = Math.hypot(stick.x, stick.y);
  stick.hurry = stick.id !== null && hurryFromStick(push, stick.hurry);
  let walkF = Math.max(-1, Math.min(1, forward)), walkR = Math.max(-1, Math.min(1, right));
  if (stick.hurry && push > 0) { const m = Math.hypot(walkF, walkR) || 1; walkF /= m; walkR /= m; }
  if (entered && !flight && !above && !arriving) walker.step(step, { forward: walkF, right: walkR }, stick.hurry || keys.has("ShiftLeft") || keys.has("ShiftRight"));
  frame.prev = ms;
  const t = now();
  const w0 = performance.now();
  world = worldAt(t);
  cost.world += performance.now() - w0;
  // After a hidden tab or a stall, what fell due meanwhile is not all played at once.
  for (const s of t - lastT < 10000 ? soundsBetween(lastT, t) : []) {
    if (s.id === "song") continue; // the song is the music's now (it comes from the same windows, in phrases)
    const p = world.people[s.who];
    const d = p ? Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z) : 0;
    audio.play(s.id, Math.max(0.15, 1 - d / 140), p ? [p.pos[0], p.pos[1] + 1.6, p.pos[2]] : null);
  }
  // Offer the flight while the gate's sound is fresh, once per opening.
  const fresh = world.gateOpenedAt !== null && t - world.gateOpenedAt >= OFFER.after && t - world.gateOpenedAt < OFFER.for;
  if (fresh && entered && !flight && offered === null && world.gateOpenedAt !== declined) offered = world.gateOpenedAt;
  if (!fresh && offered !== null) offered = null;
  $("follow").hidden = offered === null || Boolean(flight) || Boolean(above); // an offer that comes while the visitor is above waits for them below
  let glide = null;
  if (arriving && !flight && !above) {
    const pose = arrivalPose((ms - arrivalT0) / (ARRIVAL_SECONDS * 1000), walker.me);
    if (pose.done) endArrival();
    else glide = { pos: pose.pos, look: pose.look, zoom: 1, arrival: true };
  }
  const view = flight ? stepFlight() : above ? stepAbove() : glide;
  const eye = view ? walker.me : feel.step(dt, walker.me);
  if (feelLog && !view) feelLog.push([ms, eye.x, eye.y, eye.z, eye.yaw, eye.pitch, walker.me.x, walker.me.z, walker.me.yaw]);
  const s0 = performance.now();
  scene.update(world, eye, dt, frozen ? (t / 1000) % 1000 : ms / 1000, view);
  cost.scene += performance.now() - s0;
  bench?.afterRender();
  aliveProbe?.afterRender(ms);
  // What is heard: the beds a few times a second, the calls of the Mount as they fall due, footfalls every frame.
  audio.listen(walker.me);
  if (!heard || ms - heard.at > 250) {
    // The slow work, a few times a second: the beds, the calls that fell due since last time, and the notes of the
    // song for the next stretch (the music cursor runs ahead of the clock by LOOK, so each note is scheduled once).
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
  if (frames % 15 === 0) $("clock").innerHTML = clockText(world, lang);
  showSpeech(world);
  showNote(world);
  frames += 1;
  cost.n += 1; cost.all += performance.now() - began;
  if (stats) stats.tick(performance.now());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/** People within 40 m whose heads are on screen (how alive the view is right now). */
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

/**
 * Screen rectangles where the courtyard should be alive right now, for `bench.js --alive`: the lit lamp flames, the smoke above
 * them, the banners' cloth, a patch of open sky for the flock, and (as a control that must stay still) a patch of the pillar at the left. A region that is
 * off screen is left out.
 */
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
    // The flock circles high over the court: watch the open sky to the right of the altar's smoke column (the panel at the top right is clear of it).
    sky: [{ x: Math.round(w * 0.58), y: 90, width: Math.round(w * 0.36), height: Math.round(h * 0.34) }],
    // A control that must stay still: a patch of the pillar at the left, in no flame's light.
    control: [{ x: Math.round(w * 0.05), y: Math.round(h * 0.3), width: 80, height: 80 }],
  };
}

// For tests: read the state and move the visitor. Not part of the experience.
window.__temple = {
  get frames() { return frames; },
  state: () => ({
    t: world?.t, x: walker.me.x, y: walker.me.y, z: walker.me.z, yaw: walker.me.yaw, entered, dir: document.documentElement.dir,
    visible: world ? Object.values(world.people).filter((p) => p.visible).length : 0,
    moving: world ? Object.values(world.people).filter((p) => p.visible && p.moving).length : 0,
    routines: world?.routines.map((r) => r.id) ?? [], bubbles: [...bubbles.keys()], note: lastNote,
    flight: flight ? Number(flight.s.toFixed(1)) : null, above: above?.phase ?? null, aboveTook: above?.took ?? null, darkest: above?.darkest ?? 0, rise: above ? { scheduled: OVERVIEW.rise * 1000, cut: above.cut ?? null, phase: above.phase, frames: above.frames ?? 0, late: above.late ?? 0, darkest: above.darkest ?? 0, took: above.took ?? null } : null, fade: Number($("fade").style.opacity || 0), clock: now(), offered: offered !== null, camera: scene.camera.position.toArray().map((v) => Number(v.toFixed(2))), shabbat: world?.calendar.shabbat, audio: audio.state, muted: audio.muted, spoken: audio.spoken, walking: target !== null, pinned: pinned?.note.id ?? null, loudness: Number(audio.level.toFixed(4)), sound: heard?.scape.summary ?? null,
    draws: scene.info().calls, triangles: scene.info().triangles, inView: inView(), figures: scene.figures(), lost: scene.lost(), emitters: audio.emitterReport(), life: scene.life ? { ...scene.life.amounts(), shown: scene.life.shown() } : null, reducedMotion,
  }),
  tier: () => scene.tier().name,
  /** The tier and what the governor has stepped down so far (measurements). */
  governor: () => ({ name: scene.tier().name, steps: scene.tier().steps.map((s) => { const v = (x) => (typeof x === "number" ? +x.toFixed(3) : typeof x === "object" ? JSON.stringify(x) : x); return `${s.what} ${v(s.from)}→${v(s.to)}`; }) }),
  /** The reconstruction view: whether it is on, and what it would tint (tests). */
  reconstruction: () => ({ on: reconstruct.on(), elements: reconstruct.elements() }),
  setReconstruction: (v) => { reconstruct.set(Boolean(v)); paintReconstruction(); return reconstruct.on(); },
  /** Attach left and right analysers to a sound emitter's output (tests); its levels then show in `state().emitters[id].heard`. */
  probe: (id) => audio.probe(id),
  figureProbe: () => scene.figureProbe(),
  /** Every detail-level change of this session, with the numbers it was decided on (only with `?lodlog`). */
  lodLog: () => scene.lodLog(),
  /** False until the place is compiled and its people are in: the arrival screen's button waits on it. */
  ready: () => scene.ready(),
  cost: () => { const k = Math.max(1, cost.n), r = { frames: cost.n, all: cost.all / k, world: cost.world / k, scene: cost.scene / k, render: scene.renderMs() / k }; Object.assign(cost, { n: 0, all: 0, world: 0, scene: 0 }); return r; }, // profile.js: ms per frame since the last call
  draw: (on) => scene.setDrawing(on), // profile.js only: false skips the drawing to time the rest of the frame
  figureList: () => scene.figureList(),
  census: () => scene.census(),
  drawShare: () => scene.drawShare(),
  place: (x, z, yaw) => { walker.place(x, z, yaw); feel.snap(walker.me); },
  /** Where a point of the world is on the screen (tests). */
  project: (pos) => scene.project(pos, innerWidth, innerHeight),
  /** Colour of world points on the next frame (tests). Off-screen points are null. */
  floorSample: (points) => scene.read(points.map((p) => scene.project(p, innerWidth, innerHeight))),
  /** Mean colour of the frame (tests). */
  frameMean: (n) => scene.frameMean(n),
  /** Draws and triangles of the last frame (tests). */
  stats: () => scene.stats(),
  alive: aliveRegions,
  /** The eye's frame-to-frame record (only with `?feelLog`), and what the smoothing is doing now. */
  feelLog: () => feelLog,
  /** Screen position of the nearest visible person within 25 m who is on screen (to tap on). */
  personOnScreen: () => {
    let best = null;
    for (const p of Object.values(world?.people ?? {})) {
      const d = Math.hypot(p.pos[0] - walker.me.x, p.pos[2] - walker.me.z);
      if (!p.visible || d > 25 || (best && d > best.d)) continue;
      const s = scene.project([p.pos[0], p.pos[1] + 1, p.pos[2]], innerWidth, innerHeight);
      if (s && s.x > 40 && s.x < innerWidth - 40 && s.y > 80 && s.y < innerHeight - 160) best = { id: p.id, d, x: s.x, y: s.y };
    }
    return best;
  },
};
