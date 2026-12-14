// Jerusalem around the Mount, as scenery (spec 006 richness pass; replaces the field of plain cubes, which stays behind `?x=oldcity`).
// Imagined, and marked so in the dossier (entry `surroundings`): no map, no fact. Districts of lots on a lane grid turned a few degrees
// off north; each lot is a house of limestone, a house with a roof terrace and a stair hut, a courtyard compound (four wings round
// a yard with a tree), or a garden with cypress and olive trees. Everything is seeded, so every visitor sees the same city, and
// everything is instanced: five draw calls for the whole of it.
import * as THREE from "three";
import { landY } from "./land-grid.js";
import { onMount } from "../world/mount.js";
import { builtUp, northOfOldWall, reservedForMonuments } from "../world/city-plan.js";
import { buildCityWalls } from "./city-walls.js";
import { oliveGeometry } from "./surroundings.js";

const STONE = ["#e9dcc0", "#e0d1b2", "#efe3c9", "#d8c8a6", "#e6d3ad", "#dccbb0", "#d2bf9c", "#f4eee0", "#f6f0e4", "#d9b98c", "#cfae82"];
// Plastered terraces only (docs/decisions-log.md, the city's roofs). The three later tones stand where red tile once stood,
// so every house keeps its place and its draw from the seed.
const ROOF = ["#f0e6cf", "#e6dabe", "#f3ebd8", "#e9dfc6", "#ddd0b2", "#efe4cc"];
const LANE = 2.6; // the lane between lots, in metres: wide enough for a laden donkey, as the excavated streets of the Upper City are
const CYPRESS = ["#3d5236", "#46603d", "#35482f"], OLIVE_TINT = [0.95, 1.08, 0.86, 1.15];

function facadeTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(120,98,70,.10)"; for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 1);   // courses
  g.fillStyle = "rgba(70,52,36,.62)";
  for (const y of [26, 70]) for (const x of [16, 52, 88]) { g.fillRect(x, y, 14, 22); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x, y - 3, 14, 3); g.fillStyle = "rgba(70,52,36,.62)"; } // windows with a lintel
  g.fillStyle = "rgba(60,44,30,.7)"; g.fillRect(54, 100, 20, 28); // a door
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** The city group: walls, roofs, stair huts, cypress, olive. */
export function buildCity({ detail = 1, shadows = true } = {}) { // `detail` (0 to 1) thins the lots on weaker tiers; the layout of the lots that remain is unchanged
  const city = new THREE.Group();
  city.name = "city";
  let seed = 9173, thin = 77;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const keep = () => ((thin = (thin * 1103515245 + 12345) >>> 0) / 4294967296) < detail * detail; // its own stream, so thinning never moves a lot; squared, since a thinned lot still stands as one block
  const walls = [], roofs = [], huts = [], cypress = [], olives = [];
  const rot = (x, z, a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  const house = (x, z, w, d, h, yaw, stone) => {
    walls.push({ x, z, w, d, h, yaw, stone });
    roofs.push({ x, z, w: w + 0.5, d: d + 0.5, h: 0.45, y: h, yaw, tone: rand() < 0.16 ? 3 + Math.floor(rand() * 3) : Math.floor(rand() * 3) });
    if (rand() < 0.2) huts.push({ x: x + (rand() - 0.5) * w * 0.4, z: z + (rand() - 0.5) * d * 0.4, w: 2 + rand() * 1.5, d: 2 + rand() * 1.5, h: 2.4, y: h + 0.45, yaw, stone, on: { x, z, w, d } }); // `on`: the house whose roof it stands on
  };
  const tree = (x, z, kind) => { (kind === 0 ? cypress : olives).push({ x, z, s: kind === 0 ? 7 + rand() * 6 : 3.2 + rand() * 2.2, tone: Math.floor(rand() * 4) }); };
  // A district: lots of `lot` metres on a lane grid turned by `yaw`, inside a rectangle (x0..x1, z0..z1), `fill` of them built on;
  // `tall` raises the houses toward the centre of the old city, which stands higher and closer.
  // Every lot laid out so far, built on or not, kept by the 32 m square it stands in: a district with `gap` takes only
  // the ground no other district reached, and asks only the squares round it.
  const lots = new Map(), CELL = 32, cellKey = (i, k) => i * 4096 + k;
  const claim = (x, z) => { const key = cellKey(Math.floor(x / CELL), Math.floor(z / CELL)), list = lots.get(key); if (list) list.push(x, z); else lots.set(key, [x, z]); };
  const taken = (x, z, lot) => {
    const i = Math.floor(x / CELL), k = Math.floor(z / CELL);
    for (let a = i - 1; a <= i + 1; a += 1) for (let b = k - 1; b <= k + 1; b += 1) {
      const list = lots.get(cellKey(a, b));
      if (list) for (let n = 0; n < list.length; n += 2) if (Math.abs(list[n] - x) < lot && Math.abs(list[n + 1] - z) < lot) return true;
    }
    return false;
  };
  const district = ({ x0, x1, z0, z1, lot = 15, yaw = 0.2, fill = 0.8, tall = 0, garden = 0.14, gap = false }) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cols = Math.floor((x1 - x0) / lot), rows = Math.floor((z1 - z0) / lot);
    for (let i = 0; i < cols; i += 1) for (let j = 0; j < rows; j += 1) {
      const lx = (i - cols / 2) * lot, lz = (j - rows / 2) * lot;
      const [rx, rz] = rot(lx, lz, yaw), x = cx + rx, z = cz + rz;
      if (gap && taken(x, z, lot)) continue; // asked first: it is the cheapest test, and a sweep finds most ground taken
      if (onMount(x, z, -28)) continue; // the Mount's own platform and the street that rings its wall (the ground falls away steeply there)
      if (!builtUp(x, z) || reservedForMonuments(x, z, lot * 0.45)) continue; // beyond the walls, or on a wall's line, its towers, the palace or a pool
      claim(x, z);
      const r = rand(), kept = keep();
      if (r > fill) continue;
      if (r < garden) { if (kept) for (let k = 0, n = 3 + Math.floor(rand() * 4); k < n; k += 1) tree(x + (rand() - 0.5) * lot * 0.8, z + (rand() - 0.5) * lot * 0.8, rand() < 0.35 ? 0 : 1); continue; }
      const stone = Math.floor(rand() * STONE.length);
      const kind = rand();
      const hh = 3.6 + rand() * 4.5 + (rand() < 0.2 ? 3.5 : 0) + tall * rand();
      // A lot is built out to its lane, its houses sharing walls, as in the Holyland Model and the excavated Upper City houses.
      const inner = lot - LANE, part = (ox, oz, w, d, h) => { const [qx, qz] = rot(ox, oz, yaw); house(x + qx, z + qz, w, d, h, yaw, stone); };
      // On a weaker tier a lot thinned out is not left empty, which scattered the city: it stands as one block filling the
      // lot, so the quarters stay packed with a quarter of the pieces.
      if (!kept) { part(0, 0, inner, inner, hh * 0.85); continue; }
      if (kind < 0.4) { // a courtyard house: four wings round a yard, one of them a storey higher, sometimes a tree in the yard
        const t = inner * (0.26 + rand() * 0.08), high = Math.floor(rand() * 4);
        [[0, -(inner - t) / 2, inner, t], [0, (inner - t) / 2, inner, t], [-(inner - t) / 2, 0, t, inner - 2 * t], [(inner - t) / 2, 0, t, inner - 2 * t]]
          .forEach(([ox, oz, w, d], k) => part(ox, oz, w, d, hh * (k === high ? 1 : 0.62 + rand() * 0.2)));
        if (rand() < 0.4) tree(x, z, 1);
      } else { // a row of two or three houses across the lot, each its own height
        const n = 2 + Math.floor(rand() * 2), across = rand() < 0.5, w = inner / n;
        for (let k = 0; k < n; k += 1) {
          const o = -inner / 2 + w * (k + 0.5), h = hh * (0.7 + rand() * 0.5);
          if (across) part(o, 0, w, inner, h); else part(0, o, inner, w, h);
        }
      }
    }
  };
  district({ x0: -340, x1: -190, z0: -360, z1: 380, lot: 15, yaw: 0.18, fill: 0.96, tall: 5, garden: 0.05 });   // the upper city, across the valley to the west, near and tall
  district({ x0: -740, x1: -340, z0: -440, z1: 560, lot: 17, yaw: 0.22, fill: 0.9, tall: 8, garden: 0.08 }); // climbing the hill behind it
  district({ x0: -200, x1: 150, z0: 226, z1: 600, lot: 14, yaw: -0.15, fill: 0.92, tall: 1, garden: 0.08 }); // the lower city, south and down the slope
  // The old wall closes the city (scene/city-walls.js): the quarters fill out to it on the west and the south.
  district({ x0: -955, x1: -740, z0: -60, z1: 560, lot: 17, yaw: 0.2, fill: 0.86, tall: 6, garden: 0.1 }); // the hill's top, up to the towers and round the palace
  district({ x0: -955, x1: -200, z0: 560, z1: 925, lot: 16, yaw: 0.16, fill: 0.86, tall: 3, garden: 0.1 }); // Mount Zion and the slope down to the lower valley
  district({ x0: -200, x1: 120, z0: 600, z1: 870, lot: 14, yaw: -0.15, fill: 0.88, tall: 0, garden: 0.1 }); // the lower city down to Siloam
  district({ x0: -190, x1: 130, z0: -520, z1: -301, lot: 18, yaw: 0.1, fill: 0.55, tall: 0, garden: 0.2 }); // a thinner north, with gardens
  // The northern quarter inside the second wall, past the older districts' reach, and Bezetha, the new city beyond it
  // and north of the Antonia, unwalled and thinner (world/city-plan.js).
  district({ x0: -670, x1: -340, z0: -570, z1: -440, lot: 17, yaw: 0.22, fill: 0.9, tall: 5, garden: 0.08 });
  district({ x0: -340, x1: -190, z0: -480, z1: -360, lot: 15, yaw: 0.18, fill: 0.85, tall: 2, garden: 0.1 });
  district({ x0: -560, x1: 135, z0: -720, z1: -520, lot: 18, yaw: 0.12, fill: 0.5, tall: 0, garden: 0.22 });
  district({ x0: -450, x1: -170, z0: 350, z1: 630, lot: 15, yaw: 0.18, fill: 0.92, tall: 3, garden: 0.06, gap: true }); // the corners the turned quarters leave bare, between the upper city and the lower
  // Last, the seams: the turned quarters do not meet edge to edge, and bare strips ran between them and along the walls.
  // Two sweeps of smaller lots over the whole walled city take whatever ground is still free.
  district({ x0: -960, x1: 150, z0: -580, z1: 930, lot: 13, yaw: 0.2, fill: 0.94, tall: 3, garden: 0.06, gap: true });
  district({ x0: -960, x1: 150, z0: -580, z1: 930, lot: 10, yaw: 0.2, fill: 0.9, tall: 2, garden: 0.1, gap: true }); // and small houses in what is left
  // Outside the second wall on the west, north of the old wall: gardens and trees (the gate there was the Garden Gate).
  for (let i = 0; i < 360; i += 1) { const x = -940 + rand() * 310, z = -520 + rand() * 640; if (builtUp(x, z) || !northOfOldWall(x, z) || reservedForMonuments(x, z, 4)) continue; tree(x, z, rand() < 0.3 ? 0 : 1); }
  // Olive and cypress along the valley's edge, and a grove on the slope.
  // Trees on the slope west of the street and its shops (WEST_STREET), clear of the bridge, the wall and the council house.
  for (let i = 0; i < 140; i += 1) { const x = -207 - rand() * 33, z = -360 + rand() * 700, k = rand() < 0.4 ? 0 : 1; if (!reservedForMonuments(x, z)) tree(x, z, k); }
  // The old wall, its towers, Herod's three towers and his palace.
  city.add(buildCityWalls({ detail, shadows }));

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const instanced = (geo, material, list, place, tint) => {
    const mesh = new THREE.InstancedMesh(geo, material, Math.max(1, list.length));
    list.forEach((o, i) => { place(o, i); mesh.setMatrixAt(i, m); mesh.setColorAt(i, tint(o)); });
    mesh.count = list.length;
    mesh.castShadow = shadows && !/[?&]model=0/.test(globalThis.location?.search); // the houses cast shadows (the model look)
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    city.add(mesh);
    return mesh;
  };
  const standing = (o, y0) => { q.setFromAxisAngle(up, o.yaw ?? 0); m.compose(new THREE.Vector3(o.x, y0, o.z), q, new THREE.Vector3(o.w, o.h, o.d)); };
  // Everything stands on the drawn land (scene/land-grid.js), not on the ground's own smooth shape: beside the Mount's
  // west wall the two differ by seven metres, and houses and trees seated on the smooth shape were buried under the mesh.
  // A house is seated at the lowest of its middle and its corners, so no corner hangs over a slope; a stair hut takes
  // its house's seat (on its own spot's height it hung over the roof or sank into it).
  const seat = ({ x, z, w, d }) => Math.min(landY(x, z), landY(x - w / 2, z - d / 2), landY(x + w / 2, z - d / 2), landY(x - w / 2, z + d / 2), landY(x + w / 2, z + d / 2)) - 0.6;
  instanced(box, new THREE.MeshStandardMaterial({ map: facadeTexture(), roughness: 0.92 }), walls, (o) => standing(o, seat(o)), (o) => c.set(STONE[o.stone]));
  instanced(box, new THREE.MeshStandardMaterial({ roughness: 0.95 }), roofs, (o) => standing(o, seat({ x: o.x, z: o.z, w: o.w - 0.5, d: o.d - 0.5 }) + o.y), (o) => c.set(ROOF[o.tone]));
  instanced(box, new THREE.MeshStandardMaterial({ roughness: 0.92 }), huts, (o) => standing(o, seat(o.on) + o.y), (o) => c.set(STONE[o.stone]));
  const cone = new THREE.ConeGeometry(1, 1, 7); cone.translate(0, 0.5, 0);
  instanced(cone, new THREE.MeshStandardMaterial({ roughness: 0.9 }), cypress, (o) => { m.compose(new THREE.Vector3(o.x, landY(o.x, o.z) - 0.2, o.z), q.identity(), new THREE.Vector3(o.s * 0.16, o.s, o.s * 0.16)); }, (o) => c.set(CYPRESS[o.tone % 3]));
  // The city's olives are the ridge's olive (scene/surroundings.js), a leaning trunk under a lumpy crown, a little larger in
  // the yards; the round balls that stood for them read as green spheres floating over the houses.
  instanced(oliveGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), olives, (o) => { q.setFromAxisAngle(up, o.x * 1.7 + o.z); m.compose(new THREE.Vector3(o.x, landY(o.x, o.z) - 0.15, o.z), q, new THREE.Vector3(o.s / 3, o.s / 3.2, o.s / 3)); }, (o) => c.setScalar(OLIVE_TINT[o.tone]));
  return city;
}
