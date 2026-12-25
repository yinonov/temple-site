





import * as THREE from "three";
import { cubits, metres } from "../world/units.js";
import { NICANOR_EAST, NICANOR_WEST, NICANOR_OPEN, NICANOR_PIERS, NICANOR_CHAMBERS, WICKET, wicketGaps } from "../world/court-gates.js";
import { tileBox } from "./kit.js";
import { doorLeaf, gateFrame, scallop, pilasterCapital, friezeScroll } from "./ornament.js";

export function corinthianBronze() {
  const m = new THREE.MeshStandardMaterial({
    color: "#cf9a4a", metalness: 1, roughness: 0.34, envMapIntensity: 1.6, vertexColors: true, side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float fres = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.7);
       outgoingLight += vec3(0.5, 0.31, 0.1) * fres;
       #include <opaque_fragment>`,
    );
  };
  return m;
}

const RECESS = 0.5; // how deep a wicket's door is let into its pier





export function buildNicanorDoors({ parent, floor, axis, lod = "high" }) {
  const bronze = corinthianBronze();
  const w = cubits(5), t = 0.18, half = (NICANOR_OPEN[1] - NICANOR_OPEN[0]) / 2;
  return [-1, 1].map((side) => {
    const mesh = new THREE.Mesh(doorLeaf({ w, h: cubits(20), t, rail: 0.24, ring: side, lod }), bronze);
    mesh.position.set(NICANOR_EAST + t / 2 + 0.02, floor, axis + side * (half + w / 2));
    mesh.name = "nicanor-doors";
    parent.add(mesh);
    return mesh;
  });
}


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


  if (base < floor) meshes.push(span(W, E, base, floor - 0.05, NICANOR_CHAMBERS[0][0], NICANOR_CHAMBERS[1][1], wall)); // a little under the floors that lie on it
  meshes.push(
    span(W, E, lintelTop, top, oz0, oz1, wall), // the wall over the opening, from the lintel up (the lintel fills the rest)
    span(W, E, head, lintelTop, oz0, oz1, wall), span(E, E + 0.55, head, lintelTop, oz0 - 0.55, oz1 + 0.55, wall), // the lintel stands out on the east; on the west the bronze moulding heads the opening
    span(W - 0.35, E + 0.7, top - cubits(1.4), top + 0.12, -69, -48, wall), // the cornice, a lip above the tower's top
  );
  for (const [z0, z1] of NICANOR_CHAMBERS) {
    const zc = (z0 + z1) / 2, dw = cubits(1.5), roofUnder = chamberTop - 0.45;
    meshes.push(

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









export function buildNicanorFront({ span, trim, dark, parent, floor, base = floor, lod = "high" }) {
  const meshes = [];
  const bronze = corinthianBronze();
  const E = NICANOR_EAST;
  const [oz0, oz1] = NICANOR_OPEN, cz = (oz0 + oz1) / 2;
  const [t0, t1] = [NICANOR_PIERS[0][0], NICANOR_PIERS[1][1]];
  const lintelTop = floor + cubits(20) + cubits(2.5);
  const CAP = floor + 18, ENT = CAP + 2.2; // the capitals' top and the entablature's


  for (const z of [t0 + 0.7, t0 + 2.6, t1 - 2.6, t1 - 0.7]) {
    meshes.push(


      span(E, E + 0.32, base, floor + 0.6, z - 0.58, z + 0.58, trim),
      span(E, E + 0.24, floor + 0.6, CAP - 1.3, z - 0.45, z + 0.45, trim), // the shaft
    );
  }
  meshes.push(
    span(E, E + 0.4, CAP, CAP + 0.7, t0 + 0.05, t1 - 0.05, trim), // architrave
    span(E, E + 0.3, CAP + 0.7, CAP + 1.5, t0 + 0.05, t1 - 0.05, trim), // frieze
    span(E, E + 0.75, CAP + 1.5, CAP + 2.0, t0 + 0.05, t1 - 0.05, trim), // cornice
    span(E, E + 0.95, CAP + 2.0, ENT, t0 + 0.05, t1 - 0.05, trim),
  );

  const R0 = 3.0, R1 = 3.7, RC = (R0 + R1) / 2, N = 11;
  const own = (mesh) => { parent.add(mesh); meshes.push(mesh); return mesh; };
  const cast = (geo, x, y, z) => { const mesh = own(new THREE.Mesh(geo, bronze)); mesh.position.set(x, y, z); };
  const capital = pilasterCapital({ w: 0.92, h: 1.4, out: 0.24, lod });
  for (const z of [t0 + 0.7, t0 + 2.6, t1 - 2.6, t1 - 0.7]) cast(capital, E, CAP - 1.4, z);
  for (let k = 0; k < N; k += 1) {
    const a = Math.PI * (k + 0.5) / N;
    const v = own(new THREE.Mesh(tileBox(0.35, R1 - R0, 1.0, trim.userData.tile ?? 4.8), trim));
    v.position.set(E + 0.175, lintelTop + RC * Math.sin(a), cz + RC * Math.cos(a));
    v.rotation.x = Math.PI / 2 - a;
    v.castShadow = true; v.receiveShadow = true;
  }

  const n = 12, p = (t1 - t0 - 0.6) / n, vine = friezeScroll({ p, h: 0.72, lod: "low" });
  for (let i = 0; i < n; i += 1) { const z = t0 + 0.3 + (i + 0.5) * p; cast(vine, E + 0.3, CAP + 1.1, z); cast((i ? vine.back : (vine.back = vine.clone().rotateY(Math.PI))), NICANOR_WEST - 0.3, CAP + 1.1, z); }
  cast(scallop({ r: R0, lod }), E + 0.02, lintelTop, cz);


  const Wf = NICANOR_WEST;
  cast(gateFrame({ half: cubits(5), y1: cubits(20), w: 1.1, proud: 0.75, studs: 1.5, lod }).rotateY(Math.PI), Wf, floor, cz);
  const back = capital.clone().rotateY(Math.PI);

  const shut = doorLeaf({ w: WICKET.w - 0.04, h: WICKET.h - 0.02, t: 0.06, rows: 3, cols: 1, rail: 0.18, ring: 1, lod }).rotateY(Math.PI);
  const rim = gateFrame({ half: WICKET.w / 2, y1: WICKET.h, w: 0.28, proud: 0.3, lod }).rotateY(Math.PI);
  for (const [a, b] of wicketGaps()) { cast(shut, Wf + RECESS - 0.12, floor, (a + b) / 2); cast(rim, Wf, floor, (a + b) / 2); }
  for (const z of [t0 + 0.7, t1 - 0.7]) {
    meshes.push(span(Wf - 0.32, Wf, floor, floor + 1.2, z - 0.58, z + 0.58, trim), span(Wf - 0.24, Wf, floor + 1.2, CAP - 1.3, z - 0.45, z + 0.45, trim));
    cast(back, Wf, CAP - 1.4, z);
  }
  meshes.push(
    span(Wf - 0.4, Wf, CAP, CAP + 0.7, t0 + 0.05, t1 - 0.05, trim),
    span(Wf - 0.3, Wf, CAP + 0.7, CAP + 1.5, t0 + 0.05, t1 - 0.05, trim),
    span(Wf - 0.75, Wf, CAP + 1.5, CAP + 2.0, t0 + 0.05, t1 - 0.05, trim),
    span(Wf - 0.95, Wf, CAP + 2.0, ENT, t0 + 0.05, t1 - 0.05, trim),
  );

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
