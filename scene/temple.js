// The Temple Mount: floors from the frozen layout, dressed with imagined walls, colonnades, the Sanctuary front,
// the altar with its fire, the laver and its wheel, and torches. Sizes of the floors come from layout.json;
// everything added here (walls, columns, trim, colours) is imagination. The few numbers the sources do state are
// written as cubits and handbreadths from `world/units.js`: the house's hundred cubits, its doorway, the porch, and the
// altar's tiers. Everything else is a placement, and a placement is a metre literal.
import * as THREE from "three";
import { LAMP_STANDS, WOMEN, HEL } from "../world/places.js";
import { cubits, hands, metres } from "../world/units.js";
import { ELEMENTS } from "../world/evidence.js";
import { mat, glow, flame, put, box, halo, pool, tileBox, ashlarTexture, flagstoneTexture, curtainTexture, haloTexture, stoneKit, pbrStone, plateMaterial, rng, bakedMap, gradeStone, contactGeometry, contactMaterial, footMaterial, flag } from "./kit.js";

// The baked light of the courts' floors (assets/courtyard/courtyard-ground-ao.json; scene/courtyard.test.js keeps these
// equal): a top-down map, north up, laid over the floors by their world x and z, on the second UV set. It covers the inner
// court and the women's court east of it, which is every floor a visitor stands on between the gate and the Sanctuary.
const GROUND_AO = { x0: -110, x1: 95, z0: -106, z1: -12 };
const FLOOR_AO = new Set(["geo-azarah", "geo-ezrat-kohanim", "geo-ezrat-yisrael", "geo-womens-court", "geo-hel"]);

export function buildTemple(layout, places, { fine = false, massing = "B" } = {}) {
  // `massing` "B" (the default; the owner's choice, decisions.json sanctuary-front-massing) builds the Holyland-style form: the heichal's 70-wide tower rising
  // behind a lower 100-wide porch with 15-cubit wings. "A" (`?x=frontA`) is the flat 100 x 100 front, kept as the alternative.
  const MB = massing === "B";
  const PT = MB ? 38 : 60, WH = 15; // the porch's height in metres (imagined: 38 m so the five lintel tiers fit under its entablature) and the wings'
  const { F, TOP } = places;
  const [AX, , AZ] = places.ALTAR;
  const g = new THREE.Group();
  // What this build makes, and how big it came out. `parts` names every element the build makes — `world/evidence.js`
  // must have exactly one entry per name and `world/evidence.test.js` compares the two sets — and `detail` measures the
  // parts of an element a stated dimension belongs to (the altar's tiers, the Sanctuary's floor). Both are measured in
  // world metres before `mergeStatic` folds the stone into one mesh per material, after which the boxes are gone.
  // `openings` are the gaps between built jambs: the doorways the sources measure, which have no mesh of their own.
  const parts = new Map(), detail = new Map(), openings = {};
  // The reconstruction view (world-scene.js) tints what is inferred and leaves what the sources state alone. Stone is
  // folded into one mesh per material by `mergeStatic`, so an inferred element's stone is given a material of its own
  // here, before the merge: the merge then keeps it apart and the view can swap that material without touching geometry,
  // assets or position. The copy is identical to the material it came from, so with the view off nothing looks different.
  const inferred = new Set(ELEMENTS.filter((e) => e.evidence !== "evidenced").map((e) => e.id));
  const own = new Map(); // `${element}|${material.uuid}` → that element's own copy
  const ownMaterial = (id, material) => {
    if (material.userData.reconstruction === id) return material;
    const key = `${id}|${material.uuid}`;
    let copy = own.get(key);
    if (!copy) { copy = material.clone(); copy.userData.reconstruction = id; own.set(key, copy); }
    return copy;
  };
  const tag = (id, ...objects) => {
    const all = objects.flat(5);
    if (inferred.has(id)) {
      for (const o of all) o.traverse?.((m) => {
        if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map((x) => ownMaterial(id, x)) : ownMaterial(id, m.material);
      });
    }
    parts.set(id, [...(parts.get(id) ?? []), ...all]);
    return all;
  };
  const part = (key, ...objects) => { const all = objects.flat(5); detail.set(key, [...(detail.get(key) ?? []), ...all]); return all; };
  const opening = (key, [x0, x1], [y0, y1], [z0, z1]) => {
    openings[key] = { min: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], max: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)] };
  };
  const ashlar = ashlarTexture();
  // The floor is flagstone drawn in code: square flags, eight to a row and a row to the 7.2 m tile, so one flag is 0.9 m.
  // The photographic paving this stands in for was laid in long running-bond courses, and from eye height the floor read as
  // planks; square flags with a little tone from one to the next read as a floor at every angle.
  const flags = flagstoneTexture();
  const flagMat = (color) => {
    const m = mat(color, { map: flags, roughness: 0.92 });
    m.userData.tile = 7.2;
    return m;
  };
  // By default (`?stone=0` turns it off): real stone maps, tinted, instead of textures drawn in code. The floor is the same
  // either way now, and only the walls change.
  const kit = fine ? stoneKit() : null;
  const stone = fine ? (color) => (({ "#e6dabd": () => pbrStone(kit.ashlar), "#f6f1e6": () => pbrStone(kit.marble, "#fffdf8"), "#f3eee2": () => pbrStone(kit.marble), "#cdbf9f": () => pbrStone(kit.ashlar, "#ddd0b4") })[color]?.() ?? pbrStone(kit.ashlar)) : (color) => mat(color, { map: ashlar });
  const wall = stone("#e6dabd"), marble = stone("#f6f1e6"), white = stone("#f3eee2"), plinth = stone("#cdbf9f");
  // The Sanctuary's own white ashlar (build_masonry.py: drafted margins stepping to a pecked boss, courses of different heights),
  // new stone, so no base ageing; large soft patches of tone break the repeat, and faint rain-streaks run down under the cornice.
  const front = fine ? pbrStone(kit.front, "#e6e2d6", {}, { macro: 0.09, streaks: 0.05 }) : marble;
  // Slabs from the slice's own maps (build_masonry.py) when stone is on; feet have worn paths toward the altar (a shader term on world
  // position, so it is the same for everyone). The paths are imagined: the east gate to the altar, the altar to the porch, and a walk round it.
  const [wx, wz] = [places.ALTAR[0], places.ALTAR[2]];
  const WEAR = [[16, wz, wx + 11, wz, 2.2], [wx - 11, wz, -44, wz, 2.4], [wx - 11.5, wz - 11.5, wx + 11.5, wz - 11.5, 1.6], [wx - 11.5, wz + 11.5, wx + 11.5, wz + 11.5, 1.6], [wx - 11.5, wz - 11.5, wx - 11.5, wz + 11.5, 1.6], [wx + 11.5, wz - 11.5, wx + 11.5, wz + 11.5, 1.6]];
  const slab = (color, wear = WEAR, extra = {}, grade = {}) => { const m = pbrStone(kit.paving, color, extra, { wear, ...grade }); return m; };
  const floors = fine
    ? { platform: slab("#f3e8cf", null, { envMapIntensity: 1.5 }, { macro: 0.16 }), court: slab("#fff3dc", WEAR, { envMapIntensity: 1.7 }, { macro: 0.14 }), barrier: mat("#b9a57c") }
    : { platform: flagMat("#cfc1a0"), court: flagMat("#e2d6b9"), barrier: mat("#b9a57c") };
  const gold = new THREE.MeshStandardMaterial({ color: "#dba935", emissive: "#3a2806", roughness: 0.32, metalness: 0.9 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#b0763a", emissive: "#2a1606", roughness: 0.45, metalness: 0.8 });
  const cedar = mat("#6e4526"), dark = mat("#2a1d14"), roof = mat("#b9805a");
  // The Sanctuary's gold is plate: panels of about a metre with thin seams, metal in the sky's reflections (kit.js plateMaterial). Where
  // stone is off it stays the smooth gold of the rest.
  const plate = fine ? plateMaterial() : gold;
  let courtAo = null;
  const block = (sx, sy, sz, material, x, y, z) => put(tileBox(sx, sy, sz, material.userData.tile ?? 6), material, x, y, z, g);
  // A block given by its extents: x0..x1, y0..y1, z0..z1.
  const span = (x0, x1, y0, y1, z0, z1, material) => block(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // A panelled gate leaf: panels in timber rails and stiles, round bosses along the rails. Panelling and bosses are our reading
  // of a door; the sources give the gates' doors and their sizes, not their joinery. The leaf lies in x (its thickness), runs
  // from y 0 to `h`, and is centred across z; it comes back as three folded meshes (panels, frame, bosses), so a leaf costs
  // three draw calls and not a hundred.
  // The Nicanor doors: Corinthian bronze that "shone yellow" (Middot 2:3), polished: a brighter yellow metal than the old bronze, less rough.
  const corinthian = new THREE.MeshStandardMaterial({ color: "#d6aa4e", emissive: "#2e1e06", roughness: 0.4, metalness: 0.8, envMapIntensity: 1.1 });
  const panelled = ({ w, h, rows, cols, thick, relief = false }, at, materials) => {
    const rail = 0.3, cellH = (h - rail) / rows, cellW = (w - rail) / cols, ph = cellH - rail, pw = cellW - rail;
    const piece = { face: [], frame: [], boss: [] };
    const add = (kind, geo, x, y, z) => piece[kind].push(geo.translate(x + at[0], y + at[1], z + at[2]));
    for (let k = 0; k <= rows; k++) add("frame", new THREE.BoxGeometry(thick, rail, w), 0, rail / 2 + k * cellH, 0);
    for (let j = 0; j <= cols; j++) add("frame", new THREE.BoxGeometry(thick, h, rail), 0, h / 2, -w / 2 + rail / 2 + j * cellW);
    for (let k = 0; k < rows; k++) for (let j = 0; j < cols; j++) {
      const y = rail / 2 + (k + 0.5) * cellH, z = -w / 2 + rail / 2 + (j + 0.5) * cellW;
      add("face", new THREE.BoxGeometry(thick - 0.06, ph, pw), 0, y, z);
      if (relief) add("face", new THREE.BoxGeometry(thick + 0.04, ph * 0.62, pw * 0.62), 0, y, z); // a raised inset, proud on both faces: a shadow line round it
    }
    for (let k = 0; k <= rows; k++) for (let j = 0; j < cols; j++) for (const dz of [-1, 0, 1]) for (const face of [-1, 1]) {
      add("boss", new THREE.SphereGeometry(0.11, 6, 3), face * thick / 2, rail / 2 + k * cellH, -w / 2 + rail / 2 + (j + 0.5) * cellW + dz * pw * 0.33);
    }
    return Object.entries(piece).map(([kind, geos]) => new THREE.Mesh(foldGeometries(geos), materials[kind]));
  };

  // Two things make stone sit on the ground rather than float a hand's width above it, and neither can come from the baked
  // map (too soft at this size) or the shadow map (too coarse): a band of shade where a wall meets the floor, and a patch of
  // dark under everything that stands on it. Both are laid as flat quads and multiplied into what is under them, so they take
  // the floor's colour at every hour instead of sitting on it as a grey drawing. Each kind is merged into a single mesh.
  const FOOT = 1.15, OUT = 0.035, skirts = [], patches = [];
  // A foot band on a wall face: from (ax, az) to (bx, bz) along it, standing on floor `y`, pushed `OUT` out along (nx, nz).
  const foot = (ax, az, bx, bz, nx, nz, y = F, h = FOOT) => {
    const ax2 = ax + nx * OUT, az2 = az + nz * OUT, bx2 = bx + nx * OUT, bz2 = bz + nz * OUT;
    skirts.push([[[ax2, y, az2], [bx2, y, bz2], [bx2, y + h, bz2], [ax2, y + h, az2]], [0, 0, Math.hypot(bx - ax, bz - az) / 6, 0, Math.hypot(bx - ax, bz - az) / 6, 1, 0, 1], [nx, 0, nz]]);
  };
  // A patch of dark under a thing, `size` metres square, centred on (x, z) on floor `y`.
  const patch = (x, z, size, y = F) => patches.push([
    [[x - size / 2, y + 0.02, z - size / 2], [x + size / 2, y + 0.02, z - size / 2], [x + size / 2, y + 0.02, z + size / 2], [x - size / 2, y + 0.02, z + size / 2]],
    [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 0],
  ]);

  for (const b of layout.boxes) {
    if (/zone|interior|space|ezrat|altar|kevesh|ulam|heichal|kodesh/.test(b.id)) continue;
    // The soreg's four boxes are the line it stands on; the lattice itself is built below (Middot 2:3).
    if (b.kind === "barrier") continue;
    const made = [];
    if (b.id === "geo-fifteen-steps") {
      const riserShade = mat("#a39a86"); // a band of shade at the foot of each riser, so fifteen steps read as fifteen
      for (let i = 0; i < 15; i += 1) {
        const stepW = b.sx * (1 - i / 15), stepH = b.sy / 15, cx = b.x - (b.sx * i) / 30, cy = b.y - b.sy / 2 + (i + 0.5) * stepH;
        made.push(block(stepW, stepH, b.sz, wall, cx, cy, b.z));
        made.push(block(0.05, stepH * 0.3, b.sz, riserShade, cx + stepW / 2 + 0.02, cy - stepH * 0.35, b.z));
      }
    } else if (FLOOR_AO.has(b.id) && fine && flag("ao2", true)) {
      courtAo ??= gradeStone(Object.assign(floors.court.clone(), { aoMap: bakedMap("courtyard/courtyard-ground-ao.jpg"), aoMapIntensity: 1 }), { contact: 0.55 });
      const floor = block(b.sx, b.sy, b.sz, courtAo, b.x, b.y, b.z);
      const pos = floor.geometry.attributes.position, uv1 = new Float32Array(pos.count * 2), { x0, x1, z0, z1 } = GROUND_AO;
      const nrm = floor.geometry.attributes.normal;
      for (let i = 0; i < pos.count; i += 1) {
        // The map is a top-down plan: a vertical face of the slab (its edge, seen from the platform below or from above) would read the wall's contact
        // shadow along its footprint and come out black, so the sides look up an open corner of the map instead.
        if (Math.abs(nrm.getY(i)) < 0.5) { uv1[2 * i] = 0.97; uv1[2 * i + 1] = 0.03; continue; }
        uv1[2 * i] = (pos.getX(i) + b.x - x0) / (x1 - x0); uv1[2 * i + 1] = 1 - (pos.getZ(i) + b.z - z0) / (z1 - z0);
      }
      floor.geometry.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2));
      made.push(floor);
    } else if (floors[b.kind]) made.push(block(b.sx, b.sy, b.sz, floors[b.kind], b.x, b.y, b.z));
    if (made.length) tag(b.id, made);
  }

  // The soreg: the lattice ten handbreadths high that stood inside the outer wall, with the thirteen breaches the kings of
  // Greece made in it (Middot 2:3). Its line is the layout's, ten cubits out from the courts; the screen itself — stone
  // posts, two rails and upright bars — is our reading of a lattice, and the wide gap on the east is where the way in
  // comes through. The Mishnah counts the breaches, not the gate: thirteen of 2.4 m, and one of 6 m for the walking, which
  // divide the ring into fourteen runs.
  const SOREG = { east: 96.15, west: -109.35, north: -105.15, south: -11.85, thickness: 0.3 };
  const SOREG_H = hands(10), BREACH = 2.4, WAY = 6.0;
  const [Lz, Lx] = [SOREG.south - SOREG.north, SOREG.east - SOREG.west];
  const perimeter = 2 * Lz + 2 * Lx;
  // Points along the ring, from the north-east corner eastward and south, in the order the visitor walks it.
  const around = (d) => {
    const t = ((d % perimeter) + perimeter) % perimeter;
    if (t <= Lz) return [SOREG.east, SOREG.north + t];
    if (t <= Lz + Lx) return [SOREG.east - (t - Lz), SOREG.south];
    if (t <= 2 * Lz + Lx) return [SOREG.west, SOREG.south - (t - Lz - Lx)];
    return [SOREG.west + (t - 2 * Lz - Lx), SOREG.north];
  };
  const ring = [
    { start: 0, gaps: [[18, BREACH], [40, BREACH], [59.5, WAY], [79.5, BREACH]] },
    { start: Lz, gaps: [[39, BREACH], [81, BREACH], [123, BREACH], [165, BREACH]] },
    { start: Lz + Lx, gaps: [[29, BREACH], [46, BREACH], [74, BREACH]] },
    { start: 2 * Lz + Lx, gaps: [[59, BREACH], [119, BREACH], [179, BREACH]] },
  ];
  const gaps = ring
    .flatMap((side) => side.gaps.map(([at, w]) => ({ start: side.start + at - w / 2, end: side.start + at + w / 2, w })))
    .sort((a, b) => a.start - b.start);
  // The runs between the gaps, each split where it turns a corner so that every piece of lattice is straight.
  const corners = [0, Lz, Lz + Lx, 2 * Lz + Lx, perimeter];
  const runs = [], pieces = [];
  for (let i = 0; i < gaps.length; i += 1) {
    const from = gaps[i].end, to = (i + 1 < gaps.length ? gaps[i + 1].start : gaps[0].start + perimeter);
    runs.push(to - from);
    let at = from;
    for (const c of [...corners, ...corners.map((x) => x + perimeter)]) {
      if (c <= at || c >= to) continue;
      pieces.push([at, c]);
      at = c;
    }
    pieces.push([at, to]);
  }
  const lattice = [], BAR = 0.5, POST = 0.26;
  for (const [a, b] of pieces) {
    const [x0, z0] = around(a), [x1, z1] = around(b);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = b - a;
    for (const y of [0.14, 0.86]) lattice.push([(x0 + x1) / 2, y, (z0 + z1) / 2, alongX ? len : 0.12, 0.08, alongX ? 0.12 : len]);
    const n = Math.max(1, Math.ceil(len / 4)), step = len / n;
    for (let i = 0; i < n; i += 1) {
      const [x, z] = around(a + i * step);
      lattice.push([x, SOREG_H / 2, z, alongX ? POST : SOREG.thickness, SOREG_H, alongX ? SOREG.thickness : POST]);
    }
    for (let t = a + BAR / 2; t < b - 0.08; t += BAR) {
      const [x, z] = around(t);
      lattice.push([x, SOREG_H / 2, z, 0.06, SOREG_H - 0.16, 0.06]);
    }
  }
  const latticeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), floors.barrier, lattice.length);
  const unitScale = new THREE.Vector3(), noTurn = new THREE.Quaternion(), seat = new THREE.Matrix4();
  lattice.forEach(([x, y, z, sx, sy, sz], i) => latticeMesh.setMatrixAt(i, seat.compose(new THREE.Vector3(x, y, z), noTurn, unitScale.set(sx, sy, sz))));
  g.add(latticeMesh);
  tag("soreg", latticeMesh);
  const soreg = {
    lines: { east: SOREG.east, west: SOREG.west, north: SOREG.north, south: SOREG.south },
    thickness: SOREG.thickness,
    breaches: gaps.filter((g) => g.w === BREACH).length,
    segments: runs.length,
    lengths: runs.map((r) => +r.toFixed(4)),
    widths: gaps.map((g) => g.w),
    perimeter: +perimeter.toFixed(4),
  };

  // Instanced repeats: merlons on the walls and the columns of the court.
  const merlons = [], wallMerlons = [], columns = [];
  const wallParts = [], wallRuns = []; // the tall walls, so a finer kit of dressed-stone bays can stand in for them
  const crenellate = (x0, x1, z0, z1, y, into = merlons) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 3.25));
    for (let i = 0; i <= n; i += 1) into.push([x0 + ((x1 - x0) * i) / n, y + 0.6875, z0 + ((z1 - z0) * i) / n]);
  };
  const WALL_T = 2;
  const run = (x0, x1, z0, z1, y0, h, t = WALL_T, material = wall) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const tall = h >= 8.75 && t === WALL_T;
    const part = span(alongX ? x0 : x0 - t / 2, alongX ? x1 : x1 + t / 2, y0, y0 + h, alongX ? z0 - t / 2 : z0, alongX ? z1 + t / 2 : z1, material);
    crenellate(x0, x1, z0, z1, y0 + h, tall ? wallMerlons : merlons);
    if (tall) { wallParts.push(part); wallRuns.push({ x0, x1, z0, z1, y0, h }); }
    return part;
  };

  const pilasterGate = fine ? pbrStone(kit.front, "#d9d0bd", {}, { macro: 0.05 }) : front;
  // The inner court's walls and the gatehouse on the east (the gate Yonatan's father keeps).
  const W = 10, [x0, x1, z0, z1] = [-103.2, 9, -99, -18];
  tag("court-walls", [
    run(x0, x1 + 1, z0, z0, F, W),
    run(x0, x1 + 1, z1, z1, F, W),
    run(x0, x0, z0, z1, F, W),
    run(x1, x1, z0, -66.25, F, W),
    run(x1, x1, -50.75, z1, F, W),
    span(7.375, 11.125, F, F + 16.75, -66.25, -61.5, wall),
    span(7.375, 11.125, F, F + 16.75, -55.5, -50.75, wall),
    span(7.375, 11.125, F + cubits(20), F + 16.75, -61.5, -55.5, wall),
  ]);
  crenellate(x1, x1, -66.25, -50.75, F + 16.75);
  // The gate's lintel (Middot 2:3: every gate of the court had one, and the text does not say of what). Ours is one dressed
  // stone, set a little proud of the piers and a cubit and a half deep, over the stated twenty cubits, like the heavy lintels of the Herodian gates on the Mount; it was
  // a gold slab, which read as painted timber and contradicted the one gate whose metal the text says stayed bronze (T061).
  span(7.125, 11.375, F + cubits(20), F + cubits(20) + cubits(1.5), -62.25, -54.75, wall);
  // The gatehouse's east face, dressed (imagined): a string course, a corona with a shadow under it, pilasters on the piers with bronze-gold capitals, a frieze band over the lintel.
  tag("court-walls", [
    span(11.0, 11.5, F + 13.6, F + 14.1, -66.5, -50.5, front), span(11.0, 11.9, F + 16.0, F + 16.5, -66.6, -50.4, front), span(11.0, 11.7, F + 15.5, F + 16.0, -66.5, -50.5, front),
    span(11.0, 11.55, F, F + 13.6, -66.25, -64.75, pilasterGate), span(11.0, 11.55, F, F + 13.6, -52.25, -50.75, pilasterGate),
    span(11.0, 11.75, F + 12.0, F + 13.6, -66.4, -64.6, plate), span(11.0, 11.75, F + 12.0, F + 13.6, -52.4, -50.6, plate),
    span(11.0, 11.5, F + cubits(21.5), F + cubits(21.5) + 0.7, -62.5, -54.5, plate),
  ]);
  // The gate's two chambers (Middot 1:4: one on its right, the dresser Pinchas's, one on its left, the griddle-cake makers'): the text gives
  // their number and their names, not their size or their look. Ours stand either side of the piers, 18 cubits wide and between the wall's
  // height and the gatehouse's, each with a string course, a corona, a parapet and one window (imagined), so the gatehouse reads as a gatehouse.
  for (const [za, zb] of [[-75.25, -66.25], [-50.75, -41.75]]) {
    const zc = (za + zb) / 2, c0 = Math.min(za, zb), c1 = Math.max(za, zb);
    tag("court-walls", [
      span(8, 10.9, F, F + 13.0, c0, c1, front),
      span(10, 11.2, F - 4.5, F + 1.1, c0, c1, front), // a plinth that stands on the women's court's floor (4.5 m below the court's), not in the air
      span(10.9, 11.25, F + 6.4, F + 6.85, c0, c1, front), // string course
      span(10.9, 11.35, F + 12.2, F + 12.7, c0 - 0.15, c1 + 0.15, front), // corona
      span(10.9, 11.1, F + 12.7, F + 13.0, c0 - 0.15, c1 + 0.15, front),
      span(8, 10.9, F + 13.0, F + 13.9, c0, c0 + 0.5, front), span(8, 10.9, F + 13.0, F + 13.9, c1 - 0.5, c1, front), // parapet, east face and ends
      span(10.4, 10.9, F + 13.0, F + 13.9, c0, c1, front),
      span(10.88, 11.0, F + 7.7, F + 9.9, zc - 0.55, zc + 0.55, dark), // the window
      span(10.88, 11.14, F + 9.9, F + 10.2, zc - 0.8, zc + 0.8, front), span(10.88, 11.14, F + 7.4, F + 7.7, zc - 0.8, zc + 0.8, front), // its lintel and sill
    ]);
  }
  // The gate Yonatan's father keeps is ten cubits wide and twenty high (Middot 2:3), the gap between the piers.
  opening("gate.nicanor", [7.375, 11.125], [F, F + cubits(20)], [-61.5, -55.5]);
  // The feet of the inner court's walls: the four of them, then the gatehouse's piers, which stand proud of the east wall.
  foot(-102.2, -98, 8, -98, 0, 1);
  foot(-102.2, -19, 8, -19, 0, -1);
  foot(-102.2, -98, -102.2, -19, 1, 0);
  foot(8, -98, 8, -66.25, -1, 0);
  foot(8, -50.75, 8, -19, -1, 0);
  foot(7.375, -66.25, 7.375, -61.5, -1, 0);
  foot(7.375, -55.5, 7.375, -50.75, -1, 0);
  // Two bronze leaves, five cubits each (the sources give neither their number nor their divisions), stand open against the
  // east faces of the piers, hung from the jambs. Panels and bosses are our reading of a door.
  const gateLeaf = [];
  for (const side of [-1, 1]) {
    for (const m of panelled({ w: cubits(5), h: 11.5, rows: 4, cols: 2, thick: 0.25, relief: true }, [11.125 + 0.05 + 0.125, F, AZ + side * (3 + cubits(5) / 2)], { face: corinthian, frame: cedar, boss: corinthian })) { g.add(m); gateLeaf.push(m); }
  }
  tag("nicanor-gate", gateLeaf);
  // Red clay tiles in courses, drawn in code, on a pitched roof (a prism along x, its ridge over the middle of the stoa).
  const tileMap = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g2 = c.getContext("2d");
    g2.fillStyle = "#c0764a"; g2.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r += 1) for (let k = 0; k < 4; k += 1) {
      const x = k * 32 + (r % 2) * 16, y = r * 16, t = 0.88 + ((r * 7 + k * 13) % 5) * 0.045;
      g2.fillStyle = `rgb(${Math.round(190 * t)},${Math.round(112 * t)},${Math.round(72 * t)})`; g2.fillRect(x + 1, y + 1, 30, 14);
      g2.fillStyle = "rgba(60,30,18,.35)"; g2.fillRect(x, y + 14, 32, 2); g2.fillRect(x + 31, y, 1, 16);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  })();
  const tiles = new THREE.MeshStandardMaterial({ color: "#ffffff", map: tileMap, roughness: 0.78 });
  const pitchedRoof = (x0, x1, z0, z1, y0, rise) => {
    const zm = (z0 + z1) / 2, L = (x1 - x0) / 2.4, slope = Math.hypot(zm - z0, rise) / 2.4;
    const v = [], uv = [], idx = [];
    const slopeQuad = (za, zb2, ya, yb) => { const n = v.length / 3; v.push(x0, ya, za, x1, ya, za, x1, yb, zb2, x0, yb, zb2); uv.push(0, 0, L, 0, L, slope, 0, slope); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    slopeQuad(z0, zm, y0, y0 + rise); slopeQuad(z1, zm, y0, y0 + rise);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    geo.computeVertexNormals();
    tiles.side = THREE.DoubleSide; const m = new THREE.Mesh(geo, tiles); m.castShadow = true; m.receiveShadow = true; g.add(m);
    return m;
  };
  // Colonnades along the north and south walls.
  const colonnade = [];
  for (const [zc, zw] of [[-94.25, -97], [-22.75, -20]]) {
    for (let x = -100; x <= 5.25; x += 5.25) columns.push([x, F + 3.875, zc]);
    colonnade.push(span(-102, 6.75, F + 7.75, F + 8.625, Math.min(zc, zw) - 1.5, Math.max(zc, zw) + 1.125, wall));
    const za = Math.min(zc, zw) - 1.875, zb = Math.max(zc, zw) + 1.5;
    if (zc > -50) colonnade.push(pitchedRoof(-102, 6.75, za, zb, F + 8.625, 1.5)); // the south stoa's roof is red and pitched (decision stoa-roofs)
    else colonnade.push(span(-102, 6.75, F + 8.625, F + 9.1, za, zb, front), span(-102, 6.75, F + 9.1, F + 9.5, za - 0.1, za + 0.25, front), span(-102, 6.75, F + 9.1, F + 9.5, zb - 0.25, zb + 0.1, front)); // the others are white and flat, with a low parapet
  }
  // The women's court below the fifteen steps, the Mount's outer wall.
  const WF = WOMEN;
  tag("womens-court-walls", [
    run(9, 90, -99, -99, WF, 8.75),
    run(9, 90, -18, -18, WF, 8.75),
    run(90, 90, -99, -61.5, WF, 8.75),
    run(90, 90, -55.5, -18, WF, 8.75),
    span(88.25, 91.75, WF + 8.75, WF + cubits(20), -63.25, -53.75, wall),
  ]);
  // Its gate to the hel is a gate like the others: ten cubits wide and twenty high (Middot 2:3).
  opening("gate.womens-court", [88.25, 91.75], [WF, WF + cubits(20)], [-61.5, -55.5]);
  // The women's court's walls, on its own floor.
  foot(9, -98, 88, -98, 0, 1, WF);
  foot(9, -19, 88, -19, 0, -1, WF);
  foot(89, -98, 89, -61.5, -1, 0, WF);
  foot(89, -55.5, 89, -19, -1, 0, WF);
  // The twelve steps from the hel up to the women's court at its east gate (Middot 2:3), half a cubit the rise and half
  // the tread. They are the only way up from the Mount's terrace, so the gate stays walkable at the corrected height.
  const helSteps = [];
  for (let i = 0; i < 12; i += 1) {
    helSteps.push(span(90 + cubits(i * 0.5), 90 + cubits(i * 0.5 + 0.5), HEL, WOMEN - cubits(i * 0.5), -61.5, -55.5, wall));
  }
  tag("hel-steps", helSteps);
  const parapet = [];
  for (const [a, b2, c, d] of [[-150, 150, -150, -150], [-150, 150, 150, 150], [-150, -150, -150, 150], [150, 150, -150, 150]]) parapet.push(run(a, b2, c, d, 0, 1.4, 1.5, plinth)); // a parapet on the Mount's edge, so the city can be seen
  tag("mount-parapet", parapet);

  const merlonMesh = new THREE.InstancedMesh(fine ? tileBox(1.5, 1.375, 1.5, wall.userData.tile) : new THREE.BoxGeometry(1.5, 1.375, 1.5), wall, merlons.length);
  const wallMerlonMesh = new THREE.InstancedMesh(fine ? tileBox(1.5, 1.375, 1.5, wall.userData.tile) : new THREE.BoxGeometry(1.5, 1.375, 1.5), wall, wallMerlons.length);
  wallMerlons.forEach((p, i) => wallMerlonMesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  g.add(wallMerlonMesh);
  const columnMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.625, 0.725, 7.75, 10), marble, columns.length);
  const m4 = new THREE.Matrix4();
  merlons.forEach((p, i) => merlonMesh.setMatrixAt(i, m4.makeTranslation(...p)));
  columns.forEach((p, i) => columnMesh.setMatrixAt(i, m4.makeTranslation(...p)));
  g.add(merlonMesh, columnMesh);
  // The parapet's crenellations are one instanced mesh for all four runs, so they join the parapet here: the view must mark
  // the whole edge as inferred, not a dark band with pale teeth on top.
  tag("mount-parapet", merlonMesh);
  // One patch at the foot of every column of the two colonnades, in one instanced mesh: the shafts stand in the paving.
  const columnFeet = new THREE.InstancedMesh(contactGeometry(), contactMaterial(), Math.max(1, columns.length));
  const quatFlat = new THREE.Quaternion(), scaleFoot = new THREE.Vector3(1.9, 1, 1.9);
  columns.forEach((p, i) => columnFeet.setMatrixAt(i, m4.compose(new THREE.Vector3(p[0], F + 0.02, p[2]), quatFlat, scaleFoot)));
  columnFeet.count = columns.length;
  columnFeet.renderOrder = 2;
  g.add(columnFeet);
  tag("colonnades", colonnade, columnMesh);
  tag("court-walls", wallMerlonMesh); // one instanced mesh crenellates both courts' walls

  // The Sanctuary: a tall white front with a great open porch, and the golden doors set deep inside it. The house is a
  // hundred cubits high, its doorway ten cubits wide and twenty high (Middot 4:1); the porch is eleven cubits deep with a
  // wall of five before it, and its gate is the one gate that is not 20 by 10: it is forty cubits high and twenty wide
  // (Middot 3:7). The hall is forty cubits long, twenty wide and forty high (Middot 4:7).
  const H = places.HEICHAL;
  const BX = H.door[1]; // the golden doors, in the front wall of the house
  const FX = metres(BX + cubits(16)); // the front face of the porch: eleven cubits of porch and five of wall
  const ROOF = metres(F + cubits(100));
  const [PZ0, PZ1] = [H.z0, H.z1]; // the porch's great gate, twenty cubits wide
  const PH = cubits(40);
  const [DZ0, DZ1] = [H.door[2], H.door[3]];
  const DH = cubits(20);
  const HY = metres(F + cubits(40));
  const porch = MB ? [
    span(BX, FX, F, F + PT, -79.5, PZ0, front),
    span(BX, FX, F, F + PT, PZ1, -37.5, front),
    span(BX, FX, F + PH, F + PT, PZ0, PZ1, front),
    span(BX, FX, F, F + WH, -88.5, -79.5, front),
    span(BX, FX, F, F + WH, -37.5, -28.5, front),
  ] : [
    span(BX, FX, F, ROOF, -88.5, PZ0, front),
    span(BX, FX, F, ROOF, PZ1, -28.5, front),
    span(BX, FX, F + PH, ROOF, PZ0, PZ1, front),
  ];
  // The doorway's depth (the wall, six cubits), then the hall: forty cubits long, twenty wide and forty high (Mishnah
  // Middot 4:7), its walls overlaid with gold (Middot 4:1). Behind the outer curtain the building is solid: nothing
  // beyond it is modelled, so no angle can show it.
  const house = [
    span(H.x1, BX, F, ROOF, -79.5, DZ0, white),
    span(H.x1, BX, F, ROOF, DZ1, -37.5, white),
    span(H.x1, BX, F + DH, ROOF, DZ0, DZ1, white),
    span(-96.5, H.x1, F, ROOF, -79.5, H.z0, white),
    span(-96.5, H.x1, F, ROOF, H.z1, -37.5, white),
    span(H.x0 - 0.75, H.x1, HY, ROOF, H.z0, H.z1, white),
    span(-96.5, H.inner - 0.1, F, ROOF, H.z0, H.z1, white),
  ];
  const leaf = new THREE.MeshStandardMaterial({ color: "#e2b85c", emissive: "#3a2808", map: ashlar, roughness: 0.4, metalness: 0.7 });
  const goldSkin = [
    span(H.x0, H.x1, F, HY, H.z0, H.z0 + 0.06, leaf),
    span(H.x0, H.x1, F, HY, H.z1 - 0.06, H.z1, leaf),
    span(H.x1 - 0.06, H.x1, F, HY, H.z0, DZ0, leaf),
    span(H.x1 - 0.06, H.x1, F, HY, DZ1, H.z1, leaf),
    span(H.x1 - 0.06, H.x1, F + DH, HY, DZ0, DZ1, leaf),
    span(H.x0, H.x1, HY - 0.06, HY, H.z0, H.z1, leaf),
  ];
  const floorSkin = span(H.x0, H.x1, F, F + 0.025, H.z0, H.z1, leaf); // the floor, gold as well
  goldSkin.push(floorSkin);
  tag("heichal", porch, house, goldSkin);
  part("sanctuary", porch, house, goldSkin);
  part("porch", porch);
  part("sanctuary.floor", floorSkin);
  // Two curtains a cubit apart (Mishnah Yoma 5:1; Rabbi Yose says one). Woven colours are imagined.
  const weave = curtainTexture();
  weave.repeat.set(3, 1);
  const cloth = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.95 });
  const veils = [];
  for (const x of [H.curtain, H.inner]) veils.push(put(new THREE.BoxGeometry(0.08, HY - F, H.z1 - H.z0), cloth, x - 0.04, (F + HY) / 2, AZ, g));
  tag("curtains", veils);
  // The amah traksin: the clear space between the two curtains, which is the dimension Yoma 5:1 states.
  opening("curtains", [H.inner, H.curtain], [F, HY], [H.z0, H.z1]);
  span(H.x0 + 0.06, H.x0 + 0.31, HY - 0.75, HY - 0.375, H.z0, H.z1, gold); // the rod it hangs from
  // The menorah, its lamps along the length of the house (Menachot 11:6), and the stone with three steps before it
  // on which the priest stands to tend the lamps (Tamid 3:9). Its shape is drawn from the usual picture; its height is
  // the eighteen handbreadths the standard is anchored to.
  const MX = -65.25, MZ = -54.875, MY = metres(F + hands(18));
  const menorah = new THREE.Group();
  menorah.position.set(MX, F, MZ);
  put(new THREE.CylinderGeometry(0.06, 0.06, hands(18), 8), gold, 0, hands(9), 0, menorah);
  put(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 8), gold, 0, 0.11, 0, menorah);
  for (const r of [0.18, 0.33, 0.48]) {
    const arm = put(new THREE.TorusGeometry(r, 0.035, 5, 16, Math.PI), gold, 0, hands(18), 0, menorah);
    arm.rotation.z = Math.PI;
  }
  const lamps = [];
  for (const dx of [-0.48, -0.33, -0.18, 0, 0.18, 0.33, 0.48]) {
    put(new THREE.CylinderGeometry(0.05, 0.035, 0.06, 8), gold, dx, hands(18) - 0.03, 0, menorah);
    lamps.push(put(new THREE.ConeGeometry(0.035, 0.12, 5), flame("#ffc35a", 0.95), MX + dx, MY + 0.13, MZ, g));
  }
  g.add(menorah);
  tag("menorah", menorah);
  const menorahSteps = [];
  for (let i = 0; i < 3; i += 1) menorahSteps.push(block(0.7 - i * 0.2, 0.12, 0.7, marble, MX + 1.5 - i * 0.125, F + 0.06 + i * 0.12, MZ));
  tag("menorah-steps", menorahSteps);
  const lampGlow = halo("#ffcf7a", 2.6, 0.55, g);
  lampGlow.position.set(MX, MY + 0.14, MZ);
  // The golden altar of incense, with its horns, and a thread of smoke.
  const golden = [block(0.48, 0.96, 0.48, gold, MX + 1.5, F + 0.48, AZ), block(0.3, 0.03, 0.3, glow("#ff7a2a"), MX + 1.5, F + 0.975, AZ)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) golden.push(block(0.08, 0.1, 0.08, gold, MX + 1.5 + sx * 0.2, F + 1.01, AZ + sz * 0.2));
  tag("golden-altar", golden);
  // The table of gold with the bread on it always (Menachot 11:7): two rows of six, two cups of frankincense.
  const TZ = -62, bread = mat("#d9a35e"), table = [block(0.96, 0.06, 0.48, gold, MX, F + 0.72, TZ)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.push(block(0.05, 0.69, 0.05, gold, MX + sx * 0.44, F + 0.345, TZ + sz * 0.2));
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) table.push(block(0.4, 0.075, 0.3, bread, MX + sx * 0.24, F + 0.79 + i * 0.085, TZ));
    table.push(put(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 8), gold, MX + sx * 0.24, F + 1.32, TZ, g));
  }
  tag("table", table);
  // In the porch, by the doorway of the house, a table of marble and a table of gold (Menachot 11:7).
  const porchTables = [];
  for (const [x, m] of [[-44.5, marble], [-42.25, gold]]) {
    porchTables.push(block(0.96, 0.08, 0.48, m, x, F + 0.72, -53.9375));
    porchTables.push(block(0.7, 0.68, 0.3, m, x, F + 0.34, -53.9375));
  }
  tag("porch-tables", porchTables);
  // The Sanctuary's foot: the plinth's east face and its two ends, and the side walls of the porch and of the hall, which
  // stand on one line either side of the doorway. Inside, the hall's floor is the gold one, that much above the court.
  foot(FX + 0.65, -88.5, FX + 0.65, PZ0 - 2.4, 1, 0);
  foot(FX + 0.65, PZ1 + 2.4, FX + 0.65, -28.5, 1, 0);
  foot(FX - 0.06, -88.5, FX + 0.65, -88.5, 0, -1);
  foot(FX - 0.06, -28.5, FX + 0.65, -28.5, 0, 1);
  foot(H.x0 + 0.1, H.z0, FX, H.z0, 0, 1);
  foot(H.x0 + 0.1, H.z1, FX, H.z1, 0, -1);
  // The porch gate's frame: gold plate piers 2.4 m wide and a plate band over the opening, and the opening's two reveals lined with plate
  // for the first three metres of the wall's thickness, so the front has depth and the gold turns the corner.
  const frame = [];
  for (const z of [PZ0 - 1.2, PZ1 + 1.2]) frame.push(span(FX, FX + 0.625, F, F + PH + 1.5, z - 1.2, z + 1.2, plate));
  frame.push(span(FX, FX + 0.625, F + PH, F + PH + 1.5, PZ0 - 2.4, PZ1 + 2.4, plate));
  frame.push(span(FX - 3, FX, F, F + PH, PZ0, PZ0 + 0.05, plate), span(FX - 3, FX, F, F + PH, PZ1 - 0.05, PZ1, plate));
  tag("heichal", frame);
  // Five tiers of timber lintels over the porch gate (Middot 3:7): each projects a cubit on either side beyond the one below, so the
  // top is thirty cubits wide over the gate's twenty, with a course of stone between each pair. Timber thickness, the stone course's
  // height and how far they stand from the wall are ours.
  const PZC = (PZ0 + PZ1) / 2, TIER_H = cubits(1.5), COURSE_H = cubits(1);
  const timber = ["#6e4526", "#744828", "#6a4224", "#714626", "#684023"].map((c) => mat(c, { roughness: 0.82 }));
  const lintels = [], lintelStone = [];
  let yL = F + PH + 1.5, topWidth = 0;
  for (let i = 0; i < 5; i += 1) {
    const half = (PZ1 - PZ0) / 2 + cubits(i + 1);
    topWidth = 2 * half;
    lintels.push(span(FX - 0.1, FX + 0.9, yL, yL + TIER_H, PZC - half, PZC + half, timber[i]));
    for (const end of [-1, 1]) lintels.push(span(FX - 0.1, FX + 0.92, yL + 0.04, yL + TIER_H - 0.04, PZC + end * half - 0.03, PZC + end * half + 0.03, dark)); // end grain
    yL += TIER_H;
    if (i < 4) { lintelStone.push(span(FX - 0.1, FX + 0.45, yL, yL + COURSE_H, PZC - half, PZC + half, front)); yL += COURSE_H; }
  }
  if (Math.abs(topWidth - cubits(30)) > 1e-6) throw new Error("the lintel tiers do not add up to the thirty cubits the sources state");
  tag("lintel-tiers", lintels, lintelStone);
  part("lintel.top", lintels[lintels.length - 3]);
  // The flat front's massing (spec 006 round 2; the owner chose the flat 100 x 100 cubit front, as in the Institute's paintings). Middot 4:6
  // gives the heights: plinth 6 cubits, 40, a belt of 5, 40, a belt of 5, a parapet of 3 and spikes of 1. The profiles of the plinth, the
  // belts, the entablature and the coping are ours; the spikes and the parapet carry the fact. Every moulding projects from the front
  // face at FX, so the wall casts a real shadow on itself under the sun.
  const FZ0 = -88.5, FZ1 = -28.5;
  const mouldings = [];
  const band = (y0, y1, proj, material, [za, zb] = [FZ0, FZ1]) => mouldings.push(span(FX - 0.05, FX + proj, F + y0, F + y1, za, zb, material));
  const FRONT = { x0: FX, za: FZ0, zb: FZ1, ret: BX };
  const wrapBand = (y0, y1, proj, material, o = FRONT) => {
    mouldings.push(span(o.x0 - 0.05, o.x0 + proj, F + y0, F + y1, o.za - proj, o.zb + proj, material));
    for (const [za, zb] of [[o.za - proj, o.za + 0.05], [o.zb - 0.05, o.zb + proj]]) mouldings.push(span(o.ret, o.x0 + proj, F + y0, F + y1, za, zb, material)); // the returns down both sides
  };
  const PZC2 = (PZ0 + PZ1) / 2;
  const sides = [[FZ0, PZ0 - 2.4], [PZ1 + 2.4, FZ1]]; // either side of the gate's gold piers
  for (const zs of sides) { // the plinth: six cubits, a footing, a stepped body and a moulded top
    band(0, 0.5, 0.6, front, zs); band(0.5, 3.0, 0.35, front, zs); band(3.0, 3.6, 0.65, front, zs);
  }
  const beltSides = MB ? [[-79.5, PZC2 - 11.2], [PZC2 + 11.2, -37.5]] : [[FZ0, PZC2 - 11.2], [PZC2 + 11.2, FZ1]]; // the first belt (five cubits at 27.6 m), broken where the lintels and the pillars stand
  for (const zs of beltSides) { band(27.6, 28.2, 0.3, front, zs); band(29.4, 30.0, 0.3, front, zs); band(30.0, 30.6, 0.7, front, zs); }
  // The second belt is the entablature (three metres): architrave, a gold frieze, dentils, a cyma and the corona; then the parapet (1.8 m) with its coping.
  const pilasterStone = fine ? pbrStone(kit.front, "#d9d0bd", {}, { macro: 0.05 }) : front; // a shade darker than the wall, so a pilaster reads as one
  const crown = (top, o) => { // architrave, gold frieze, dentils, cyma, corona and coping, under `top` (metres above the floor)
    wrapBand(top - 4.8, top - 3.9, 0.35, front, o); wrapBand(top - 3.9, top - 2.7, 0.2, plate, o); wrapBand(top - 2.7, top - 2.3, 0.5, front, o); wrapBand(top - 2.3, top - 2.0, 0.9, front, o); wrapBand(top - 2.0, top - 1.8, 1.25, front, o);
    wrapBand(top - 0.3, top, 0.4, front, o);
    const n = Math.floor((o.zb - o.za) / 0.6), d = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), front, n);
    for (let i = 0; i < n; i += 1) d.setMatrixAt(i, m4.makeTranslation(o.x0 + 0.5, F + top - 2.5, o.za + 0.3 + i * 0.6));
    g.add(d);
    mouldings.push(d);
  };
  if (MB) {
    crown(PT, { x0: FX, za: -79.5, zb: -37.5, ret: BX });
    crown(WH, { x0: FX, za: FZ0, zb: -79.5, ret: BX });
    crown(WH, { x0: FX, za: -37.5, zb: FZ1, ret: BX });
    crown(60, { x0: BX, za: -79.5, zb: -37.5, ret: BX - 30 }); // the tower's own entablature, on its own front face
    // Parapets on the porch's and the wings' roofs, a cubit and a half high, with coping; the upper chamber's string course (gold), its tall recessed-looking panels (frames
    // that catch the shadow), and corner pilasters with gold capitals. The panels and the pilasters are imagined (the upper chamber had no windows on its front in any reading).
    const par = (za, zb, top, ez0 = true, ez1 = true) => {
      mouldings.push(span(FX - 0.6, FX + 0.1, F + top, F + top + 1.5, za, zb, front), span(FX - 0.7, FX + 0.25, F + top + 1.5, F + top + 1.75, za - 0.1, zb + 0.1, front));
      if (ez0) mouldings.push(span(BX, FX, F + top, F + top + 1.5, za, za + 0.6, front));
      if (ez1) mouldings.push(span(BX, FX, F + top, F + top + 1.5, zb - 0.6, zb, front));
    };
    par(-79.5, -37.5, PT); par(FZ0, -79.5, WH, true, false); par(-37.5, FZ1, WH, false, true);
    const U0 = F + PT + 1.75, U1 = F + 55.2; // the tower's free face above the porch's parapet
    mouldings.push(span(BX - 0.05, BX + 0.45, F + 47.0, F + 47.5, -79.7, -37.3, plate), span(BX - 0.05, BX + 0.6, F + 47.5, F + 48.2, -79.8, -37.2, front)); // string course
    for (let i = 0; i < 5; i += 1) {
      const zc = -75.3 + 8.4 * i;
      for (const [y0, y1] of [[U0 + 1.5, F + 45.5], [F + 49.5, U1 - 1.5]]) {
        const w = 3.2;
        mouldings.push(span(BX - 0.05, BX + 0.3, y0, y1, zc - w, zc - w + 0.45, front), span(BX - 0.05, BX + 0.3, y0, y1, zc + w - 0.45, zc + w, front), span(BX - 0.05, BX + 0.3, y0, y0 + 0.45, zc - w, zc + w, front), span(BX - 0.05, BX + 0.3, y1 - 0.45, y1, zc - w, zc + w, front));
        mouldings.push(span(BX - 0.05, BX + 0.12, y0 + 0.45, y1 - 0.45, zc - w + 0.45, zc + w - 0.45, plate)); // a field of gold plate in every panel (Josephus, War 5.222: the front "covered all over with plates of gold"; which fields, and how many, are ours)
      }
    }
    for (const z of [-78.7, -38.3]) { mouldings.push(span(BX, BX + 0.7, U0, U1, z - 0.8, z + 0.8, pilasterStone), span(BX, BX + 0.95, U1 - 3, U1, z - 1.05, z + 1.05, plate)); }
  } else crown(60, FRONT);
  tag("front-mouldings", mouldings);
  // Pilasters in the front ashlar from the plinth to the entablature, with gold plate capitals.
  for (const z of [-83.75, -71.5, -45.5, -33.25]) {
    const top = MB && (z < -79.5 || z > -37.5) ? WH : PT;
    span(FX, FX + 0.95, F + 3.6, F + top - 4.8, z - 1.625, z + 1.625, pilasterStone);
    span(FX, FX + 1.15, F + top - 7.8, F + top - 4.8, z - 2, z + 2, plate);
  }
  // Wings: the 15 cubits either side (Middot 4:7), with a row of small square windows with lintels and sills; the sizes are ours.
  const wingWindows = [], windowDark = mat("#4a3f33", { roughness: 1 });
  for (const [z, y] of MB ? [[-87.0, 5.6], [-80.8, 5.6], [-30.0, 5.6], [-36.2, 5.6]] : [[-87.0, 9.0], [-80.8, 9.0], [-87.0, 15.0], [-80.8, 15.0], [-30.0, 9.0], [-36.2, 9.0], [-30.0, 15.0], [-36.2, 15.0]]) {
    wingWindows.push(span(FX - 0.02, FX + 0.04, F + y, F + y + 1.4, z - 0.45, z + 0.45, windowDark));
    wingWindows.push(span(FX - 0.02, FX + 0.3, F + y + 1.4, F + y + 1.7, z - 0.7, z + 0.7, front));
    wingWindows.push(span(FX - 0.02, FX + 0.3, F + y - 0.25, F + y, z - 0.65, z + 0.65, front));
  }
  tag("porch-wings", wingWindows);
  // The two pillars flanking the entrance, free-standing on stone bases: a fluted shaft of about forty cubits and a gold capital (an Institute
  // reading; the height, the fluting and the capital are imagined). The shaft is a lathed cylinder with twenty-four flutes cut by radius.
  const pillarStone = fine ? pbrStone(kit.front, "#ecd5ca", {}, { macro: 0.05 }) : marble;
  const pillars = [];
  const pillar = (cx, cz) => {
    const R0 = 0.9, R1 = 0.8, Y0 = F + 1.0, Y1 = F + 24.0;
    const geo = new THREE.CylinderGeometry(R1, R0, Y1 - Y0, 96, 4, true);
    const pp = geo.attributes.position, uvs = geo.attributes.uv;
    for (let i = 0; i < pp.count; i += 1) {
      const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      const k = 1 - 0.055 * Math.pow(Math.max(0, Math.cos(a * 24)), 2);
      pp.setXYZ(i, x / r * r * k, pp.getY(i), z / r * r * k);
      uvs.setXY(i, (a + Math.PI) / (2 * Math.PI), (pp.getY(i) + (Y1 - Y0) / 2) / 5.65);
    }
    geo.computeVertexNormals();
    pillars.push(put(geo, pillarStone, cx, (Y0 + Y1) / 2, cz, g));
    pillars.push(block(2.6, 1.0, 2.6, front, cx, F + 0.5, cz), block(2.2, 0.25, 2.2, front, cx, F + 1.125, cz));
    pillars.push(put(new THREE.TorusGeometry(R0 + 0.04, 0.12, 6, 24).rotateX(Math.PI / 2), plate, cx, Y0 + 0.1, cz, g));
    pillars.push(put(new THREE.TorusGeometry(R1 + 0.03, 0.1, 6, 24).rotateX(Math.PI / 2), plate, cx, Y1 - 0.05, cz, g));
    pillars.push(put(new THREE.CylinderGeometry(1.2, 0.82, 1.9, 24), plate, cx, Y1 + 1.0, cz, g)); // the capital's bell
    for (let k = 0; k < 16; k += 1) { // acanthus leaves round the bell: two rings of eight
      const ring = k < 8 ? 0 : 1, a = (k % 8) * Math.PI / 4 + ring * Math.PI / 8, rr = ring ? 1.05 : 0.9;
      const leaf = put(new THREE.BoxGeometry(0.38, ring ? 0.9 : 0.8, 0.1), plate, cx + Math.cos(a) * rr, Y1 + 0.55 + ring * 0.7, cz + Math.sin(a) * rr, g);
      leaf.rotation.set(0, -a + Math.PI / 2, 0.0); leaf.rotateX(-0.28);
      pillars.push(leaf);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pillars.push(put(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 10).rotateZ(Math.PI / 2), plate, cx + sx * 1.15, Y1 + 1.75, cz + sz * 1.15, g)); // the corner volutes
    pillars.push(block(2.8, 0.35, 2.8, plate, cx, Y1 + 2.55, cz)); // the abacus
  };
  for (const side of [-1, 1]) pillar(FX + 3.0, PZC2 + side * 10.2);
  tag("porch-columns", pillars);
  // The parapet's gold spikes, a cubit high (Middot 4:6): a row along the front lip and one along the back, at the top of the coping.
  const spikes = [];
  const [sz0, sz1, sxs] = MB ? [-79.5, -37.5, [BX + 0.1, -96.0]] : [FZ0, FZ1, [FX + 0.1, BX + 0.3]];
  for (let z = sz0 + 0.45; z <= sz1 - 0.4; z += 0.9) for (const x of sxs) spikes.push([x, ROOF + 0.3, z]);
  if (MB) { // gold spikes along the porch's and the wings' parapets as well
    for (const [za, zb, top] of [[-79.5, -37.5, PT], [FZ0, -79.5, WH], [-37.5, FZ1, WH]]) for (let z = za + 0.45; z <= zb - 0.4; z += 0.9) spikes.push([FX - 0.3, F + top + 1.75 + 0.3, z]);
  }
  // Bigger than the cubit the text gives, for now (owner, 2026-10-30: the look first, proportions later), in a brighter, slightly self-lit
  // gold so the bloom catches them, and a twinkle of sun glints on them: three groups pulsing out of phase (animated in world-scene.js).
  const spikeGold = new THREE.MeshStandardMaterial({ color: "#f0c24a", emissive: "#8a5e10", roughness: 0.2, metalness: 0.9 });
  const spikeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 1.5, 4), spikeGold, spikes.length);
  spikes.forEach((p, i) => spikeMesh.setMatrixAt(i, m4.makeTranslation(p[0], p[1] + 0.45, p[2])));
  g.add(spikeMesh);
  tag("front-parapet", spikeMesh);
  const glints = [0, 1, 2].map((k) => {
    const pts = spikes.filter((_, i) => i % 3 === k).map((p) => [p[0], p[1] + 1.1, p[2]]);
    const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ map: haloTexture(), color: "#fff0c0", size: 6, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    points.frustumCulled = false;
    g.add(points);
    return points;
  });
  // The great gate: gold frame, four leaves that swing into the house, light behind them, and a wicket on each side.
  const gate = [];
  for (const z of [DZ0 - 0.6, DZ1 + 0.6]) gate.push(span(BX, BX + 0.4375, F, F + DH + 1.2, z - 0.6, z + 0.6, plate));
  gate.push(span(BX, BX + 0.4375, F + DH, F + DH + 1.2, DZ0 - 1.2, DZ1 + 1.2, plate));
  for (const z of [DZ0, DZ1 - 0.06]) gate.push(span(H.x1, BX, F, F + DH, z, z + 0.06, plate)); // plate-lined reveals through the six cubits of the doorway's wall
  gate.push(span(H.x1, BX, F + DH - 0.06, F + DH, DZ0, DZ1, plate));
  gate.push(span(BX, BX + 0.25, F + 3.125, F + 3.4375, -64.125, -62.25, gold));
  // The doorway itself: ten cubits wide and twenty high (Middot 4:1), through a wall of six.
  opening("gate.sanctuary", [H.x1, BX], [F, F + DH], [DZ0, DZ1]);
  // The porch's own gate is the exception: forty cubits high and twenty wide (Middot 3:7).
  opening("gate.porch", [FX, FX + 0.625], [F, F + PH], [PZ0, PZ1]);
  // Its four leaves (Middot 4:1): two pairs. The outer pair stand open into the thickness of the wall, the inner pair into the
  // house, and each leaf is half the ten-cubit doorway, five cubits. A leaf hangs from a pin at its jamb, so the existing
  // rotation (`side * gate * 1.5`, world-scene.js) swings both pairs into the house. Each pin sits where the leaf's own
  // thickness (0.3 m) keeps it inside the doorway: the outer pair flush with the front face, the inner pair with the rear one.
  const LEAF = cubits(5), LEAF_T = 0.3;
  const doors = [];
  for (const pinX of [BX - LEAF_T, H.x1]) for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(pinX, F, AZ + side * 3);
    for (const m of panelled({ w: LEAF, h: DH, rows: 5, cols: 1, thick: LEAF_T }, [LEAF_T / 2, 0, -side * LEAF / 2], { face: gold, frame: cedar, boss: gold })) hinge.add(m);
    g.add(hinge);
    doors.push({ hinge, side });
  }
  // The two wickets (Middot 4:2) in the front wall at either side of the doorway. The north one is the priest's way in, with
  // a plain bronze lock plate (Tamid 3:7); the south one is shut and never opened. Their size and form are ours.
  for (const zc of [-63.1875, AZ + 4.6875]) for (const m of panelled({ w: 1.375, h: 3.125, rows: 2, cols: 1, thick: 0.22 }, [BX + 0.04, F, zc], { face: cedar, frame: dark, boss: gold })) { g.add(m); gate.push(m); }
  gate.push(span(BX, BX + 0.25, F + 3.125, F + 3.4375, AZ + 3.75, AZ + 5.625, gold));
  gate.push(box(0.12, 0.3, 0.2, bronze, BX + 0.21, F + 1.5, -62.8, g));
  tag("great-gate", gate, doors.map((d) => d.hinge));
  // Cedar poles from the wall of the Sanctuary to the wall of the porch, and the golden vine trained over them at the doorway (Middot 3:8:
  // leaves, berries and clusters hung by the donors); golden chains from the porch ceiling by which the young priests climbed. The poles'
  // number and height, the vine's leaves and clusters and the chains' length are ours. Placed from a fixed seed: the same for everyone.
  const R = rng(3008);
  const poleY = F + DH + 2.4, poleXs = [BX + 0.2, FX - 0.2];
  const poles = [], vineParts = [];
  for (let k = 0; k < 5; k += 1) {
    const pz = AZ + (k - 2) * 2.25;
    const pole = put(new THREE.CylinderGeometry(0.11, 0.12, poleXs[1] - poleXs[0], 8).rotateZ(Math.PI / 2), cedar, (poleXs[0] + poleXs[1]) / 2, poleY + (k % 2) * 0.35, pz, g);
    poles.push(pole);
  }
  const stems = [];
  for (const side of [-1, 1]) stems.push(box(0.1, poleY - F, 0.1, gold, BX + 0.55, (F + poleY) / 2, AZ + side * (cubits(5) + 0.45), g)); // the stem rises beside each door jamb
  const leafGeo = new THREE.SphereGeometry(0.17, 6, 4).scale(1, 0.12, 0.78), leafN = 260;
  const leaves = new THREE.InstancedMesh(leafGeo, gold, leafN);
  for (let i = 0; i < leafN; i += 1) {
    const k = Math.floor(R() * 5), along = R();
    const pos = new THREE.Vector3(poleXs[0] + 0.4 + along * (poleXs[1] - poleXs[0] - 0.8), poleY + (k % 2) * 0.35 + (R() - 0.35) * 0.55, AZ + (k - 2) * 2.25 + (R() - 0.5) * 0.7);
    m4.compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 1.2 - 0.6, R() * 6.28, R() * 1.2 - 0.6)), new THREE.Vector3().setScalar(0.8 + R() * 0.7));
    leaves.setMatrixAt(i, m4);
  }
  const clusterN = 16, berryGeo = new THREE.SphereGeometry(0.065, 6, 4), berries = new THREE.InstancedMesh(berryGeo, gold, clusterN * 7);
  for (let c = 0; c < clusterN; c += 1) {
    const k = c % 5, cx = poleXs[0] + 0.6 + R() * (poleXs[1] - poleXs[0] - 1.2), cz = AZ + (k - 2) * 2.25 + (R() - 0.5) * 0.3, cy = poleY + (k % 2) * 0.35 - 0.2 - R() * 0.3;
    for (let b = 0; b < 7; b += 1) {
      const row = b < 3 ? 0 : b < 6 ? 1 : 2, col = row === 0 ? b - 1 : row === 1 ? b - 4.5 : 0;
      m4.makeTranslation(cx + col * 0.1, cy - row * 0.11, cz + (b % 2) * 0.04);
      berries.setMatrixAt(c * 7 + b, m4);
    }
  }
  g.add(leaves, berries);
  vineParts.push(leaves, berries, ...stems);
  tag("golden-vine", vineParts);
  // Chains from the porch ceiling (the solid over the gate's top, at F + PH), a link every 0.14 m, alternating turned.
  const chains = [], linkGeo = new THREE.TorusGeometry(0.065, 0.014, 4, 8), linkN = 4 * 50;
  const links = new THREE.InstancedMesh(linkGeo, gold, linkN);
  const chainZs = [AZ - 3.6, AZ - 1.2, AZ + 1.2, AZ + 3.6];
  chainZs.forEach((cz, c) => {
    for (let i = 0; i < 50; i += 1) {
      m4.compose(new THREE.Vector3((BX + FX) / 2 + 1.4, F + PH - 0.1 - i * 0.14, cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i % 2) * Math.PI / 2), new THREE.Vector3(1, 1.3, 1));
      links.setMatrixAt(c * 50 + i, m4);
    }
  });
  g.add(links);
  chains.push(links);
  tag("porch-poles", poles, chains);
  const bolt = box(0.375, 0.375, 4.5, cedar, BX + 0.275, F + 4.25, AZ, g);
  const doorHalo = halo("#ffd98a", 1, 0, g);
  doorHalo.position.set(BX + 0.75, F + 6.5, AZ);
  const spill = pool("#ffd27a", 25, 15, 0, g);
  spill.position.set(BX + 10, F + 0.075, AZ);

  // The altar: whitewashed tiers with four horns, and the ramp on the south, landing on the hearth's edge. Its plan is 32 cubits square, the foundation a
  // cubit high and a cubit in, then five up and one in to the ledge at 28, a cubit in for the horns' place at 26 and a
  // cubit more for the walk of the priests' feet at 24, which is the fire pan (Middot 3:1). Its height is the 58
  // handbreadths the authority tabulates, so the tiers are 6 + 30 + 18 handbreadths and the hearth takes the last 4.
  const altarStone = fine ? pbrStone(kit.marble, "#fbf8ee") : mat("#f4efe3", { map: ashlar }); // whitewashed
  const T1 = hands(6), T2 = hands(30), T3 = hands(18), T4 = hands(4);
  const B2 = F + T1 + T2, B3 = B2 + T3, B4 = B3 + T4;
  // The foundation runs the whole north and west faces and takes a cubit on the south and the east (Middot 3:1, its end): a
  // 31-cubit foot flush on the north-west, with a cubit's stub at the south-west and at the north-east corners, so the plan
  // still measures 32 across the stubs. The body above it is 30 square and centred.
  const baseBlocks = [
    span(AX - cubits(16), AX + cubits(15), F, F + T1, AZ - cubits(16), AZ + cubits(15), altarStone),
    span(AX - cubits(16), AX - cubits(15), F, F + T1, AZ + cubits(15), AZ + cubits(16), altarStone),
    span(AX + cubits(15), AX + cubits(16), F, F + T1, AZ - cubits(16), AZ - cubits(15), altarStone),
  ];
  const square = block(cubits(30), T2, cubits(30), altarStone, AX, F + T1 + T2 / 2, AZ);
  const ledge = block(cubits(28), T3, cubits(28), altarStone, AX, B2 + T3 / 2, AZ);
  const hearth = block(cubits(24), T4, cubits(24), altarStone, AX, B4 - T4 / 2, AZ);
  tag("altar", baseBlocks, square, ledge, hearth);
  part("altar.base", baseBlocks);
  part("altar.foot", baseBlocks[0]); // the 31-cubit foot without the two stubs
  part("altar.foundation-top", square);
  part("altar.ledge", ledge);
  part("altar.hearth", hearth);
  const hornY = B3 + cubits(1) / 2; // standing on the horns' place and rising a cubit above the ledge
  const horns = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) horns.push(block(cubits(1), cubits(1), cubits(1), altarStone, AX + sx * cubits(12.5), hornY, AZ + sz * cubits(12.5)));
  part("altar.horns", horns);
  const RAMP = places.RAMP, [RZ0, RZ1] = [RAMP.zFoot, RAMP.zTop];
  const rampGeo = tileBox(metres(RAMP.x1 - RAMP.x0), TOP - F, RZ0 - RZ1, altarStone.userData.tile ?? 6);
  const rp = rampGeo.attributes.position;
  for (let i = 0; i < rp.count; i += 1) if (rp.getZ(i) > 0 && rp.getY(i) > 0) rp.setY(i, -(TOP - F) / 2 + 0.05);
  rampGeo.computeVertexNormals();
  tag("ramp", put(rampGeo, altarStone, AX, (F + TOP) / 2, (RZ0 + RZ1) / 2, g));
  if (Math.abs(B4 - TOP) > 1e-6) throw new Error("the altar's tiers do not add up to the height the sources state");

  const fire = new THREE.Group();
  fire.position.set(AX, TOP, AZ);
  for (let layer = 0; layer < 3; layer += 1) for (const o of [-1, 0, 1]) {
    const log = box(4.1, 0.35, 0.42, cedar, layer % 2 ? o * 1.125 : 0, 0.2 + layer * 0.35, layer % 2 ? 0 : o * 1.125, fire);
    if (layer % 2) log.rotation.y = Math.PI / 2;
  }
  const emberBed = box(3.6, 0.2, 3.6, glow("#ff5a1c"), 0, 1.225, 0, fire);
  // Tongues of flame: smooth teardrop shapes around a bright heart (the faceted cones read as white spikes up close), each swaying to its own rhythm.
  const tongue = (r, h) => {
    const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new THREE.Vector2(r * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.9) * (1 - 0.2 * t), t * h - h / 2); });
    return new THREE.LatheGeometry(pts, 12);
  };
  const flames = Array.from({ length: 14 }, (_, i) => {
    const ring = i < 4 ? 0.25 : i < 8 ? 0.9375 : 1.5, a = i * 2.39, h = i < 4 ? 4.5 - i * 0.375 : i < 8 ? 3.125 : 2.4;
    const fm = flame(["#ffe9a0", "#ffc94a", "#ff9a26", "#ff6a16"][i < 2 ? 0 : i < 4 ? 1 : i < 8 ? 2 : 3], 0.7);
    const m = put(tongue(i < 4 ? 0.7 : 0.55, h), fm, Math.cos(a) * ring, 1.25 + h / 2, Math.sin(a) * ring, fire);
    return { m, x: Math.cos(a) * ring, z: Math.sin(a) * ring, h, o: i * 1.7 };
  });
  const fireHalo = halo("#ff9440", 22.5, 0.9, fire);
  fireHalo.position.y = 2.75;
  // Smoke: soft sprites with no rim (spheres and discs read as a stack of grey coins from above), many small puffs that overlap into one column.
  const smoke = Array.from({ length: 96 }, (_, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: "#8a817a", opacity: 0.1, depthWrite: false, transparent: true }));
    fire.add(m);
    return { m, o: i / 96 };
  });
  const sparks = Array.from({ length: 22 }, (_, i) => ({ m: box(0.125, 0.125, 0.125, glow("#ffd27a"), 0, 0, 0, fire), o: i / 22, a: i * 2.4 }));
  g.add(fire);

  // The laver and the wooden wheel beside it.
  const laver = new THREE.Group();
  laver.position.set(...places.LAVER);
  const laverStand = new THREE.Group(); // the drawn stand, which laver.js hides once the model has loaded
  laver.add(laverStand);
  put(new THREE.CylinderGeometry(0.62, 0.95, 1.1, 10), bronze, 0, 0.55, 0, laverStand);
  put(new THREE.CylinderGeometry(1.55, 0.7, 1.05, 12), bronze, 0, 1.62, 0, laverStand);
  const laverWater = put(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 48), glow("#5d86b8"), 0, 2.1, 0, laver); // kept when the model loads, moved to its water line
  for (let i = 0; i < 12; i += 1) put(new THREE.ConeGeometry(0.07, 0.3, 5), gold, Math.cos((i * Math.PI) / 6) * 1.25, 1.25, Math.sin((i * Math.PI) / 6) * 1.25, laverStand).rotation.set(Math.sin((i * Math.PI) / 6) * 1.4, 0, -Math.cos((i * Math.PI) / 6) * 1.4);
  // A gantry behind the basin carries the wheel; a rope runs from it down into the water.
  for (const zz of [-1.55, 1.55]) box(0.2, 4.3, 0.2, cedar, -2.5, 2.15, zz, laverStand);
  box(0.22, 0.22, 3.5, cedar, -2.5, 4.3, 0, laverStand);
  box(0.12, 1.5, 0.12, cedar, -2.5, 3.5, 0, laverStand);
  const wheel = new THREE.Group();
  wheel.position.set(-2.5, 2.75, 0);
  put(new THREE.TorusGeometry(1.2, 0.11, 6, 18), cedar, 0, 0, 0, wheel).rotation.y = Math.PI / 2;
  for (let i = 0; i < 4; i += 1) box(0.1, 2.4, 0.1, cedar, 0, 0, 0, wheel).rotation.x = (i * Math.PI) / 4;
  put(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8), cedar, 0, 0, 0, wheel).rotation.z = Math.PI / 2;
  box(0.6, 0.1, 0.1, cedar, 0.3, 0.9, 0, wheel);
  laverStand.add(wheel);
  const rope = box(0.05, 2.6, 0.05, mat("#c9b38a"), -1.3, 2.9, 0, laverStand);
  rope.rotation.z = -1.05;
  g.add(laver);
  tag("laver", laver);

  // The dark under the things that stand on a floor: inside the house the baked map does not reach, and by the laver it is
  // too soft to hold the foot of the basin.
  const goldFloor = F + 0.025;
  patch(MX + 1.5, MZ, 1.5, goldFloor); // the stone with its three steps
  patch(MX + 1.5, AZ, 0.95, goldFloor); // the altar of incense
  patch(MX, TZ, 1.5, goldFloor); // the table with the bread
  for (const x of [-44.5, -42.25]) patch(x, -53.9375, 1.35); // the porch's two tables
  const [LX, , LZ] = places.LAVER;
  patch(LX, LZ, 1.5); // under the basin's foot (the model's; the drawn stand's is a little wider)
  patch(LX, LZ - 2, 0.9); // under the wheel's frame, on the side the model puts it (laver.js)

  // Torches: a bracket, a flame and a glow.
  const torches = [];
  const spots = [[7, 4.125, -62.875], [7, 4.125, -54.125], [11.5, 4.125, -62.875], [11.5, 4.125, -54.125], [FX + 1.125, 5.25, PZ0 - 3.25], [FX + 1.125, 5.25, PZ1 + 3.25]];
  for (const x of [-85, -58.75, -11.25]) spots.push([x, 4.5, -98.125], [x, 4.5, -18.875]);
  for (const [x, y, z] of spots) {
    box(0.175, 1.375, 0.175, cedar, x, F + y - 0.875, z, g);
    const f = put(new THREE.ConeGeometry(0.3, 1, 5), flame("#ffb24a", 0.95), x, F + y + 0.25, z, g);
    const h = halo("#ff9c3c", 5.25, 0.75, g);
    h.position.set(x, F + y + 0.3125, z);
    torches.push({ f, h });
  }

  // Festival scenery, hidden until its day (world-scene.js shows it).
  const festive = buildFestive(places, gold, cedar);
  g.add(festive.willows, festive.stands, festive.chanukah);

  // Everything that moves or glows stays a separate object; the rest of the stonework is merged into one mesh per
  // material, which turns hundreds of draw calls into a handful.
  const dynamic = new Set([...wallParts, menorah, festive.willows, festive.stands, festive.chanukah, lampGlow, ...lamps, doorHalo, spill, bolt, fire, laver, ...doors.map((d) => d.hinge), ...torches.flatMap((t) => [t.f, t.h])]);
  // The foot bands and the contact patches: two meshes for the whole court, drawn after the floors they darken.
  if (skirts.length) g.add(flatMesh(skirts, footMaterial(), 1));
  if (patches.length) g.add(flatMesh(patches, contactMaterial(), 2));
  // What the build made and how big each named part came out: measured here, before `mergeStatic` folds the stone into one
  // mesh per material, from the boxes and the instances themselves. A doorway has no mesh of its own, so the openings are
  // measured from the numbers their jambs were built to.
  g.updateMatrixWorld(true);
  const measure = {}, bounds = new THREE.Box3();
  for (const [key, objects] of [...parts, ...detail]) {
    bounds.makeEmpty();
    for (const o of objects) bounds.expandByObject(o);
    measure[key] = { min: bounds.min.toArray(), max: bounds.max.toArray() };
  }
  Object.assign(measure, openings);
  mergeStatic(g, dynamic);
  const altarDrawn = g.children.find((o) => o.isMesh && o.material === altarStone); // hidden when the altar model loads (hero-objects.js)
  g.traverse((o) => {
    if (!o.isMesh) return;
    const solid = o.material.isMeshStandardMaterial && !o.material.transparent;
    o.castShadow = solid;
    o.receiveShadow = solid;
  });
  // What the reconstruction view may override: the meshes still in the scene that carry an inferred element's own
  // material. After the merge one element may be one mesh (its stone) plus the instanced parts that were never merged.
  const overridable = new Map();
  g.traverse((o) => {
    if (o.isMesh && o.material?.userData?.reconstruction) overridable.set(o.material.userData.reconstruction, [...(overridable.get(o.material.userData.reconstruction) ?? []), o]);
  });
  return { g, glints, elements: [...parts.keys()], overridable, columns, columnMesh, altarDrawn, measure, soreg, walls: { parts: wallParts, merlons: wallMerlonMesh, runs: wallRuns }, gold, bronze, doors, bolt, menorah, menorahAt: [MX, MZ], lamps, lampGlow, festive, doorHalo, spill, wheel, laverStand, laverWater, torches, fire: { emberBed, flames, halo: fireHalo, smoke, sparks } };
}

/**
 * One mesh from independent flat quads. Each quad is `[[four corners], [eight uv numbers], [normal]]`, corners as
 * [x, y, z]. Foot bands and contact patches are shade only: they multiply into what is under them and never join the
 * merged stonework, so the whole of them costs one draw call each.
 */
function flatMesh(quads, material, order = 0) {
  const pos = [], uv = [], nrm = [], idx = [];
  for (const [corners, uvs, n] of quads) {
    const at = pos.length / 3;
    for (const [x, y, z] of corners) pos.push(x, y, z);
    uv.push(...uvs);
    for (let i = 0; i < 4; i += 1) nrm.push(...n);
    idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = order;
  return mesh;
}

function mergeStatic(root, dynamic) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  for (const o of [...root.children]) {
    if (dynamic.has(o) || !o.isMesh || o.isInstancedMesh || o.material.transparent || o.children.length) continue;
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    if (!geo.attributes.uv || !geo.attributes.normal) continue;
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(geo);
    root.remove(o);
  }
  for (const [material, geos] of groups) root.add(new THREE.Mesh(foldGeometries(geos), material));
}

/** One geometry from many, unindexed, keeping position, normal, uv and (when all have it) uv1, which carries the baked court occlusion. */
function foldGeometries(list) {
  const geos = list.map((geo) => (geo.index ? geo.toNonIndexed() : geo));
  const merged = new THREE.BufferGeometry();
  const names = ["position", "normal", "uv", ...(geos.every((g) => g.attributes.uv1) ? ["uv1"] : [])];
  for (const name of names) {
    const size = geos[0].attributes[name].itemSize;
    const out = new Float32Array(geos.reduce((n, g) => n + g.attributes[name].count * size, 0));
    let at = 0;
    for (const g of geos) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Sukkot's willows standing at the altar's sides with their tops bent over it (Mishnah Sukkah 4:5); the golden lamp
 * stands of the water-drawing in the women's court, four bowls and four ladders each (Sukkah 5:2); and Chanukah lamps
 * along the walls (imagined). Shapes, sizes and counts are ours.
 */
function buildFestive(places, gold, cedar) {
  const { F, TOP } = places;
  const [AX, , AZ] = places.ALTAR;
  const willows = new THREE.Group(), leaf = mat("#7f9a4a"), stem = mat("#8a7a4a");
  const half = 9.1875;
  for (let i = 0; i < 44; i += 1) {
    const side = i % 4, k = (Math.floor(i / 4) + 0.5) / 11 * 2 - 1;
    const [x, z, ax, az] = side === 0 ? [AX + k * half, AZ - half, 0, 1] : side === 1 ? [AX + half, AZ + k * half, -1, 0] : side === 2 ? [AX - half, AZ + k * half, 1, 0] : [AX + k * half, AZ + half, 0, -1];
    if (side === 3 && Math.abs(x - AX) < 5) continue; // the ramp comes up on the south
    const b = new THREE.Group();
    b.position.set(x - ax * 0.4375, F, z - az * 0.4375);
    box(0.1, 8, 0.1, stem, 0, 4, 0, b);
    for (let j = 0; j < 6; j += 1) box(0.625, 1.125, 0.075, leaf, (j % 2 ? 0.225 : -0.225), 3.75 + j * 0.75, 0, b).rotation.z = j % 2 ? -0.5 : 0.5;
    b.rotation.order = "YXZ"; // turned to face the altar, then leaning in so the tops bend over it
    b.rotation.y = Math.atan2(ax, az);
    b.rotation.x = 0.42;
    willows.add(b);
  }
  flatten(willows);
  willows.visible = false;

  const stands = new THREE.Group(), flames = [], glows = [];
  const W = WOMEN, H = 18.75;
  for (const [x, z] of LAMP_STANDS) {
    box(1.5, 0.75, 1.5, gold, x, W + 0.375, z, stands);
    put(new THREE.CylinderGeometry(0.35, 0.5, H, 10), gold, x, W + H / 2, z, stands);
    box(4, 0.25, 0.25, gold, x, W + H, z, stands);
    box(0.25, 0.25, 4, gold, x, W + H, z, stands);
    for (const [dx, dz] of [[1.875, 0], [-1.875, 0], [0, 1.875], [0, -1.875]]) {
      put(new THREE.CylinderGeometry(0.525, 0.3, 0.45, 10), gold, x + dx, W + H + 0.3125, z + dz, stands);
      flames.push(put(new THREE.ConeGeometry(0.35, 1.375, 6), flame("#ffc35a", 0.95), x + dx, W + H + 1.1875, z + dz, stands));
      // A ladder leaning on the stand under each bowl.
      const ladder = new THREE.Group();
      ladder.position.set(x + dx * 2.75, W, z + dz * 2.75);
      ladder.rotation.y = Math.atan2(dx, dz);
      ladder.rotation.order = "YXZ";
      ladder.rotation.x = -0.16;
      for (const s of [-0.35, 0.35]) box(0.1, H - 0.5, 0.1, cedar, s, (H - 0.5) / 2, 0, ladder);
      for (let r = 0; r < 14; r += 1) box(0.7, 0.075, 0.075, cedar, 0, 0.75 + r * 1.25, 0, ladder);
      stands.add(ladder);
    }
    const h = halo("#ffcf7a", 18.75, 0, stands);
    h.position.set(x, W + H + 1.25, z);
    glows.push(h);
  }
  flatten(stands, new Set([...flames, ...glows]));
  stands.visible = false;

  // Chanukah: small flames along the tops of the court walls, one batch of points.
  const pts = [];
  for (let x = -100; x <= 87.5; x += 7.5) for (const z of [-99, -18]) if (x < 8.75 || x > 11.25) pts.push(x, (x < 9.25 ? F + 10.25 : WOMEN + 9), z);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const chanukah = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffd27a", size: 5.5, map: haloTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  chanukah.visible = false;
  return { willows, stands, flames, glows, chanukah };
}

/** Merge every opaque mesh under `group` (nested or not) into one mesh per material, keeping `keep` as they are. */
function flatten(group, keep = new Set()) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), byMat = new Map(), drop = [];
  group.traverse((o) => {
    if (!o.isMesh || keep.has(o) || o.material.transparent) return;
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld.clone().premultiply(inv));
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(geo);
    drop.push(o);
  });
  for (const o of drop) o.parent.remove(o);
  for (const [material, geos] of byMat) {
    const merged = new THREE.BufferGeometry();
    for (const name of ["position", "normal"]) {
      const size = geos[0].attributes[name].itemSize, out = new Float32Array(geos.reduce((n, g) => n + g.attributes[name].count * size, 0));
      let at = 0;
      for (const g of geos) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
      merged.setAttribute(name, new THREE.BufferAttribute(out, size));
    }
    merged.computeBoundingSphere();
    group.add(new THREE.Mesh(merged, material));
  }
  for (const o of [...group.children]) if (o.isGroup && !o.children.length) group.remove(o);
}
