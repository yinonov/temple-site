




import * as THREE from "three";
import { LAMP_STANDS, WOMEN, HEL, MOUNT_STEPS, PORCH_PILASTERS, COLONNADE_COLUMNS, COLONNADE_ROWS, HEL_EDGE, HEL_PARAPET, CHEEK, ARCH_DECK } from "../world/places.js";
import { cubits, hands, metres } from "../world/units.js";
import { priestsFloor, porchFloor, porchStepY } from "../world/court-levels.js";
import * as PORCH from "../world/sanctuary-plan.js";
import { nicanorTop, splitRun, NICANOR_EAST, NICANOR_WEST } from "../world/court-gates.js";
import { ELEMENTS } from "../world/evidence.js";
import { chamberOverX } from "../world/chambers.js";
import { buildChamberBlocks } from "./chambers.js";
import { mat, glow, flame, put, box, halo, pool, tileBox, ashlarTexture, flagstoneTexture, curtainTexture, haloTexture, stoneKit, pbrStone, plateMaterial, rng, bakedMap, gradeStone, contactGeometry, contactMaterial, footMaterial, flag } from "./kit.js";
import { createAltarFire } from "./altar-fire-mesh.js";
import { buildSemicircleSteps } from "./semicircle-steps.js";
import { buildNicanorDoors, buildNicanorHouse, buildNicanorFront } from "./nicanor-house.js";
import { PORTICO } from "../world/plaza-layout.js";
import { MOUNT as MOUNT_SIDES } from "../world/mount.js";
import { buildChamberInteriors } from "./chamber-interiors.js";
import { buildBeitHamoked } from "./beit-hamoked.js";
import { buildAltarDrain } from "./altar-drain.js";
import { FOOTPRINT as HALL_FOOTPRINT } from "../world/beit-hamoked.js";
import { buildPriestsSlab, buildDuchan, buildPorchSteps } from "./porch-steps.js";
import { buildCourtGates } from "./court-gate-meshes.js";
import { buildGateApproaches, buildWomensSideGates } from "./gate-approaches.js";
import { wallDoorGaps, WALL_DOORS, WOMENS_GATES, TERRACES, FACE } from "../world/gate-approaches.js";
import { DOOR as HALL_DOOR } from "../world/beit-hamoked.js";
import { buildBalcony } from "./balcony.js";
import { buildSlaughterPlace } from "./slaughter-place.js";
import { placeOrder, profileGeometry, gateFrameGeometry, wallCorniceGeometry, COURT_SCALE, COURT_ORDER_H } from "./order.js";




const GROUND_AO = { x0: -110, x1: 95, z0: -106, z1: -12 };
const FLOOR_AO = new Set(["geo-azarah", "geo-ezrat-kohanim", "geo-ezrat-yisrael", "geo-womens-court", "geo-hel"]);

export function buildTemple(layout, places, { fine = false, massing = "A", order = "high" } = {}) {



  const MB = massing === "B";
  const { F, TOP } = places;
  const PF = priestsFloor(F);
  const UF = porchFloor(F);


  const PT = MB ? 38 + (UF - F) : 60, WH = 15;
  const [AX, , AZ] = places.ALTAR;
  const g = new THREE.Group();





  const parts = new Map(), detail = new Map(), openings = {};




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



  const flags = flagstoneTexture();
  const flagMat = (color) => {
    const m = mat(color, { map: flags, roughness: 0.92 });
    m.userData.tile = 7.2;
    return m;
  };


  const kit = fine ? stoneKit() : null;
  const stone = fine ? (color) => (({ "#e6dabd": () => pbrStone(kit.ashlar), "#f6f1e6": () => pbrStone(kit.marble, "#fffdf8"), "#f3eee2": () => pbrStone(kit.marble), "#cdbf9f": () => pbrStone(kit.ashlar, "#ddd0b4") })[color]?.() ?? pbrStone(kit.ashlar)) : (color) => mat(color, { map: ashlar });




  const wall = fine ? pbrStone({ ...kit.front, name: "court", tile: 3 }, "#ece6d8", {}, { macro: 0.05, streaks: 0.1, blocks: [3, 0.75, 3], floors: [0, 3.6, 7.2, 11.7] }) : stone("#e6dabd"), marble = stone("#f6f1e6"), white = stone("#f3eee2"), plinth = stone("#cdbf9f");


  const wallBothSides = wall.clone();
  wallBothSides.side = THREE.DoubleSide;



  const front = fine ? pbrStone(kit.front, "#f0ede6", {}, { macro: 0.04, streaks: 0.08, blocks: [6, 1.5, 6] }) : marble;

  const stairStone = marble;


  const [wx, wz] = [places.ALTAR[0], places.ALTAR[2]];
  const WEAR = [[16, wz, wx + 11, wz, 2.2], [wx - 11, wz, -44, wz, 2.4], [wx - 11.5, wz - 11.5, wx + 11.5, wz - 11.5, 1.6], [wx - 11.5, wz + 11.5, wx + 11.5, wz + 11.5, 1.6], [wx - 11.5, wz - 11.5, wx - 11.5, wz + 11.5, 1.6], [wx + 11.5, wz - 11.5, wx + 11.5, wz + 11.5, 1.6], [88, wz, 98, wz, 1.7], [-44, wz, -32, wz, 1.5]];




  const slab = (color, wear = WEAR, extra = {}, grade = {}) => pbrStone(kit.paving, color, { envMapIntensity: 0.6, ...extra }, { wear, minRough: 0.94, limestone: true, blocks: [3.6, 0.35, 3.6], ...grade });
  const floors = fine
    ? { platform: slab("#f3e8cf", null, {}, { macro: 0.16 }), court: slab("#fff3dc", WEAR, {}, { macro: 0.14 }), barrier: mat("#b9a57c") }
    : { platform: flagMat("#cfc1a0"), court: flagMat("#e2d6b9"), barrier: mat("#b9a57c") };
  const gold = new THREE.MeshStandardMaterial({ color: "#dba935", emissive: "#3a2806", roughness: 0.32, metalness: 0.9 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#b0763a", emissive: "#2a1606", roughness: 0.45, metalness: 0.8 });
  const cedar = mat("#6e4526"), dark = mat("#2a1d14"), roof = mat("#b9805a");


  const plate = fine ? plateMaterial() : gold;
  let courtAo = null;
  const block = (sx, sy, sz, material, x, y, z) => put(tileBox(sx, sy, sz, material.userData.tile ?? 6), material, x, y, z, g);

  const span = (x0, x1, y0, y1, z0, z1, material) => block(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);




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





  const FOOT = 1.15, OUT = 0.035, skirts = [], patches = [];

  const foot = (ax, az, bx, bz, nx, nz, y = F, h = FOOT) => {
    const ax2 = ax + nx * OUT, az2 = az + nz * OUT, bx2 = bx + nx * OUT, bz2 = bz + nz * OUT;
    skirts.push([[[ax2, y, az2], [bx2, y, bz2], [bx2, y + h, bz2], [ax2, y + h, az2]], [0, 0, Math.hypot(bx - ax, bz - az) / 6, 0, Math.hypot(bx - ax, bz - az) / 6, 1, 0, 1], [nx, 0, nz]]);
  };

  const patch = (x, z, size, y = F) => patches.push([
    [[x - size / 2, y + 0.02, z - size / 2], [x + size / 2, y + 0.02, z - size / 2], [x + size / 2, y + 0.02, z + size / 2], [x - size / 2, y + 0.02, z + size / 2]],
    [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 0],
  ]);

  for (const b of layout.boxes) {
    if (/zone|interior|space|ezrat|altar|kevesh|ulam|heichal|kodesh/.test(b.id)) continue;

    if (b.kind === "barrier") continue;
    const made = [];
    if (b.id === "geo-fifteen-steps") {

    } else if (FLOOR_AO.has(b.id) && fine && flag("ao2", true)) {

      courtAo ??= gradeStone(Object.assign(floors.court.clone(), { aoMap: bakedMap("courtyard/courtyard-ground-ao.jpg"), aoMapIntensity: 1 }), { contact: 0.55, minRough: 0.94, wear: WEAR, macro: 0.14, limestone: true, blocks: [3.6, 0.35, 3.6] });
      const floor = block(b.sx, b.sy, b.sz, courtAo, b.x, b.y, b.z);
      const pos = floor.geometry.attributes.position, uv1 = new Float32Array(pos.count * 2), { x0, x1, z0, z1 } = GROUND_AO;
      const nrm = floor.geometry.attributes.normal;
      for (let i = 0; i < pos.count; i += 1) {


        if (Math.abs(nrm.getY(i)) < 0.5) { uv1[2 * i] = 0.97; uv1[2 * i + 1] = 0.03; continue; }
        uv1[2 * i] = (pos.getX(i) + b.x - x0) / (x1 - x0); uv1[2 * i + 1] = 1 - (pos.getZ(i) + b.z - z0) / (z1 - z0);
      }
      floor.geometry.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2));
      made.push(floor);
    } else if (b.id === "geo-temple-mount") {

      const { west, east, north, south } = MOUNT_SIDES;
      made.push(block(east - west, b.sy, south - north, floors.platform, (west + east) / 2, b.y, (north + south) / 2));
    } else if (floors[b.kind]) made.push(block(b.sx, b.sy, b.sz, floors[b.kind], b.x, b.y, b.z));
    if (made.length) tag(b.id, made);
  }
  tag("geo-fifteen-steps", buildSemicircleSteps({ material: stairStone, upper: F, parent: g }));






  const SOREG = { east: 96.15, west: -109.35, north: -105.15, south: -11.85, thickness: 0.3 };
  const SOREG_H = hands(10), BREACH = 2.4, WAY = 6.0;
  const [Lz, Lx] = [SOREG.south - SOREG.north, SOREG.east - SOREG.west];
  const perimeter = 2 * Lz + 2 * Lx;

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




  const MERLON = cubits(1.5);
  const merlons = [], wallMerlons = [], columns = [];
  const wallParts = [], wallRuns = []; // the tall walls, so a finer kit of dressed-stone bays can stand in for them
  const crenellate = (x0, x1, z0, z1, y, into = merlons) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / (2 * MERLON))); // a merlon and a gap as wide
    for (let i = 0; i <= n; i += 1) {
      const m = [x0 + ((x1 - x0) * i) / n, y + MERLON / 2, z0 + ((z1 - z0) * i) / n];

      if (!into.some((q) => Math.abs(q[0] - m[0]) < MERLON + 0.1 && Math.abs(q[1] - m[1]) < 0.01 && Math.abs(q[2] - m[2]) < MERLON + 0.1)) into.push(m);
    }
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



  const W = cubits(25), [x0, x1, z0, z1] = [-103.2, 9, -99, -18];
  const gateFrame = (id, face, out, y0) => {
    const mesh = new THREE.Mesh(gateFrameGeometry({ face, out, z0: -61.5, z1: -55.5, y0, y1: y0 + cubits(20) }), wall);
    mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); tag(id, mesh);
  };

  tag("court-walls", [

    ...splitRun(x0 - 1, x1 + 1, "north", wallDoorGaps("north")).map(([a, b]) => run(a, b, z0, z0, F, W)),

    ...WALL_DOORS.map((d) => span(d.x0, d.x1, PF + HALL_DOOR.h, F + W, z0 - 1, z0 + 1, wall)), // between the wall's cut ends, no face on theirs
    ...splitRun(x0 - 1, x1 + 1, "south").map(([a, b]) => run(a, b, z1, z1, F, W)),
    run(x0, x0, z0 + 1, z1 - 1, F, W),
    run(x1, x1, z0 + 1, -78, F, W),
    run(x1, x1, -39, z1 - 1, F, W),
    ...buildNicanorHouse({ span, wall, door: cedar, floor: F, top: nicanorTop(WOMEN), base: WOMEN }),
    ...buildCourtGates({ span, wall, dark, floor: F, base: HEL, towers: flag("gatetowers", true) }),


    span(x0 - 1, x1 + 1, HEL, F, z0 - 1, z0 + 1, wall), span(x0 - 1, x1 + 1, HEL, F, z1 - 1, z1 + 1, wall), span(x0 - 1, x0 + 1, HEL, F, z0 + 1, z1 - 1, wall),
    ...buildPriestsSlab({ span, wall, steps: wall, court: F, paving: floors.court }), // the walks' own stone: in marble the five steps read as a white box at the wall's foot

    ...buildDuchan({ span, wall: stairStone, court: F }),
    ...buildPorchSteps({ span, wall: stairStone, court: F }),  ]);

  tag("court-gate-approaches", buildGateApproaches({ span, wall, steps: stairStone, leaf: gold, cedar, bronze, floor: F, base: HEL }));
  tag("womens-court-side-gates", buildWomensSideGates({ span, wall, steps: stairStone, leaf: gold, base: HEL, women: WOMEN }));
  for (const t of TERRACES) foot(t.x0, FACE[t.side].outer, t.x1, FACE[t.side].outer, 0, FACE[t.side].out); // where the towers and the wall meet the terrace

  opening("gate.nicanor", [7.375, 11.125], [F, F + cubits(20)], [-61.5, -55.5]);
  foot(-102.2, -98, 8, -98, 0, 1);
  foot(-102.2, -19, 8, -19, 0, -1);
  foot(-102.2, -98, -102.2, -19, 1, 0);
  foot(8, -98, 8, -78, -1, 0);
  foot(8, -39, 8, -19, -1, 0);
  tag("nicanor-gate", buildNicanorDoors({ parent: g, floor: F, axis: AZ }));
  tag("nicanor-gate", buildNicanorFront({ span, trim: marble, dark: mat("#4a3f33", { roughness: 1 }), parent: g, floor: F, base: WOMEN }));



  const colonnade = [];
  for (const [zc, zw] of [[COLONNADE_ROWS[0], -97], [COLONNADE_ROWS[1], -20]]) {
    for (const [x, z] of COLONNADE_COLUMNS) if (z === zc) columns.push([x, PF + 3.875, zc]); // world/places.js lists them, and stops the visitor at each; // a chamber stands over its bay of the colonnade (spec 009), and so does the Chamber of the Hearth (spec 021)


    const stretches = zc < -50 ? [[-102, HALL_FOOTPRINT[0]], [HALL_FOOTPRINT[1], 6.75]] : [[-102, 6.75]];
    const za = Math.min(zc, zw) - 1.875, zb = Math.max(zc, zw) + 1.5;
    for (const [cx0, cx1] of stretches) {
      colonnade.push(span(cx0, cx1, PF + 7.75, PF + 8.625, Math.min(zc, zw) - 1.5, Math.max(zc, zw) + 1.125, wall));
      if (order !== "off") {
        const courtZ = zc < -50 ? Math.max(zc, zw) + 1.125 : Math.min(zc, zw) - 1.5;
        const mould = new THREE.Mesh(profileGeometry({ x0: cx0, x1: cx1, z: courtZ, y0: PF + COURT_ORDER_H, dir: zc < -50 ? 1 : -1 }), wallBothSides);
        mould.castShadow = true; mould.receiveShadow = true; g.add(mould); colonnade.push(mould);
      }
      colonnade.push(span(cx0, cx1, PF + 8.625, PF + 9.1, za, zb, front), span(cx0, cx1, PF + 9.1, PF + 9.5, za - 0.1, za + 0.25, front), span(cx0, cx1, PF + 9.1, PF + 9.5, zb - 0.25, zb + 0.1, front)); // white and flat, with a low parapet
    }
  }

  for (const { chamber, meshes } of buildChamberBlocks({ span, wall, front, dark, F: PF, WOMEN })) tag(chamber.element, meshes);
  const rooms = buildChamberInteriors({ materials: { stone: white, marble, cedar, clay: mat("#8a5a3a", { roughness: 0.9 }) }, floors: { womens: WOMEN, court: PF }, parent: g });
  tag("womens-court-chambers", rooms.meshes);


  const hearthHall = buildBeitHamoked({ span, g, floor: PF, wall, front, white, marble, plinth, dark, cedar, bronze });
  tag("beit-hamoked", hearthHall.stone);

  const WF = WOMEN;
  tag("womens-court-walls", [



    ...WOMENS_GATES.flatMap((gt) => { const zc = gt.side === "north" ? -99 : -18; return [
      run(10, gt.x0, zc, zc, WF, W), run(gt.x1, 91, zc, zc, WF, W),
      span(gt.x0, gt.x1, gt.y1 + 0.46, WF + W, zc - 1, zc + 1, wall), // the wall over the gate, clear of its frame
    ]; }),
    run(90, 90, -98, -61.5, WF, W),
    run(90, 90, -55.5, -19, WF, W),
    span(88.25, 91.75, WF + cubits(20) + 0.01, WF + W, -61.51, -55.49, wall), // the wall over the gate's twenty cubits, a centimetre clear of the frame's soffit
    ...buildBalcony({ span, wall, floor: WF }),
  ]);

  opening("gate.womens-court", [88.25, 91.75], [WF, WF + cubits(20)], [-61.5, -55.5]);
  for (const gt of WOMENS_GATES) opening(`gate.womens-${gt.side}`, [gt.x0, gt.x1], [gt.y0, gt.y1], gt.side === "north" ? [-100, -98] : [-19, -17]);
  gateFrame("womens-court-walls", 91.75, 1, WF);
  gateFrame("womens-court-walls", 88.25, -1, WF);

  for (const gt of WOMENS_GATES) {
    const zf = gt.side === "north" ? -98 : -19, nz = gt.side === "north" ? 1 : -1;
    foot(9, zf, gt.x0 - 0.45, zf, 0, nz, WF);
    foot(gt.x1 + 0.45, zf, 88, zf, 0, nz, WF);
  }
  foot(89, -98, 89, -61.5, -1, 0, WF);
  foot(89, -55.5, 89, -19, -1, 0, WF);


  const helSteps = [];
  for (let i = 0; i < 12; i += 1) {
    helSteps.push(span(90 + cubits(i * 0.5), 90 + cubits(i * 0.5 + 0.5), HEL, WOMEN - cubits(i * 0.5), -61.5, -55.5, wall));
  }

  for (let i = 4; i < 12; i += 1) for (const [za, zb] of [[-61.5 - CHEEK, -61.5], [-55.5, -55.5 + CHEEK]]) helSteps.push( // from the wall's outer face out: within the wall's thickness the gate's own jambs flank the steps
    span(90 + cubits(i * 0.5), 90 + cubits(i * 0.5 + 0.5), HEL, WOMEN - cubits(i * 0.5) + cubits(1), za, zb, wall));
  tag("hel-steps", helSteps);


  for (const gt of WOMENS_GATES) { // either side of the north and south gates, and under their thresholds (inside the wall's centre line)
    const [za, zb] = gt.side === "north" ? [-100, -98] : [-19, -17], [ta, tb] = gt.side === "north" ? [-99, -98] : [-19, -18];
    span(10, gt.x0, HEL, WF - 0.05, za, zb, wall); span(gt.x1, 91, HEL, WF - 0.05, za, zb, wall); span(gt.x0, gt.x1, HEL, WF - 0.05, ta, tb, wall);
  } span(89, 91, HEL, WF - 0.05, -98, -61.5, wall); span(89, 91, HEL, WF - 0.05, -55.5, -19, wall); span(89, 90, HEL, WF - 0.05, -61.5, -55.5, wall); // the east side, either side of the gate's steps and under its threshold

  for (const [ex0, ex1, ez0, ez1] of HEL_EDGE) span(ex0, ex1, HEL, HEL + HEL_PARAPET.high, ez0, ez1, wall);



  const mountSteps = [];
  for (let i = 0; i < 12; i += 1) {
    mountSteps.push(span(MOUNT_STEPS.x0 + cubits(i * 0.5), MOUNT_STEPS.x0 + cubits(i * 0.5 + 0.5), 0, HEL - cubits(i * 0.5), MOUNT_STEPS.z0, MOUNT_STEPS.z1, wall));
    for (const [za, zb] of [[MOUNT_STEPS.z0 - CHEEK, MOUNT_STEPS.z0], [MOUNT_STEPS.z1, MOUNT_STEPS.z1 + CHEEK]]) mountSteps.push(span(MOUNT_STEPS.x0 + cubits(i * 0.5), MOUNT_STEPS.x0 + cubits(i * 0.5 + 0.5), 0, HEL - cubits(i * 0.5) + cubits(1), za, zb, wall)); // its two low side walls
  }
  tag("mount-steps", mountSteps);
  const parapet = [];



  const { west: MW, east: ME, south: MS } = MOUNT_SIDES;
  for (const [a, b2, c, d] of [[MW, ME, MS, MS], [MW, MW, PORTICO.south, ARCH_DECK.z0], [MW, MW, ARCH_DECK.z1, MS], [ME, ME, PORTICO.south, MS]]) parapet.push(run(a, b2, c, d, 0, 1.4, 1.5, plinth)); // a parapet on the Mount's edge, so the city can be seen
  tag("mount-parapet", parapet);

  const merlonMesh = new THREE.InstancedMesh(fine ? tileBox(MERLON, MERLON, MERLON, wall.userData.tile) : new THREE.BoxGeometry(MERLON, MERLON, MERLON), wall, merlons.length);
  const wallMerlonMesh = new THREE.InstancedMesh(fine ? tileBox(MERLON, MERLON, MERLON, wall.userData.tile) : new THREE.BoxGeometry(MERLON, MERLON, MERLON), wall, wallMerlons.length);
  wallMerlons.forEach((p, i) => wallMerlonMesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  g.add(wallMerlonMesh);
  const m4 = new THREE.Matrix4();
  merlons.forEach((p, i) => merlonMesh.setMatrixAt(i, m4.makeTranslation(...p)));

  let columnMesh;
  if (order === "off") {
    columnMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.625, 0.725, 7.75, 10), marble, columns.length);
    columns.forEach((p, i) => columnMesh.setMatrixAt(i, m4.makeTranslation(...p)));
    g.add(columnMesh);
  } else {
    const feet = columns.map(([x, , z]) => [x, PF, z]);
    const placed = placeOrder(feet, { lod: order === "low" ? "low" : "high", scale: COURT_SCALE, material: marble, shadows: true });
    g.add(placed.group);
    columnMesh = placed.shaft;
  }
  g.add(merlonMesh);


  tag("mount-parapet", merlonMesh);

  const columnFeet = new THREE.InstancedMesh(contactGeometry(), contactMaterial(), Math.max(1, columns.length));
  const quatFlat = new THREE.Quaternion(), scaleFoot = new THREE.Vector3(order === "off" ? 1.9 : 2.3, 1, order === "off" ? 1.9 : 2.3);
  columns.forEach((p, i) => columnFeet.setMatrixAt(i, m4.compose(new THREE.Vector3(p[0], PF + 0.02, p[2]), quatFlat, scaleFoot)));
  columnFeet.count = columns.length;
  columnFeet.renderOrder = 2;
  g.add(columnFeet);
  tag("colonnades", colonnade, columnMesh);
  tag("court-walls", wallMerlonMesh); // one instanced mesh crenellates both courts' walls





  const H = places.HEICHAL;
  const BX = H.door[1]; // the golden doors, in the front wall of the house
  const FX = metres(BX + cubits(16)); // the front face of the porch: eleven cubits of porch and five of wall
  const ROOF = metres(F + cubits(100));
  const [PZ0, PZ1] = [H.z0, H.z1]; // the porch's great gate, twenty cubits wide
  const PH = cubits(40);
  const [DZ0, DZ1] = [H.door[2], H.door[3]];
  const DH = cubits(20);
  const HY = metres(F + cubits(40));
  const wingsA = MB ? [] : [span(BX, FX, F, ROOF, -88.5, -79.5, front), span(BX, FX, F, ROOF, -37.5, -28.5, front)];



  const PI = PORCH.PORCH_INNER, [HZ0, HZ1] = [PORCH.PORCH_HALL.z0, PORCH.PORCH_HALL.z1];
  const porchBody = (top) => [
    span(PI, FX, F, top, -79.5, PZ0, front),
    span(PI, FX, F, top, PZ1, -37.5, front),
    span(PI, FX, UF + PH, top, PZ0, PZ1, front),
    span(BX, PI, F, top, -79.5, HZ0, front),
    span(BX, PI, F, top, HZ1, -37.5, front),
    span(BX, PI, UF + PH, top, HZ0, HZ1, front), // the hall's ceiling, at the height of the gate
    span(FX - 0.2, FX, F, UF, PZ0, PZ1, front), // the sill, flush with the top of the twelve steps
    span(PI, FX - 0.2, UF - 0.45, UF, PZ0, PZ1, wall), // the floor through the front wall, behind the sill
    span(BX, PI, UF - 0.45, UF, HZ0, HZ1, wall), // the hall's floor
  ];
  const porch = MB ? [
    ...porchBody(F + PT),
    span(BX, FX, F, F + WH, -88.5, -79.5, front),
    span(BX, FX, F, F + WH, -37.5, -28.5, front),
  ] : [

    ...wingsA,
    ...porchBody(ROOF),
  ];





  const { WICKET: WK, CELL: C, CELL_DOOR: CD } = PORCH;
  const house = [
    span(H.x1, BX, F, ROOF, -79.5, WK.z0, white),
    span(H.x1, BX, F, ROOF, WK.z1, DZ0, white),
    span(H.x1, BX, F, UF, WK.z0, WK.z1, white),
    span(H.x1, BX, UF + WK.h, ROOF, WK.z0, WK.z1, white),
    span(H.x1, BX, F, ROOF, DZ1, -37.5, white),
    span(H.x1, BX, F, UF, DZ0, DZ1, white),
    span(H.x1, BX, UF + DH, ROOF, DZ0, DZ1, white),
    span(-96.5, C.x0, F, ROOF, -79.5, H.z0, white),
    span(C.x0, H.x1, F, ROOF, -79.5, C.z0, white),
    span(C.x0, H.x1, F, UF, C.z0, H.z0, white),
    span(C.x0, H.x1, UF + C.h, ROOF, C.z0, C.z1, white),
    span(C.x0, CD.x0, UF, ROOF, C.z1, H.z0, white),
    span(CD.x1, H.x1, UF, ROOF, C.z1, H.z0, white),
    span(CD.x0, CD.x1, UF + CD.h, ROOF, C.z1, H.z0, white),
    span(-96.5, H.x1, F, ROOF, H.z1, -37.5, white),
    span(H.inner - 0.1, H.x1, HY, ROOF, H.z0, H.z1, white), // from where the solid block behind the curtains ends
    span(-96.5, H.inner - 0.1, F, ROOF, H.z0, H.z1, white),
  ];
  const leaf = new THREE.MeshStandardMaterial({ color: "#e2b85c", emissive: "#3a2808", map: ashlar, roughness: 0.4, metalness: 0.7 });
  const goldSkin = [
    span(H.x0, CD.x0, UF, HY, H.z0, H.z0 + 0.06, leaf),
    span(CD.x1, H.x1, UF, HY, H.z0, H.z0 + 0.06, leaf),
    span(CD.x0, CD.x1, UF + CD.h, HY, H.z0, H.z0 + 0.06, leaf),
    span(H.x0, H.x1, UF, HY, H.z1 - 0.06, H.z1, leaf),
    span(H.x1 - 0.06, H.x1, UF, HY, H.z0, DZ0, leaf),
    span(H.x1 - 0.06, H.x1, UF, HY, DZ1, H.z1, leaf),
    span(H.x1 - 0.06, H.x1, UF + DH, HY, DZ0, DZ1, leaf),
    span(H.x0, H.x1, HY - 0.06, HY, H.z0, H.z1, leaf),
  ];
  const floorSkin = span(H.x0, H.x1, UF, UF + 0.025, H.z0, H.z1, leaf); // the floor, gold as well, at the top of the twelve steps
  goldSkin.push(floorSkin);
  tag("heichal", porch, house, goldSkin);
  part("sanctuary", porch, house, goldSkin);
  part("porch", porch);
  part("sanctuary.floor", floorSkin);

  const weave = curtainTexture();
  weave.repeat.set(3, 1);
  const cloth = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.95 });
  const veils = [];
  for (const x of [H.curtain, H.inner]) veils.push(put(new THREE.BoxGeometry(0.08, HY - UF, H.z1 - H.z0), cloth, x - 0.04, (UF + HY) / 2, AZ, g));
  tag("curtains", veils);

  opening("curtains", [H.inner, H.curtain], [UF, HY], [H.z0, H.z1]);
  span(H.x0 + 0.06, H.x0 + 0.31, HY - 0.75, HY - 0.375, H.z0, H.z1, gold); // the rod it hangs from



  const MX = -65.25, MZ = -54.875, MY = metres(UF + hands(18));
  const menorah = new THREE.Group();
  menorah.position.set(MX, UF, MZ);
  put(new THREE.CylinderGeometry(0.06, 0.06, hands(18), 8), gold, 0, hands(9), 0, menorah);
  put(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 8), gold, 0, 0.11, 0, menorah);

  for (const r of [0.2, 0.4, 0.6]) {
    const arm = put(new THREE.TorusGeometry(r, 0.03, 5, 16, Math.PI), gold, 0, hands(14.5), 0, menorah);
    arm.rotation.z = Math.PI;
    for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.03, 0.03, hands(3.5), 6), gold, s * r, hands(16.25), 0, menorah);
  }
  const lamps = [];
  for (const dx of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
    put(new THREE.CylinderGeometry(0.05, 0.035, 0.06, 8), gold, dx, hands(18) - 0.03, 0, menorah);
    lamps.push(put(new THREE.ConeGeometry(0.035, 0.12, 5), flame("#ffc35a", 0.95), MX + dx, MY + 0.13, MZ, g));
  }
  g.add(menorah);
  tag("menorah", menorah);
  const menorahSteps = [];
  for (let i = 0; i < 3; i += 1) menorahSteps.push(block(0.7 - i * 0.2, 0.12, 0.7, marble, MX + 1.5 - i * 0.125, UF + 0.06 + i * 0.12, MZ));
  tag("menorah-steps", menorahSteps);
  const lampGlow = halo("#ffcf7a", 2.6, 0.55, g);
  lampGlow.position.set(MX, MY + 0.14, MZ);

  const golden = [block(0.48, 0.96, 0.48, gold, MX + 1.5, UF + 0.48, AZ), block(0.3, 0.03, 0.3, glow("#ff7a2a"), MX + 1.5, UF + 0.975, AZ)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) golden.push(block(0.08, 0.1, 0.08, gold, MX + 1.5 + sx * 0.2, UF + 1.01, AZ + sz * 0.2));
  tag("golden-altar", golden);

  const TZ = -62, bread = mat("#d9a35e"), table = [block(0.96, 0.06, 0.48, gold, MX, UF + 0.72, TZ)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.push(block(0.05, 0.69, 0.05, gold, MX + sx * 0.44, UF + 0.345, TZ + sz * 0.2));
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) table.push(block(0.4, 0.075, 0.3, bread, MX + sx * 0.24, UF + 0.79 + i * 0.085, TZ));
    table.push(put(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 8), gold, MX + sx * 0.24, UF + 1.32, TZ, g));
  }
  tag("table", table);

  const porchTables = [];
  for (const [x, m] of [[-44.5, marble], [-42.25, gold]]) {
    porchTables.push(block(0.96, 0.08, 0.48, m, x, UF + 0.72, -53.9375));
    porchTables.push(block(0.7, 0.68, 0.3, m, x, UF + 0.34, -53.9375));
  }
  tag("porch-tables", porchTables);


  foot(FX + 0.65, -88.5, FX + 0.65, PZ0 - 2.4, 1, 0);
  foot(FX + 0.65, PZ1 + 2.4, FX + 0.65, -28.5, 1, 0);
  foot(FX - 0.06, -88.5, FX + 0.65, -88.5, 0, -1);
  foot(FX - 0.06, -28.5, FX + 0.65, -28.5, 0, 1);
  foot(H.x0 + 0.1, H.z0, FX, H.z0, 0, 1);
  foot(H.x0 + 0.1, H.z1, FX, H.z1, 0, -1);



  const frame = [];


  const REBATE = 0.6, HEAD = 0.375;
  for (let k = 0; k < 4; k += 1) {
    const proj = 0.4 + 0.4 * k, near = k * REBATE, far = near + REBATE, head = UF + PH + HEAD * k; // the outermost head ends where the first timber lintel begins
    const foot = porchStepY(FX + proj - 0.01, F); // each jamb stands on the tread under its outer face, not in the air over the steps
    for (const [za, zb] of [[PZ0 - far, PZ0 - near], [PZ1 + near, PZ1 + far]]) frame.push(span(FX, FX + proj, foot, head, za, zb, front));
    frame.push(span(FX, FX + proj, head, head + HEAD, PZ0 - far, PZ1 + far, front));
  }
  tag("heichal", frame);



  const PZC = (PZ0 + PZ1) / 2, TIER_H = cubits(1.5), COURSE_H = cubits(1);
  const timber = ["#6e4526", "#744828", "#6a4224", "#714626", "#684023"].map((c) => mat(c, { roughness: 0.82 }));
  const lintels = [], lintelStone = [];
  let yL = UF + PH + 1.5, topWidth = 0;
  for (let i = 0; i < 5; i += 1) {
    const half = (PZ1 - PZ0) / 2 + cubits(i + 1);
    topWidth = 2 * half;
    lintels.push(span(FX - 0.1, FX + 0.3, yL, yL + TIER_H, PZC - half, PZC + half, timber[i])); // let into the wall, a hand proud of it
    for (const end of [-1, 1]) lintels.push(span(FX - 0.1, FX + 0.32, yL + 0.04, yL + TIER_H - 0.04, PZC + end * half - 0.03, PZC + end * half + 0.03, dark)); // end grain
    yL += TIER_H;
    if (i < 4) { lintelStone.push(span(FX - 0.1, FX + 0.18, yL, yL + COURSE_H, PZC - half, PZC + half, front)); yL += COURSE_H; }
  }
  if (Math.abs(topWidth - cubits(30)) > 1e-6) throw new Error("the lintel tiers do not add up to the thirty cubits the sources state");
  tag("lintel-tiers", lintels, lintelStone);
  part("lintel.top", lintels[lintels.length - 3]);




  const FZ0 = -88.5, FZ1 = -28.5;
  const mouldings = [];
  const band = (y0, y1, proj, material, [za, zb] = [FZ0, FZ1]) => mouldings.push(span(FX, FX + proj, F + y0, F + y1, za, zb, material)); // from the face outward, so its ends do not lie in the wall's own side
  const FRONT = { x0: FX, za: FZ0, zb: FZ1, ret: BX };
  const wrapBand = (y0, y1, proj, material, o = FRONT) => {
    mouldings.push(span(o.x0 - 0.05, o.x0 + proj, F + y0, F + y1, o.za - proj, o.zb + proj, material));
    for (const [za, zb] of [[o.za - proj, o.za + 0.05], [o.zb - 0.05, o.zb + proj]]) mouldings.push(span(o.ret + 0.02, o.x0 - 0.05, F + y0, F + y1, za, zb, material)); // the returns down both sides, from just inside the back face up to where the front member begins, so no two faces share a plane
  };
  const PZC2 = (PZ0 + PZ1) / 2;
  const sides = [[FZ0, PZ0 - 2.4], [PZ1 + 2.4, FZ1]]; // either side of the gate's gold piers
  for (const zs of sides) { // the plinth: six cubits, a footing, a stepped body and a moulded top
    band(0, 0.5, 0.6, front, zs); band(0.5, 3.0, 0.35, front, zs); band(3.0, 3.6, 0.65, front, zs);
  }
  const beltSides = MB ? [[-79.5, PZC2 - 8.6], [PZC2 + 8.6, -37.5]] : [[FZ0, PZC2 - 8.6], [PZC2 + 8.6, FZ1]]; // the first belt (five cubits at 27.6 m), broken where the portal's stepped frame (8.4 m either side of the axis) and the lintels stand
  for (const zs of beltSides) { band(27.6, 28.2, 0.3, front, zs); band(29.4, 30.0, 0.3, front, zs); band(30.0, 30.6, 0.7, front, zs); }

  const pilasterStone = fine ? pbrStone(kit.front, "#d9d0bd", {}, { macro: 0.05 }) : front; // a shade darker than the wall, so a pilaster reads as one
  const SCROLL = new THREE.TorusGeometry(0.4, 0.07, 5, 14, Math.PI * 1.6);
  const crown = (top, o) => { // architrave, gold frieze, dentils, cyma, corona and coping, under `top` (metres above the floor)
    wrapBand(top - 4.8, top - 3.9, 0.35, front, o); wrapBand(top - 3.9, top - 2.7, 0.2, plate, o); wrapBand(top - 2.7, top - 2.3, 0.5, front, o); wrapBand(top - 2.3, top - 2.0, 0.9, front, o); wrapBand(top - 2.0, top - 1.8, 1.25, front, o);



    wrapBand(top - 1.8, top - 0.3, 0.14, plate, o);
    wrapBand(top - 0.3, top + 0.08, 0.4, plate, o); // the coping, a lip above the roof


    const ns = Math.floor((o.zb - o.za - 0.6) / 1.2), scroll = new THREE.InstancedMesh(SCROLL, plate, ns), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < ns; i += 1) {
      e.set(0, Math.PI / 2, i % 2 ? Math.PI * 0.75 : -Math.PI * 0.25);
      scroll.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(o.x0 + 0.24, F + top - 3.3, o.za + 0.9 + i * 1.2), q.setFromEuler(e), one));
    }
    g.add(scroll);
    mouldings.push(scroll);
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

  const MODEL = flag("model", true) && !MB, B0 = -96.5;
  if (MODEL) for (const [a, b, p, mt = front] of [[27.6, 28.2, 0.3], [29.4, 30, 0.3], [30, 30.6, 0.7], [55.2, 56.1, 0.35], [56.1, 57.3, 0.2, plate], [57.3, 57.7, 0.5], [57.7, 58, 0.9], [58, 58.2, 1.25], [58.2, 59.7, 0.14, plate], [59.7, 60.08, 0.4, plate]])
    for (const [x0, x1, z0, z1] of [[B0 - p, BX + 0.02, -79.5 - p, -79.45], [B0 - p, BX + 0.02, -37.55, -37.5 + p], [B0 - p, B0 + 0.05, -79.5 - p, -37.5 + p]]) mouldings.push(span(x0, x1, F + a, F + b, z0, z1, mt));
  tag("front-mouldings", mouldings);




  const veined = fine ? pbrStone(kit.front, "#ecd5ca", {}, { macro: 0.05 }) : marble;
  const engaged = [], SHAFT_R = 1.4;
  for (const z of PORCH_PILASTERS.z) { // world/places.js stops the walk at their bases
    const top = MB && (z < -79.5 || z > -37.5) ? WH : PT;
    const y0 = F + 3.6, cap = F + top - 7.8, inner = z > -79.5 && z < -37.5;
    engaged.push(span(FX, FX + PORCH_PILASTERS.out, y0, y0 + 0.45, z - PORCH_PILASTERS.half, z + PORCH_PILASTERS.half, front), span(FX, FX + 1.3, y0 + 0.45, y0 + 0.8, z - 1.9, z + 1.9, front));


    engaged.push(put(new THREE.CylinderGeometry(SHAFT_R, SHAFT_R, cap - y0 - 0.8, 16, 1, false, 0, Math.PI), inner ? veined : pilasterStone, FX, (y0 + 0.8 + cap) / 2, z, g));
    engaged.push(span(FX, FX + SHAFT_R + 0.1, y0 + 0.8, y0 + 1.1, z - SHAFT_R - 0.1, z + SHAFT_R + 0.1, front)); // a torus-like ring at its foot (a box: ours)
    engaged.push(span(FX, FX + 1.25, cap, cap + 0.3, z - 1.8, z + 1.8, gold));
    for (let i = 0; i < 3; i += 1) engaged.push(span(FX, FX + 1.2 + 0.12 * i, cap + 0.3 + i * 0.75, cap + 1.05 + i * 0.75, z - 1.75 - 0.12 * i, z + 1.75 + 0.12 * i, gold));
    engaged.push(span(FX, FX + 1.6, cap + 2.55, cap + 3.0, z - 2.15, z + 2.15, gold));
    for (const end of [-1, 1]) engaged.push(put(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 14).rotateZ(Math.PI / 2), gold, FX + 1.35, cap + 2.25, z + end * 1.9, g)); // a volute under each corner of the abacus, as the free pillars have (ours)
    for (let row = 0; row < 2; row += 1) for (let j = 0; j < 5; j += 1) {
      const leaf = put(new THREE.BoxGeometry(0.12, 0.8, 0.5), gold, FX + 1.27 + row * 0.12, cap + 0.75 + row * 0.75, z + (j - 2) * (0.72 + row * 0.05), g);
      leaf.rotation.z = -0.3; // the tip leans out from the bell
      engaged.push(leaf);
    }
  }
  tag("front-mouldings", engaged);

  const wingWindows = [], windowDark = mat("#4a3f33", { roughness: 1 });

  for (const [z, y] of MB ? [[-87.0, 5.6], [-80.8, 5.6], [-30.0, 5.6], [-36.2, 5.6]] : []) {
    wingWindows.push(span(FX - 0.02, FX + 0.04, F + y, F + y + 1.4, z - 0.45, z + 0.45, windowDark));
    wingWindows.push(span(FX - 0.02, FX + 0.3, F + y + 1.4, F + y + 1.7, z - 0.7, z + 0.7, front));
    wingWindows.push(span(FX - 0.02, FX + 0.3, F + y - 0.25, F + y, z - 0.65, z + 0.65, front));
  }
  tag("porch-wings", wingWindows, wingsA);



  const spikes = [];
  const [sz0, sz1, sxs] = MB ? [-79.5, -37.5, [BX + 0.1, -96.0]] : [FZ0, FZ1, [FX + 0.1, BX + 0.3]];
  for (let z = sz0 + 0.3; z <= sz1 - 0.25; z += 0.6) for (const x of sxs) if (!(MODEL && x === sxs[1] && z > -79.5 && z < -37.5)) spikes.push([x, ROOF + 0.3, z]);
  if (MODEL) { for (let x = B0 + 0.3; x <= sxs[1]; x += 0.6) for (const z of [-79.4, -37.6]) spikes.push([x, ROOF + 0.3, z]); for (let z = -78.8; z <= -38.15; z += 0.6) spikes.push([B0 + 0.1, ROOF + 0.3, z]); }
  if (!MB) for (let x = sxs[1] + 0.6; x <= sxs[0] - 0.55; x += 0.6) for (const z of [sz0 + 0.1, sz1 - 0.1]) spikes.push([x, ROOF + 0.3, z]); // and down both sides: a crown, not two rows
  if (MB) { // gold spikes along the porch's and the wings' parapets as well
    for (const [za, zb, top] of [[-79.5, -37.5, PT], [FZ0, -79.5, WH], [-37.5, FZ1, WH]]) for (let z = za + 0.45; z <= zb - 0.4; z += 0.9) spikes.push([FX - 0.3, F + top + 1.75 + 0.3, z]);
  }

  const SPIKE = cubits(1);
  const spikeGold = new THREE.MeshStandardMaterial({ color: "#f0c24a", roughness: 0.25, metalness: 0.9 });
  const spikeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, SPIKE, 4).rotateY(Math.PI / 4), spikeGold, spikes.length);
  spikes.forEach((p, i) => spikeMesh.setMatrixAt(i, m4.makeTranslation(p[0], p[1] + SPIKE / 2 - 0.3, p[2]))); // standing on the roof's edge
  g.add(spikeMesh);
  tag("front-parapet", spikeMesh);
  const glints = [0, 1, 2].map((k) => {
    const pts = spikes.filter((_, i) => i % 3 === k).map((p) => [p[0], p[1] + SPIKE - 0.3, p[2]]);
    const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ map: haloTexture(), color: "#fff0c0", size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    points.frustumCulled = false;
    points.visible = false; // at a cubit high the spikes are too small to carry a glint: it read as a row of glowing dots
    g.add(points);
    return points;
  });

  const gate = [];
  for (const z of [DZ0 - 0.6, DZ1 + 0.6]) gate.push(span(BX, BX + 0.4375, UF, UF + DH + 1.2, z - 0.6, z + 0.6, plate));
  gate.push(span(BX, BX + 0.4375, UF + DH, UF + DH + 1.2, DZ0 - 1.2, DZ1 + 1.2, plate));
  for (const z of [DZ0, DZ1 - 0.06]) gate.push(span(H.x1, BX, UF, UF + DH, z, z + 0.06, plate)); // plate-lined reveals through the six cubits of the doorway's wall
  gate.push(span(H.x1, BX, UF + DH - 0.06, UF + DH, DZ0, DZ1, plate));

  opening("gate.sanctuary", [H.x1, BX], [UF, UF + DH], [DZ0, DZ1]);

  opening("gate.porch", [FX, FX + 0.625], [UF, UF + PH], [PZ0, PZ1]);




  const LEAF = cubits(5), LEAF_T = 0.3;
  const doors = [];
  for (const pinX of [BX - LEAF_T, H.x1]) for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(pinX, UF, AZ + side * 3);
    for (const m of panelled({ w: LEAF, h: DH, rows: 5, cols: 1, thick: LEAF_T }, [LEAF_T / 2, 0, -side * LEAF / 2], { face: gold, frame: cedar, boss: gold })) hinge.add(m);
    g.add(hinge);
    doors.push({ hinge, side });
  }



  const S = PORCH.SOUTH_WICKET, LF = PORCH.WICKET_LEAF, wicketW = WK.z1 - WK.z0, wicketT = LF.z1 - LF.z0;
  for (const m of panelled({ w: wicketW, h: WK.h, rows: 2, cols: 1, thick: wicketT }, [0, 0, 0], { face: cedar, frame: dark, boss: gold })) {
    m.rotation.y = Math.PI / 2; // turned to lie along the passage
    m.position.set((LF.x0 + LF.x1) / 2, UF, (LF.z0 + LF.z1) / 2);
    g.add(m);
    gate.push(m);
  }
  gate.push(box(0.2, 0.3, 0.06, bronze, LF.x0 + 0.25, UF + 1.5, LF.z1 + 0.03, g));
  for (const m of panelled({ w: S.z1 - S.z0, h: S.h, rows: 2, cols: 1, thick: 0.22 }, [BX + 0.04, UF, (S.z0 + S.z1) / 2], { face: cedar, frame: dark, boss: gold })) { g.add(m); gate.push(m); }
  for (const [z0, z1] of [[WK.z0, WK.z1], [S.z0, S.z1]]) gate.push(span(BX, BX + 0.25, UF + WK.h, UF + WK.h + 0.3125, z0 - 0.1875, z1 + 0.1875, gold));
  opening("wicket.north", [WK.x0, WK.x1], [UF, UF + WK.h], [WK.z0, WK.z1]);
  tag("great-gate", gate, doors.map((d) => d.hinge));



  const R = rng(3008);
  const poleY = UF + DH + 2.4, poleXs = [BX + 0.2, FX - 0.2];
  const poles = [], vineParts = [];
  for (let k = 0; k < 5; k += 1) {
    const pz = AZ + (k - 2) * 2.25;
    const pole = put(new THREE.CylinderGeometry(0.11, 0.12, poleXs[1] - poleXs[0], 8).rotateZ(Math.PI / 2), cedar, (poleXs[0] + poleXs[1]) / 2, poleY + (k % 2) * 0.35, pz, g);
    poles.push(pole);
  }
  const stems = [];
  for (const side of [-1, 1]) stems.push(box(0.1, poleY - UF, 0.1, gold, BX + 0.55, (UF + poleY) / 2, AZ + side * (cubits(5) + 0.45), g)); // the stem rises beside each door jamb
  const leafGeo = new THREE.SphereGeometry(0.17, 6, 4).scale(1, 0.12, 0.78), leafN = 260;
  const leaves = new THREE.InstancedMesh(leafGeo, gold, leafN);
  for (let i = 0; i < leafN; i += 1) {
    const k = Math.floor(R() * 5), along = R();

    const round = R() * Math.PI * 2, out = 0.13 + R() * 0.05;
    const pos = new THREE.Vector3(poleXs[0] + 0.4 + along * (poleXs[1] - poleXs[0] - 0.8), poleY + (k % 2) * 0.35 + Math.sin(round) * out, AZ + (k - 2) * 2.25 + Math.cos(round) * out);
    m4.compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 1.2 - 0.6, R() * 6.28, R() * 1.2 - 0.6)), new THREE.Vector3().setScalar(0.8 + R() * 0.7));
    leaves.setMatrixAt(i, m4);
  }
  const clusterN = 16, berryGeo = new THREE.SphereGeometry(0.065, 6, 4), berries = new THREE.InstancedMesh(berryGeo, gold, clusterN * 7);
  for (let c = 0; c < clusterN; c += 1) {
    const k = c % 5, cx = poleXs[0] + 0.6 + R() * (poleXs[1] - poleXs[0] - 1.2), cz = AZ + (k - 2) * 2.25 + (R() - 0.5) * 0.3, cy = poleY + (k % 2) * 0.35 - 0.15 - R() * 0.02; // hung from the underside of its pole, the top row touching the timber
    for (let b = 0; b < 7; b += 1) {
      const row = b < 3 ? 0 : b < 6 ? 1 : 2, col = row === 0 ? b - 1 : row === 1 ? b - 4.5 : 0;
      m4.makeTranslation(cx + col * 0.1, cy - row * 0.11, cz + (b % 2) * 0.04);
      berries.setMatrixAt(c * 7 + b, m4);
    }
  }
  g.add(leaves, berries);
  vineParts.push(leaves, berries, ...stems);
  tag("golden-vine", vineParts);

  const chains = [], linkGeo = new THREE.TorusGeometry(0.065, 0.014, 4, 8), linkN = 4 * 50;
  const links = new THREE.InstancedMesh(linkGeo, gold, linkN);
  const chainZs = [AZ - 3.6, AZ - 1.2, AZ + 1.2, AZ + 3.6];
  chainZs.forEach((cz, c) => {
    for (let i = 0; i < 50; i += 1) {
      m4.compose(new THREE.Vector3((BX + FX) / 2 + 1.4, UF + PH - 0.1 - i * 0.14, cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i % 2) * Math.PI / 2), new THREE.Vector3(1, 1.3, 1));
      links.setMatrixAt(c * 50 + i, m4);
    }
  });
  g.add(links);
  chains.push(links);
  tag("porch-poles", poles, chains);
  const bolt = box(0.375, 0.375, 4.5, cedar, BX + 0.275, UF + 4.25, AZ, g);
  const doorHalo = halo("#ffd98a", 1, 0, g);
  doorHalo.position.set(BX + 0.75, UF + 6.5, AZ);
  const spill = pool("#ffd27a", 25, 15, 0, g);
  spill.position.set(BX + 10, UF + 0.075, AZ);





  const altarStone = fine ? pbrStone(kit.marble, "#fbf8ee") : mat("#f4efe3", { map: ashlar }); // whitewashed
  const T1 = hands(6), T2 = hands(30), T3 = hands(18), T4 = hands(4);
  const B2 = PF + T1 + T2, B3 = B2 + T3, B4 = B3 + T4;



  const baseBlocks = [
    span(AX - cubits(16), AX + cubits(15), PF, PF + T1, AZ - cubits(16), AZ + cubits(15), altarStone),
    span(AX - cubits(16), AX - cubits(15), PF, PF + T1, AZ + cubits(15), AZ + cubits(16), altarStone),
    span(AX + cubits(15), AX + cubits(16), PF, PF + T1, AZ - cubits(16), AZ - cubits(15), altarStone),
  ];
  const square = block(cubits(30), T2, cubits(30), altarStone, AX, PF + T1 + T2 / 2, AZ);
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
  const rampGeo = tileBox(metres(RAMP.x1 - RAMP.x0), TOP - PF, RZ0 - RZ1, altarStone.userData.tile ?? 6);
  const rp = rampGeo.attributes.position;
  for (let i = 0; i < rp.count; i += 1) if (rp.getZ(i) > 0 && rp.getY(i) > 0) rp.setY(i, -(TOP - PF) / 2 + 0.05);
  rampGeo.computeVertexNormals();
  tag("ramp", put(rampGeo, altarStone, AX, (PF + TOP) / 2, (RZ0 + RZ1) / 2, g));
  if (Math.abs(B4 - TOP) > 1e-6) throw new Error("the altar's tiers do not add up to the height the sources state");


  const fire = createAltarFire({ cedar, parent: g, at: [AX, TOP, AZ] });
  const iron = new THREE.MeshStandardMaterial({ color: "#5c6166", metalness: 0.8, roughness: 0.42 });
  tag("slaughter-place", buildSlaughterPlace({ iron, marble, cedar, floor: PF, parent: g }));


  const drain = buildAltarDrain({ span, g, floor: PF, at: [AX, AZ], marble, dark, iron });
  part("altar.drain-holes", drain.holes);
  drain.holes.forEach((hole, i) => part(`altar.drain-hole-${i}`, hole));
  part("altar.drain-slab", drain.slab);
  part("altar.drain-ring", drain.ring[0]);


  const laver = new THREE.Group();
  laver.position.set(...places.LAVER);
  const laverStand = new THREE.Group(); // the drawn stand, which laver.js hides once the model has loaded
  laver.add(laverStand);
  put(new THREE.CylinderGeometry(0.62, 0.95, 1.1, 10), bronze, 0, 0.55, 0, laverStand);
  put(new THREE.CylinderGeometry(1.55, 0.7, 1.05, 12), bronze, 0, 1.62, 0, laverStand);
  const laverWater = put(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 48), glow("#5d86b8"), 0, 2.1, 0, laver); // kept when the model loads, moved to its water line
  for (let i = 0; i < 12; i += 1) put(new THREE.ConeGeometry(0.07, 0.3, 5), gold, Math.cos((i * Math.PI) / 6) * 1.25, 1.25, Math.sin((i * Math.PI) / 6) * 1.25, laverStand).rotation.set(Math.sin((i * Math.PI) / 6) * 1.4, 0, -Math.cos((i * Math.PI) / 6) * 1.4);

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



  const goldFloor = UF + 0.025;
  patch(MX + 1.5, MZ, 1.5, goldFloor); // the stone with its three steps
  patch(MX + 1.5, AZ, 0.95, goldFloor); // the altar of incense
  patch(MX, TZ, 1.5, goldFloor); // the table with the bread
  for (const x of [-44.5, -42.25]) patch(x, -53.9375, 1.35); // the porch's two tables
  const [LX, , LZ] = places.LAVER;
  patch(LX, LZ, 1.5); // under the basin's foot (the model's; the drawn stand's is a little wider)
  patch(LX, LZ - 2, 0.9); // under the wheel's frame, on the side the model puts it (laver.js)


  const torches = [];

  const spots = [[NICANOR_WEST - 0.09, 4.125, -62.875], [NICANOR_WEST - 0.09, 4.125, -54.125], [NICANOR_EAST + 0.09, 4.125, -62.875], [NICANOR_EAST + 0.09, 4.125, -54.125], [FX + 0.09, 5.25, PZ0 - 3.25], [FX + 0.09, 5.25, PZ1 + 3.25]]; // the porch's two on its face, between the gate's frame and a pilaster (they hung a metre out from it)


  for (const x of [-97, -84, -20]) spots.push([x, 4.5, -98 + 0.09]);
  for (const x of [-84, -57, -35]) spots.push([x, 4.5, -19 - 0.09]);
  for (const [x, y, z] of spots) {
    box(0.175, 1.375, 0.175, cedar, x, F + y - 0.875, z, g);
    const f = put(new THREE.ConeGeometry(0.3, 1, 5), flame("#ffb24a", 0.95), x, F + y + 0.25, z, g);
    const h = halo("#ff9c3c", 5.25, 0.75, g);
    h.position.set(x, F + y + 0.3125, z);
    torches.push({ f, h });
  }


  const festive = buildFestive(places, gold, cedar);
  g.add(festive.willows, festive.stands, festive.chanukah);




  if (wallRuns.length) {
    const crown = new THREE.Mesh(wallCorniceGeometry(wallRuns), wallBothSides);
    crown.castShadow = true; crown.receiveShadow = true; g.add(crown);
    wallParts.push(crown); tag("court-walls", crown);
  }
  const dynamic = new Set([...wallParts, menorah, festive.willows, festive.stands, festive.chanukah, lampGlow, ...lamps, doorHalo, spill, bolt, fire.group, laver, ...doors.map((d) => d.hinge), ...torches.flatMap((t) => [t.f, t.h])]);

  if (skirts.length) g.add(flatMesh(skirts, footMaterial(), 1));
  if (patches.length) g.add(flatMesh(patches, contactMaterial(), 2));



  g.updateMatrixWorld(true);
  const measure = {}, bounds = new THREE.Box3();
  for (const [key, objects] of [...parts, ...detail]) {
    bounds.makeEmpty();
    for (const o of objects) bounds.expandByObject(o);
    measure[key] = { min: bounds.min.toArray(), max: bounds.max.toArray() };
  }
  Object.assign(measure, openings);
  mergeStatic(g, dynamic);


  const loose = (list) => list.filter((o) => o.isMesh && !o.isInstancedMesh && !o.material.transparent && !Array.isArray(o.material) && o.geometry.attributes.uv && o.geometry.attributes.normal && o.matrixWorld.determinant() > 0);
  foldInto(loose(laverStand.children), laverStand);
  foldInto(loose(wheel.children), wheel);
  foldInto(loose(menorah.children), menorah);
  for (const { hinge } of doors) foldInto(loose(hinge.children), hinge);
  const wallFolded = foldInto(loose(wallParts), g);
  wallParts.splice(0, wallParts.length, ...wallParts.filter((o) => o.parent), ...wallFolded); // `?walls=1` still hides them all
  const altarDrawn = g.children.find((o) => o.isMesh && o.material === altarStone); // hidden when the altar model loads (hero-objects.js)
  g.traverse((o) => {
    if (!o.isMesh) return;
    const solid = o.material.isMeshStandardMaterial && !o.material.transparent;
    o.castShadow = solid;
    o.receiveShadow = solid;
  });


  const overridable = new Map();
  g.traverse((o) => {
    if (o.isMesh && o.material?.userData?.reconstruction) overridable.set(o.material.userData.reconstruction, [...(overridable.get(o.material.userData.reconstruction) ?? []), o]);
  });
  return { g, glints, elements: [...parts.keys()], overridable, columns, columnMesh, order, altarDrawn, measure, soreg, walls: { parts: wallParts, merlons: wallMerlonMesh, runs: wallRuns }, gold, bronze, doors, bolt, menorah, menorahAt: [MX, MZ], lamps, lampGlow, festive, doorHalo, spill, wheel, laverStand, laverWater, torches, hearthHall, rooms, fire: { update: fire.update, setLevel: fire.setLevel, counts: fire.counts, halo: fire.halo, plume: fire.plume } };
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

/** Meshes under `parent` folded into one mesh per material in `parent`'s frame; the originals leave the scene. */
function foldInto(meshes, parent) {
  if (meshes.length < 2) return [];
  parent.updateMatrixWorld(true);
  const inverse = parent.matrixWorld.clone().invert(), groups = new Map();
  for (const o of meshes) {
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld.clone().premultiply(inverse));
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(geo);
    o.parent.remove(o);
  }
  return [...groups].map(([material, geos]) => { const mesh = new THREE.Mesh(foldGeometries(geos), material); parent.add(mesh); return mesh; });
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


  const pts = [];
  for (let x = -100; x <= 87.5; x += 7.5) for (const z of [-99, -18]) if (x < 8.75 || x > 11.25) pts.push(x, (x < 9.25 ? F : WOMEN) + cubits(25) + 0.25, z); // just over the walls (twenty-five cubits)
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
