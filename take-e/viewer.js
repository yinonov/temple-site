// Take E: the second thin renderer. It reads the same world as the three.js app (worldAt, notesAt, clockText) and draws a
// pre-baked panorama of one instant instead of the scene. All world logic is imported, none is written here.
import * as THREE from "three";
import { worldAt } from "../world/world.js";
import { notesAt } from "../world/notes.js";
import { clockText } from "../ui-text.js";

const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
if (params.has("clean")) document.body.classList.add("clean");
const t = params.has("at") ? Date.parse(params.get("at")) : Date.now();
const pano = params.get("pano") ?? "random-hour";
const base = `../../docs/qa/005/takes/E/pano/${pano}`;
const man = await (await fetch(`${base}/manifest.json`)).json();
const [px, pz, pyaw = 0, ppitch = 0] = (params.get("pos") ?? `${man.x},${man.z},0,0`).split(",").map(Number);

const renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 10);
camera.rotation.order = "YXZ";
const loader = new THREE.TextureLoader();
const half = Math.tan((man.fov * Math.PI) / 360); // a tile's half-extent at unit distance
let loaded = 0;
await Promise.all(man.tiles.map((tile) => new Promise((res) => loader.load(`${base}/${tile.file}`, (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * half, 2 * half), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthTest: false, depthWrite: false }));
  // The tile looked along (-sin yaw cos p, sin p, -cos yaw cos p); put its quad one unit that way, facing the origin.
  m.position.set(-Math.sin(tile.yaw) * Math.cos(tile.pitch), Math.sin(tile.pitch), -Math.cos(tile.yaw) * Math.cos(tile.pitch));
  m.rotation.order = "YXZ"; m.rotation.set(tile.pitch, tile.yaw, 0);
  m.renderOrder = Math.abs(tile.pitch) > 0.1 ? 0 : 1; // the level row wins where tiles overlap
  scene.add(m); loaded += 1; res();
}, undefined, res))));

let yaw = pyaw, pitch = ppitch;
function fit() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = h > w ? 72 : 75; // the app's own phone / desktop fov
  camera.updateProjectionMatrix();
}
function draw() {
  camera.rotation.set(pitch, yaw, 0);
  renderer.render(scene, camera);
  const w = worldAt(t); // the same world the app reads
  $("clock").innerHTML = clockText(w, "en");
  $("routines").textContent = w.routines.map((r) => r.id).join(" · ") || "no routine";
  const note = notesAt(px, pz, w.routines)[0];
  $("note").hidden = !note;
  if (note) { $("note").innerHTML = `<small>${note.imagined ? "Imagined" : "Source"}</small>`; $("note").append(note.en); }
  // Speech: lines from the world, placed over the speaker's world position through the viewer's own camera.
  const holder = $("bubbles"); holder.textContent = "";
  for (const p of Object.values(w.people)) {
    if (!p.say || !p.visible) continue;
    const v = new THREE.Vector3(p.pos[0] - px, p.pos[1] + 2.6 - 1.7, p.pos[2] - pz).project(camera);
    if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) continue;
    const b = document.createElement("div"); b.className = "bubble"; b.lang = "he"; b.dir = "rtl"; b.textContent = p.say.he;
    b.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(-v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%, -100%)`;
    holder.append(b);
  }
  window.__viewer = { frames: (window.__viewer?.frames ?? 0) + 1, tiles: loaded, t, baked: Date.parse(man.instant), routines: w.routines.map((r) => r.id), spoken: Object.values(w.people).filter((p) => p.say).map((p) => p.say.he) };
}
fit(); addEventListener("resize", () => { fit(); draw(); });
let drag = null;
$("c").addEventListener("pointerdown", (e) => { drag = e; });
addEventListener("pointerup", () => { drag = null; });
addEventListener("pointermove", (e) => { if (!drag) return; yaw += (drag.clientX - e.clientX) * 0.005; pitch = Math.max(-1.2, Math.min(1.2, pitch - (drag.clientY - e.clientY) * 0.005)); drag = e; draw(); });
draw();
