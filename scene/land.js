// The land east of the Mount: hills, Jericho among its palms, the goats' hill, the travelling sounds and the
// drifting scent. All of it is imagined staging for beat 7.
import * as THREE from "three";
import { C, sstep, lerp, mat, glow, put, box, halo, goat, foldStill } from "./kit.js";
import { groundY, JERICHO, GOATS, RIDGE } from "../story/ground.js";
import { buildCity as buildCityNew } from "./city.js";
import { GRID, cornerAt } from "./land-grid.js";
import { buildSurroundings, groveAt } from "./surroundings.js";
import { outsideBy, onMount } from "../world/mount.js";

const RIPPLE_COLORS = ["#ffd27a", "#ff9e6b", "#d9b27b", "#ff8fb0", "#8fe0c0", "#fff2a0", "#a9ccff", "#ffb347"];

// Deterministic value noise on the ground plane (a hash of the lattice point, no chance): the patchiness of dry hillside,
// terraces and scrub that a flat blend of four colours lacks.
const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
const vnoise = (x, z) => {
  const [ix, iz] = [Math.floor(x), Math.floor(z)], [fx, fz] = [x - ix, z - iz], [u, v] = [fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)];
  return hash(ix, iz) * (1 - u) * (1 - v) + hash(ix + 1, iz) * u * (1 - v) + hash(ix, iz + 1) * (1 - u) * v + hash(ix + 1, iz + 1) * u * v;
};
// Darker, stony ground at the foot of the Mount's wall (scene/enclosure.js), fading out within 40 m of it.
const scree = (x, z) => { const d = outsideBy(x, z); return d < 0 ? 0 : 1 - sstep(0, 40, d); };
const patch = (x, z) => vnoise(x / 70, z / 70) * 0.5 + vnoise(x / 19, z / 19) * 0.3 + vnoise(x / 5.5, z / 5.5) * 0.2;

// The ground's grain, under the colours above: grit, pebbles and soft blotches on a 9 m tile. Up close (on the walls, the
// arch, the slopes below the east wall) the hillside was one smooth sheet of colour; from the air the tile averages out.
// Its mean is a little under white, so the land keeps its tones. Seeded, no chance.
function gravelTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  let seed = 4021;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i += 1) { g.fillStyle = `rgba(${r() < 0.5 ? "120,100,75" : "255,250,240"},${0.05 + r() * 0.06})`; g.beginPath(); g.arc(r() * 256, r() * 256, 8 + r() * 30, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 2200; i += 1) { const s = 1 + r() * 2.2; g.fillStyle = r() < 0.6 ? `rgba(85,70,52,${0.18 + r() * 0.25})` : `rgba(255,252,244,${0.3 + r() * 0.3})`; g.fillRect(r() * 256, r() * 256, s, s); }
  for (let i = 0; i < 90; i += 1) { const x = r() * 256, y = r() * 256, s = 3 + r() * 4; g.fillStyle = "rgba(90,74,55,.35)"; g.fillRect(x + 1, y + 1, s, s * 0.8); g.fillStyle = "rgba(236,228,212,.9)"; g.fillRect(x, y, s, s * 0.8); } // a stone and its shade
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.repeat.set(GRID.w / 9, GRID.d / 9);
  return t;
}

export function buildLand(rippleCount, { cityDetail = 1, shadows = true } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(GRID.w, GRID.d, GRID.nx, GRID.nz);
  geo.rotateX(-Math.PI / 2);
  geo.translate(GRID.cx, 0, GRID.cz);
  const p = geo.attributes.position, colors = new Float32Array(p.count * 3), tone = new THREE.Color();
  // Dry limestone country in autumn: pale warm stone and dust, scrub, grey olive groves; green only at the oasis.
  const sand = C("#d9c39b"), low = C("#c2a57a"), green = C("#8a9f60"), olive = C("#8d8a5e"), rock = C("#b39878"), scrub = C("#a69a6c"), pale = C("#e4d3b0"), soil = C("#6e624c"), tilth = C("#8f6a4a");
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i), z = p.getZ(i), y = groundY(x, z);
    p.setY(i, cornerAt(i % (GRID.nx + 1), Math.floor(i / (GRID.nx + 1)), y)); // the ground's height, kept under the Mount's paving (scene/land-grid.js); the plane's vertices are the grid's corners, row by row from the north-west
    const oasis = Math.exp(-((x - JERICHO[0]) ** 2 + (z - JERICHO[1]) ** 2) / 130 ** 2);
    const grove = Math.exp(-(((x - RIDGE.x + 120) / 330) ** 2)); // the ridge's west face, toward the Mount
    const hill = Math.exp(-((x - GOATS[0]) ** 2 + (z - GOATS[1]) ** 2) / 120 ** 2);
    const kidron = Math.exp(-(((x - 235) / 40) ** 2));
    const westValley = Math.exp(-(((x + 270) / 32) ** 2)); // the Tyropoeon's channel (story/ground.js)
    const n = patch(x, z), terrace = Math.abs(Math.sin(y * 0.55)) > 0.9 ? 0.12 : 0; // terrace edges show as faint pale lines on the slopes
    tone.copy(sand).lerp(low, sstep(-95, -20, y) * 0.5).lerp(scrub, sstep(0.3, 0.75, n) * 0.85).lerp(pale, sstep(0.55, 0.9, 1 - n) * 0.4 + terrace).lerp(olive, grove * 0.75).lerp(tilth, groveAt(x, z) * 0.5).lerp(green, oasis * 0.85).lerp(rock, hill * 0.45).lerp(rock, scree(x, z) * 0.75).lerp(soil, Math.min(1, (kidron + westValley) * 0.9)).multiplyScalar(0.84 + n * 0.32 - scree(x, z) * 0.12).toArray(colors, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const ground = put(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: gravelTexture() }), 0, 0, 0, g);
  ground.receiveShadow = true;
  // No water east of the Mount: the Dead Sea lies about 25 km away, below the Mount of Olives' far side, and is not
  // seen from the courts (docs/decisions-log.md, "No lake behind the Mount of Olives").

  // The olives on the ridge are in scene/surroundings.js, in groves.

  // Jericho: domed houses and palms.
  const [jx, jz] = JERICHO;
  const windows = [], solids = [];
  const houseColors = ["#f3e6c8", "#ecd9b4", "#f6ead2"].map((c) => mat(c));
  const dome = mat("#e9d2a6"), palmGreen = mat("#4f8a3c"), trunk = mat("#7a5a36"), door = mat("#6e4526");
  for (let i = 0; i < 18; i += 1) {
    const a = i * 2.4, r = 12 + i * 3.6, x = jx + Math.cos(a) * r, z = jz + Math.sin(a) * r, y = groundY(x, z), s = 5 + (i % 3) * 1.7;
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = Math.PI + (i % 5) * 0.25 - 0.5;
    solids.push(box(s, s * 0.8, s, houseColors[i % 3], 0, s * 0.4, 0, h), put(new THREE.SphereGeometry(s * 0.36, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), dome, 0, s * 0.8, 0, h));
    solids.push(box(s * 0.26, s * 0.42, 0.2, door, -s * 0.18, s * 0.21, s / 2 + 0.05, h));
    windows.push(box(0.9, 1.2, 0.2, glow("#3a2c20"), s * 0.2, s * 0.5, s / 2 + 0.06, h));
    g.add(h);
  }
  for (let i = 0; i < 30; i += 1) {
    const a = i * 1.9, r = 20 + i * 3.2, x = jx + Math.cos(a) * r, z = jz + 8 + Math.sin(a) * r, y = groundY(x, z), h = 7 + (i % 4) * 1.2;
    const t = put(new THREE.CylinderGeometry(0.28, 0.45, h, 6), trunk, x, y + h / 2, z, g);
    t.rotation.z = ((i % 3) - 1) * 0.06;
    solids.push(t);
    for (let k = 0; k < 6; k += 1) {
      const frond = put(new THREE.ConeGeometry(0.75, 4.6, 4), palmGreen, x + Math.cos(k * 1.05) * 1.6, y + h - 0.3, z + Math.sin(k * 1.05) * 1.6, g);
      frond.rotation.set(Math.sin(k * 1.05) * 1.95, 0, -Math.cos(k * 1.05) * 1.95);
      solids.push(frond);
    }
  }
  for (const m of solids) { m.castShadow = true; m.receiveShadow = true; }
  // Jericho's houses and palms never move: one draw for each material, not 282 (seen from the courts at dawn, where they
  // stand in the view behind the ridge, they were most of the frame's draws; app/scripts/profile.js, 2026-12-11).
  foldStill(solids, g);

  // The sounds: bright arcs that travel from the Temple and ring out over the town.
  const arcGeo = new THREE.TorusGeometry(1, 0.035, 5, 36, Math.PI);
  const ripples = Array.from({ length: rippleCount }, (_, i) => {
    const group = new THREE.Group();
    const m = glow(RIPPLE_COLORS[i % RIPPLE_COLORS.length], 0.9, { blending: THREE.AdditiveBlending, depthWrite: false });
    for (let k = 0; k < 3; k += 1) put(arcGeo, m, 0, 0, -k * 0.22, group).scale.setScalar(1 - k * 0.17);
    group.rotation.y = Math.PI / 2;
    group.visible = false;
    const ring = put(new THREE.RingGeometry(0.94, 1, 48), glow(RIPPLE_COLORS[i % RIPPLE_COLORS.length], 0.8, { blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), jx, groundY(jx, jz) + 1.2, jz, g);
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    g.add(group);
    return { g: group, m, ring };
  });

  // The goats' hill: rocks, shrubs, three goats and a kid.
  const [gx, gz] = GOATS, gy = groundY(gx, gz);
  const shrub = mat("#7d9a55"), stoneMat = mat("#a89478"), hillStones = [];
  for (let i = 0; i < 14; i += 1) {
    const x = gx - 7 + ((i * 5.3) % 14), z = gz - 6 + ((i * 3.7) % 11), s = 0.32 + (i % 3) * 0.2;
    if (Math.hypot(x - gx, z - gz) < 2.6 || (x - gx) - (z - gz) < -2.5) continue; // keep the camera's side clear
    const bush = put(new THREE.IcosahedronGeometry(s, 0), i % 3 ? shrub : stoneMat, x, groundY(x, z) + s * 0.5, z, g);
    bush.castShadow = true;
    hillStones.push(bush);
  }
  foldStill(hillStones, g);
  const goats = [["#f4efe6", 0.2, -0.4, 3.7, 1.25], ["#6a5240", 2.1, 0.9, 4.4, 1.2], ["#d2ae84", -1.7, 1.2, 3.3, 1.15], ["#f1e4d0", 0.4, 1.7, 4.1, 0.72]].map(([color, dx, dz, turn, scale]) => {
    const one = goat(color, scale);
    one.g.position.set(gx + dx, groundY(gx + dx, gz + dz), gz + dz);
    one.g.rotation.y = turn;
    one.g.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = true; });
    g.add(one.g);
    return one;
  });
  const puffGeo = new THREE.SphereGeometry(1, 7, 5);
  const scent = Array.from({ length: 14 }, () => put(puffGeo, glow("#f6b4d6", 0.24, { depthWrite: false }), 0, 0, 0, g));
  const scentGlow = halo("#ffc4e2", 9, 0, g);

  function update(t, time, smell, rippleTimes) {
    ripples.forEach((r, i) => {
      const k = (t - (rippleTimes[i] - 8)) / 8;
      r.g.visible = k > 0 && k < 1;
      if (r.g.visible) {
        const x = lerp(40, jx - 20, k);
        r.g.position.set(x, Math.max(groundY(x, lerp(-46, jz, k)) + 6, lerp(30, groundY(jx, jz) + 6, sstep(0.55, 1, k))), lerp(-46, jz, k));
        r.g.scale.setScalar(lerp(30, 85, k));
        r.m.opacity = 0.85 * Math.sin(Math.min(1, k * 1.2) * Math.PI) ** 0.5;
      }
      const j = (t - rippleTimes[i]) / 3.2;
      r.ring.visible = j > 0 && j < 1;
      if (r.ring.visible) { r.ring.scale.setScalar(4 + j * 95); r.ring.material.opacity = 0.8 * (1 - j); }
    });
    windows.forEach((w, i) => w.material.color.copy(C("#3a2c20").lerp(C("#ffd27a"), sstep(0, 1.5, t - rippleTimes[i % rippleTimes.length] - (i >= rippleTimes.length ? 0.8 : 0)))));
    // The scent: a ribbon of rosy puffs that leads the way to the hill and settles around the goats' noses.
    scent.forEach((m, i) => {
      const k = Math.max(0, Math.min(1, smell * 1.3 + 0.1 - i * 0.03)), e = sstep(0, 1, k), near = sstep(0.8, 1, k);
      const one = goats[i % goats.length], turn = one.g.rotation.y, size = one.g.scale.x;
      const nx = one.g.position.x + Math.cos(turn) * 1.25 * size, nz = one.g.position.z - Math.sin(turn) * 1.25 * size, ny = one.g.position.y + 1.35 * size;
      m.position.set(lerp(jx + 30, nx + ((i * 7) % 5) * 0.18 - 0.36, e) + Math.sin(time * 0.7 + i) * lerp(2.4, 0.12, near),
        lerp(groundY(jx, jz) + 34, ny + ((i * 3) % 4) * 0.14, e) + Math.sin(k * Math.PI) * 26 + Math.sin(time + i * 2) * lerp(1.2, 0.08, near),
        lerp(jz - 10, nz + ((i * 5) % 4) * 0.16 - 0.24, e) + Math.cos(time * 0.6 + i * 1.7) * lerp(2.4, 0.12, near));
      m.scale.setScalar(lerp(5.5 + (i % 3) * 1.6, 0.17 + (i % 3) * 0.05, near));
      m.material.opacity = lerp(0.3, 0.36, near);
      m.visible = smell > 0.01;
    });
    scentGlow.position.copy(scent[0].position);
    scentGlow.scale.setScalar(lerp(40, 3, sstep(0.6, 1, smell)));
    scentGlow.material.opacity = 0.3 * sstep(0, 0.2, smell) * (1 - sstep(0.85, 1, smell));
    for (const one of goats) {
      const k = (t - one.sneeze) / 0.9, on = k >= 0 && k < 1;
      const wind = on && k < 0.35 ? k / 0.35 : 0, out = on && k >= 0.35 ? Math.sin(((k - 0.35) / 0.65) * Math.PI) : 0;
      one.head.rotation.z = wind * 0.55 - out * 0.8 + Math.sin(time * 1.3 + one.g.position.x) * 0.06;
      one.body.position.y = out * 0.4;
      one.body.rotation.z = -out * 0.12;
      one.puff.visible = out > 0;
      one.puff.scale.setScalar(0.12 + (k - 0.35) * 0.9);
      one.puff.position.x = 1.25 + (k - 0.35) * 1.6;
    }
  }
  g.add(new URLSearchParams(location.search).get("x") === "oldcity" ? buildCity() : buildCityNew({ detail: cityDetail, shadows })); // `?x=oldcity`: the plain cubes, for comparison
  g.add(buildSurroundings({ detail: cityDetail, shadows })); // the palace and the olives, beyond the houses
  return { g, goats, update, goatGround: gy };
}

/**
 * Jerusalem around the Mount, as scenery only: the upper and lower city to the west and south, a few houses on the
 * north, three tall towers far to the west. Seeded, so every visitor sees the same city. Placement and look are
 * imagination; nothing here is a map.
 */
function buildCity() {
  const city = new THREE.Group();
  let seed = 4242;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const houses = [];
  const add = (x, z, w, d, h, tint) => { if (onMount(x, z, -14)) return; houses.push({ x, z, w, d, h, tint }); };
  // The upper city, west across the valley, climbing; the lower city, south, down the slope; a thinner north.
  for (let i = 0; i < 900; i += 1) {
    const x = -190 - rand() * 560, z = -420 + rand() * 900;
    if (rand() < 0.15) continue;
    add(x, z, 6 + rand() * 9, 6 + rand() * 9, 4 + rand() * 6 + Math.max(0, (-x - 300) * 0.01), rand());
  }
  for (let i = 0; i < 380; i += 1) add(-190 + rand() * 320, 226 + rand() * 300, 5 + rand() * 7, 5 + rand() * 7, 3.5 + rand() * 4, rand());
  for (let i = 0; i < 160; i += 1) add(-180 + rand() * 300, -301 - rand() * 200, 6 + rand() * 8, 6 + rand() * 8, 4 + rand() * 5, rand());
  const base = (x, z) => groundY(x, z);
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), houses.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const tints = ["#e8dcc0", "#dccfb1", "#efe4cb", "#d3c4a2", "#e4d2ae"];
  houses.forEach((h, i) => {
    q.setFromAxisAngle(up, (rand() - 0.5) * 0.3);
    m.compose(new THREE.Vector3(h.x, base(h.x, h.z) - 0.5, h.z), q, new THREE.Vector3(h.w, h.h, h.d));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(tints[Math.floor(h.tint * tints.length)]));
  });
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  city.add(mesh);
  // Three tall towers far to the west, and a long wall along the ridge.
  const stone = new THREE.MeshStandardMaterial({ color: "#d8c8a4", roughness: 0.9 });
  for (const [x, z, h] of [[-640, 40, 42], [-660, 70, 36], [-615, 95, 30]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(18, h, 18), stone);
    t.position.set(x, base(x, z) + h / 2, z);
    city.add(t);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(8, 9, 900), stone);
  ridge.position.set(-720, base(-720, 0) + 4.5, 20);
  city.add(ridge);
  return city;
}
