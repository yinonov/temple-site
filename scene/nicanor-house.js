// The Nicanor gatehouse. The opening is the Mishnah's ten by twenty (Middot 2:3). The building is fifty
// cubits from the women's court floor, Josephus's height for this gate (War 5.205). The forty-cubit doors
// are not built. Two wickets, one in each pier (Middot 2:6): each is a shut door on the court's side, let half a metre
// into the pier; their size is imagined, and the Mishnah does not say where they led. The leaves are bronze, panelled,
// with studs, and stand open against the passage's two sides. No inscription and no gold plate. The house stands on a
// base down to the women's court floor. Its front toward the women's court is `buildNicanorFront`, imagined throughout.
import * as THREE from "three";
import { cubits, metres } from "../world/units.js";
import { NICANOR_EAST, NICANOR_WEST, NICANOR_OPEN, NICANOR_PIERS, NICANOR_CHAMBERS, WICKET, wicketGaps } from "../world/court-gates.js";
import { tileBox } from "./kit.js";

export function corinthianBronze() {
  const m = new THREE.MeshStandardMaterial({
    color: "#c4893a", metalness: 1, roughness: 0.34, envMapIntensity: 1.6,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float fres = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.7);
       outgoingLight += vec3(0.62, 0.32, 0.08) * fres;
       #include <opaque_fragment>`,
    );
  };
  return m;
}

const RECESS = 0.5; // how deep a wicket's door is let into its pier

function fold(geos) {
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const size = geos[0].attributes[name].itemSize;
    const out = new Float32Array(geos.reduce((n, g) => n + g.attributes[name].count * size, 0));
    let at = 0;
    for (const g of geos) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  merged.computeBoundingSphere();
  return merged;
}

function addBox(geos, sx, sy, sz, x, y, z) {
  const g = new THREE.BoxGeometry(sx, sy, sz);
  g.translate(x, y, z);
  geos.push(g.toNonIndexed());
}

/**
 * Panelled leaves with studs, standing open flat against the east face, one each side of the opening and clear of it
 * (they used to cover 0.9 m of the opening each, and the walk went through them). They stand on the top step of the
 * fifteen, which is wide enough to carry them (world/semicircle.js). One mesh, plus one instanced stud mesh.
 */
export function buildNicanorDoors({ parent, floor, axis }) {
  const bronze = corinthianBronze();
  const geos = [];
  const studs = [];
  const leafW = cubits(5), leafH = cubits(20), thick = 0.18;
  const rows = 5, cols = 2, rail = 0.16;
  const half = (NICANOR_OPEN[1] - NICANOR_OPEN[0]) / 2;
  for (const side of [-1, 1]) {
    const x = NICANOR_EAST + thick / 2 + 0.02;
    const zc = axis + side * (half + leafW / 2);
    addBox(geos, thick, leafH, leafW, x, floor + leafH / 2, zc);
    const cellH = leafH / rows, cellW = leafW / cols;
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
      const y = floor + (r + 0.5) * cellH;
      const z = zc - leafW / 2 + (c + 0.5) * cellW;
      const ph = cellH - rail * 2, pw = cellW - rail * 2;
      addBox(geos, 0.12, ph, pw, x + 0.12, y, z); // the panel on the face that looks out over the women's court, 9 cm proud of its rails
      addBox(geos, 0.06, ph * 0.62, pw * 0.62, x + 0.2, y, z); // and a raised field on it, so a leaf is not one flat sheet from the court
      for (const [dy, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) studs.push([x + 0.19, y + dy * ph * 0.42, z + dz * pw * 0.42]);
    }
  }
  const mesh = new THREE.Mesh(fold(geos), bronze);
  mesh.name = "nicanor-doors";
  const stud = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), bronze, studs.length);
  const m = new THREE.Matrix4();
  studs.forEach((p, i) => stud.setMatrixAt(i, m.makeTranslation(...p)));
  stud.name = "nicanor-studs";
  parent.add(mesh, stud);
  return [mesh, stud];
}

/** Tower, deep reveal, lintel, cornice, flanking chambers, and the two wickets as openings. */
export function buildNicanorHouse({ span, wall, door = wall, floor, top, base = floor }) {
  const meshes = [];
  const [oz0, oz1] = NICANOR_OPEN;
  const head = floor + cubits(20);
  const lintelTop = head + cubits(2.5);
  const chamberTop = metres(floor + cubits(30));
  const E = NICANOR_EAST, W = NICANOR_WEST, t = 0.55;
  const gaps = wicketGaps();
  NICANOR_PIERS.forEach(([z0, z1], i) => {
    const [g0, g1] = gaps[i];
    meshes.push(
      span(W, E, floor, top, z0, g0, wall),
      span(W, E, floor, top, g1, z1, wall),
      span(W, E, floor + WICKET.h, top, g0, g1, wall),
      span(W + RECESS, E, floor, floor + WICKET.h, g0, g1, wall), // the pier behind the wicket: it is not a way through
      span(W + RECESS - 0.08, W + RECESS, floor, floor + WICKET.h, g0, g1, door), // its shut leaf
    );
  });
  // The base: from the women's court floor up to the inner court's, under the whole house, so its east face is stone
  // down to the ground and not a gap under the piers.
  if (base < floor) meshes.push(span(W, E, base, floor - 0.05, NICANOR_CHAMBERS[0][0], NICANOR_CHAMBERS[1][1], wall)); // a little under the floors that lie on it
  meshes.push(
    span(W, E, lintelTop, top, oz0, oz1, wall), // the wall over the opening, from the lintel up (the lintel fills the rest)
    span(W - 0.45, E + 0.55, head, lintelTop, oz0 - 0.55, oz1 + 0.55, wall),
    span(W - 0.35, E + 0.7, top - cubits(1.4), top + 0.12, -69, -48, wall), // the cornice, a lip above the tower's top
  );
  for (const [z0, z1] of NICANOR_CHAMBERS) {
    const zc = (z0 + z1) / 2, dw = cubits(1.5), roofUnder = chamberTop - 0.45;
    meshes.push(
      // Four walls that meet at their ends and stop under the roof slab, so no two of them share a face.
      span(W, W + t, floor, roofUnder, z0, z1, wall),
      span(W + t, E - t, floor, roofUnder, z0, z0 + t, wall),
      span(W + t, E - t, floor, roofUnder, z1 - t, z1, wall),
      span(E - t, E, floor, roofUnder, z0, zc - dw, wall),
      span(E - t, E, floor, roofUnder, zc + dw, z1, wall),
      span(E - t, E, floor + cubits(6), roofUnder, zc - dw, zc + dw, wall),
      span(W, E, roofUnder, chamberTop, z0, z1, wall),
      span(W + t, E - t, floor, floor + 0.08, z0 + t, z1 - t, wall),
      span(W - 0.15, E + 0.35, chamberTop, chamberTop + cubits(1), z0 - 0.15, z1 + 0.15, wall),
    );
  }
  return meshes;
}

/**
 * The gate's front toward the women's court. All of it is imagined, after the pinned look; the sources give the opening,
 * the bronze, the wickets and the two chambers, and Josephus that this gate excelled the plated ones. Two pilasters each
 * side of the leaves, from the women's court floor up to an entablature; an arch of voussoirs over the lintel with a
 * bronze fan in it; a row of small windows above. The trim is the smooth white stone, the capitals, the frieze's band
 * and the fan are bronze: this gate has no gold (Middot 2:3). Every member stands out from the east face by its own
 * amount, so no two faces share a plane.
 */
export function buildNicanorFront({ span, trim, dark, parent, floor, base = floor }) {
  const meshes = [];
  const bronze = corinthianBronze();
  const E = NICANOR_EAST;
  const [oz0, oz1] = NICANOR_OPEN, cz = (oz0 + oz1) / 2;
  const [t0, t1] = [NICANOR_PIERS[0][0], NICANOR_PIERS[1][1]];
  const lintelTop = floor + cubits(20) + cubits(2.5);
  const CAP = floor + 18, ENT = CAP + 2.2; // the capitals' top and the entablature's
  // Each pilaster stands on a pedestal that rises from the women's court floor to the gate's own floor, so the fifteen
  // steps die against a pier and the pilaster's foot is seen above them (the shafts ran down into the steps: blind review).
  for (const z of [t0 + 0.7, t0 + 2.6, t1 - 2.6, t1 - 0.7]) {
    meshes.push(
      // The pedestal and the foot are one plain pier, no prouder than 0.32 m and with no overhang: the visitor climbs the
      // steps beside it, and the walk is stopped 0.375 m from the wall (a prouder pier with a cap was walked into: walk check).
      span(E, E + 0.32, base, floor + 0.6, z - 0.58, z + 0.58, trim),
      span(E, E + 0.24, floor + 0.6, CAP - 1.3, z - 0.45, z + 0.45, trim), // the shaft
      span(E, E + 0.36, CAP - 1.3, CAP - 1.1, z - 0.5, z + 0.5, bronze), // a collar
      span(E, E + 0.42, CAP - 1.1, CAP - 0.3, z - 0.56, z + 0.56, bronze), // the bell
      span(E, E + 0.52, CAP - 0.3, CAP, z - 0.66, z + 0.66, bronze), // the abacus
    );
  }
  meshes.push(
    span(E, E + 0.4, CAP, CAP + 0.7, t0 + 0.05, t1 - 0.05, trim), // architrave
    span(E, E + 0.3, CAP + 0.7, CAP + 1.5, t0 + 0.05, t1 - 0.05, trim), // frieze
    span(E, E + 0.34, CAP + 0.95, CAP + 1.25, t0 + 0.4, t1 - 0.4, bronze), // a bronze band along it
    span(E, E + 0.75, CAP + 1.5, CAP + 2.0, t0 + 0.05, t1 - 0.05, trim), // cornice
    span(E, E + 0.95, CAP + 2.0, ENT, t0 + 0.05, t1 - 0.05, trim),
  );
  // The arch: eleven voussoirs on a half circle over the lintel, and a bronze fan inside it.
  const R0 = 3.0, R1 = 3.7, RC = (R0 + R1) / 2, N = 11;
  const own = (mesh) => { parent.add(mesh); meshes.push(mesh); return mesh; };
  for (let k = 0; k < N; k += 1) {
    const a = Math.PI * (k + 0.5) / N;
    const v = own(new THREE.Mesh(tileBox(0.35, R1 - R0, 1.0, trim.userData.tile ?? 4.8), trim));
    v.position.set(E + 0.175, lintelTop + RC * Math.sin(a), cz + RC * Math.cos(a));
    v.rotation.x = Math.PI / 2 - a;
    v.castShadow = true; v.receiveShadow = true;
  }
  const fan = own(new THREE.Mesh(new THREE.CircleGeometry(R0, 32, 0, Math.PI).rotateY(Math.PI / 2), bronze));
  fan.position.set(E + 0.04, lintelTop, cz);
  for (let k = 0; k < 7; k += 1) {
    const a = Math.PI * (k + 0.5) / 7;
    const bar = own(new THREE.Mesh(new THREE.BoxGeometry(0.1, R0 - 0.5, 0.12), bronze));
    bar.position.set(E + 0.1, lintelTop + (R0 / 2 + 0.2) * Math.sin(a), cz + (R0 / 2 + 0.2) * Math.cos(a));
    bar.rotation.x = Math.PI / 2 - a;
  }
  // Small windows above the entablature, with a sill and a head.
  for (const z of [t0 + 3.2, t0 + 7.2, t1 - 7.2, t1 - 3.2]) {
    const y = ENT + 1.6;
    meshes.push(
      span(E, E + 0.04, y, y + 1.3, z - 0.45, z + 0.45, dark),
      span(E, E + 0.3, y + 1.3, y + 1.6, z - 0.7, z + 0.7, trim),
      span(E, E + 0.3, y - 0.25, y, z - 0.65, z + 0.65, trim),
    );
  }
  return meshes;
}
