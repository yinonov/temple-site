// Jerusalem around the Mount, as scenery (spec 006 richness pass; replaces the field of plain cubes, which stays behind `?x=oldcity`).
// Imagined, and marked so in the dossier (entry `surroundings`): no map, no fact. Districts of lots on a lane grid turned a few degrees
// off north; each lot is a house of limestone, a house with a roof terrace and a stair hut, a courtyard compound (four wings round
// a yard with a tree), or a garden with cypress and olive trees. Everything is seeded, so every visitor sees the same city, and
// everything is instanced: five draw calls for the whole of it.
import * as THREE from "three";
import { groundY } from "../story/ground.js";

const STONE = ["#e9dcc0", "#e0d1b2", "#efe3c9", "#d8c8a6", "#e6d3ad", "#dccbb0", "#d2bf9c", "#f4eee0", "#f6f0e4", "#d9b98c", "#cfae82"];
const ROOF = ["#f0e6cf", "#e6dabe", "#f3ebd8", "#c0764a", "#b86a45", "#a85e40"]; // plastered terraces, and some roofs of clay tile
const CYPRESS = ["#3d5236", "#46603d", "#35482f"], OLIVE = ["#6c7a4c", "#7b8656", "#5e6c43", "#858a5f"];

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
export function buildCity({ detail = 1 } = {}) { // `detail` (0 to 1) thins the lots on weaker tiers; the layout of the lots that remain is unchanged
  const city = new THREE.Group();
  let seed = 9173, thin = 77;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const keep = () => ((thin = (thin * 1103515245 + 12345) >>> 0) / 4294967296) < detail; // its own stream, so thinning never moves a lot
  const walls = [], roofs = [], huts = [], cypress = [], olives = [];
  const rot = (x, z, a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  const house = (x, z, w, d, h, yaw, stone) => {
    walls.push({ x, z, w, d, h, yaw, stone });
    roofs.push({ x, z, w: w + 0.5, d: d + 0.5, h: 0.45, y: h, yaw, tone: rand() < 0.16 ? 3 + Math.floor(rand() * 3) : Math.floor(rand() * 3) });
    if (rand() < 0.35) huts.push({ x: x + (rand() - 0.5) * w * 0.4, z: z + (rand() - 0.5) * d * 0.4, w: 2 + rand() * 1.5, d: 2 + rand() * 1.5, h: 2.4, y: h + 0.45, yaw, stone });
  };
  const tree = (x, z, kind) => { (kind === 0 ? cypress : olives).push({ x, z, s: kind === 0 ? 7 + rand() * 6 : 3.2 + rand() * 2.2, tone: Math.floor(rand() * 4) }); };
  // A district: lots of `lot` metres on a lane grid turned by `yaw`, inside a rectangle (x0..x1, z0..z1), `fill` of them built on;
  // `tall` raises the houses toward the centre of the old city, which stands higher and closer.
  const district = ({ x0, x1, z0, z1, lot = 15, yaw = 0.2, fill = 0.8, tall = 0, garden = 0.14 }) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cols = Math.floor((x1 - x0) / lot), rows = Math.floor((z1 - z0) / lot);
    for (let i = 0; i < cols; i += 1) for (let j = 0; j < rows; j += 1) {
      const lx = (i - cols / 2) * lot, lz = (j - rows / 2) * lot;
      const [rx, rz] = rot(lx, lz, yaw), x = cx + rx, z = cz + rz;
      if (Math.abs(x) < 178 && Math.abs(z) < 178) continue; // the Mount's own platform and the street that rings its wall (the ground falls away steeply there)
      const r = rand(), kept = keep();
      if (r > fill || !kept) continue;
      if (r < garden) { for (let k = 0, n = 3 + Math.floor(rand() * 4); k < n; k += 1) tree(x + (rand() - 0.5) * lot * 0.8, z + (rand() - 0.5) * lot * 0.8, rand() < 0.35 ? 0 : 1); continue; }
      const stone = Math.floor(rand() * STONE.length);
      const kind = rand();
      const hh = 3.6 + rand() * 4.5 + (rand() < 0.2 ? 3.5 : 0) + tall * rand();
      if (kind < 0.22) { // a compound: four wings round a yard, with a tree in it
        const wlen = lot * 0.42, t = 3.4;
        for (const [ox, oz, w, d] of [[0, -(lot * 0.32), wlen * 2, t], [0, lot * 0.32, wlen * 2, t], [-(lot * 0.32), 0, t, lot * 0.64], [lot * 0.32, 0, t, lot * 0.64]]) {
          const [qx, qz] = rot(ox, oz, yaw);
          house(x + qx, z + qz, w, d, hh * (0.7 + rand() * 0.3), yaw, stone);
        }
        if (rand() < 0.6) tree(x, z, 1);
      } else house(x, z, lot * (0.5 + rand() * 0.3), lot * (0.45 + rand() * 0.3), hh, yaw + (rand() - 0.5) * 0.12, stone);
    }
  };
  district({ x0: -300, x1: -150, z0: -330, z1: 350, lot: 15, yaw: 0.18, fill: 0.9, tall: 5, garden: 0.1 });   // the upper city, across the valley to the west, near and tall
  district({ x0: -700, x1: -300, z0: -440, z1: 520, lot: 17, yaw: 0.22, fill: 0.78, tall: 8, garden: 0.14 }); // climbing the hill behind it
  district({ x0: -160, x1: 150, z0: 140, z1: 520, lot: 14, yaw: -0.15, fill: 0.82, tall: 1, garden: 0.14 }); // the lower city, south and down the slope
  district({ x0: -150, x1: 130, z0: -440, z1: -150, lot: 18, yaw: 0.1, fill: 0.55, tall: 0, garden: 0.2 }); // a thinner north, with gardens
  // Olive and cypress along the valley's edge, and a grove on the slope.
  for (let i = 0; i < 140; i += 1) { const x = -150 - rand() * 40, z = -330 + rand() * 640; tree(x, z, rand() < 0.4 ? 0 : 1); }
  // Three tall towers far to the west, and a long wall along the ridge (as before).
  const stone = new THREE.MeshStandardMaterial({ color: "#d8c8a4", roughness: 0.9 });
  for (const [x, z, h] of [[-640, 40, 42], [-660, 70, 36], [-615, 95, 30]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(18, h, 18), stone);
    t.position.set(x, groundY(x, z) + h / 2, z);
    city.add(t);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(8, 9, 900), stone);
  ridge.position.set(-720, groundY(-720, 0) + 4.5, 20);
  city.add(ridge);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const instanced = (geo, material, list, place, tint) => {
    const mesh = new THREE.InstancedMesh(geo, material, Math.max(1, list.length));
    list.forEach((o, i) => { place(o, i); mesh.setMatrixAt(i, m); mesh.setColorAt(i, tint(o)); });
    mesh.count = list.length;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    city.add(mesh);
    return mesh;
  };
  const standing = (o, y0) => { q.setFromAxisAngle(up, o.yaw ?? 0); m.compose(new THREE.Vector3(o.x, y0, o.z), q, new THREE.Vector3(o.w, o.h, o.d)); };
  instanced(box, new THREE.MeshStandardMaterial({ map: facadeTexture(), roughness: 0.92 }), walls, (o) => standing(o, groundY(o.x, o.z) - 0.6), (o) => c.set(STONE[o.stone]));
  instanced(box, new THREE.MeshStandardMaterial({ roughness: 0.95 }), roofs, (o) => standing(o, groundY(o.x, o.z) - 0.6 + o.y), (o) => c.set(ROOF[o.tone]));
  instanced(box, new THREE.MeshStandardMaterial({ roughness: 0.92 }), huts, (o) => standing(o, groundY(o.x, o.z) - 0.6 + o.y), (o) => c.set(STONE[o.stone]));
  const cone = new THREE.ConeGeometry(1, 1, 7); cone.translate(0, 0.5, 0);
  instanced(cone, new THREE.MeshStandardMaterial({ roughness: 0.9 }), cypress, (o) => { m.compose(new THREE.Vector3(o.x, groundY(o.x, o.z) - 0.2, o.z), q.identity(), new THREE.Vector3(o.s * 0.16, o.s, o.s * 0.16)); }, (o) => c.set(CYPRESS[o.tone % 3]));
  const crown = new THREE.IcosahedronGeometry(1, 1); crown.translate(0, 0.9, 0);
  instanced(crown, new THREE.MeshStandardMaterial({ roughness: 0.95 }), olives, (o) => { m.compose(new THREE.Vector3(o.x, groundY(o.x, o.z), o.z), q.identity(), new THREE.Vector3(o.s * 0.9, o.s * 0.75, o.s * 0.9)); }, (o) => c.set(OLIVE[o.tone]));
  return city;
}
