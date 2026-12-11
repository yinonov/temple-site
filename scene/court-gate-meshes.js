// A gatehouse for each of the seven openings: jambs, a lintel, two shut leaves, and over them a tower forty cubits above
// the court's floor (Josephus, War 5.201, paraphrased; world/court-gates.js GATE_TOWER). Nicanor's fifty cubits stay its own.
// The windows are ours: Josephus gives the towers rooms, and a room has light.
import { cubits } from "../world/units.js";
import { COURT_GATES, gateSpan, GATE_HEIGHT, GATE_TOWER, towerPlan } from "../world/court-gates.js";

const NORTH_Z = -99;
const SOUTH_Z = -18;

export function buildCourtGates({ span, wall, leaf = wall, dark = wall, floor, base = floor, towers = true }) {
  const meshes = [];
  const head = floor + GATE_HEIGHT;
  const lintel = head + cubits(1.5);
  for (const gate of COURT_GATES) {
    const { x0, x1 } = gateSpan(gate);
    const north = gate.side === "north";
    const zc = north ? NORTH_Z : SOUTH_Z;
    const zIn = north ? zc + 1.6 : zc - 1.6;
    const z0 = Math.min(zc - 1.1, zIn), z1 = Math.max(zc + 1.1, zIn);
    const jamb = 0.7;
    meshes.push(
      // A centimetre into the opening, so a jamb's face does not lie in the plane of the wall's cut end.
      span(x0 - jamb, x0 + 0.01, floor, head, z0, z1, wall), // up to the head piece, which runs over both
      span(x1 - 0.01, x1 + jamb, floor, head, z0, z1, wall),
      span(x0 - jamb, x1 + jamb, head, lintel, z0, z1, wall),
      span(x0 - jamb - 0.15, x1 + jamb + 0.15, lintel, lintel + 0.45, z0 - 0.12, z1 + 0.12, wall),
    );
    // Its two leaves, shut (Middot 2:3: every opening in the court had doors, and they were changed to gold). They are
    // shut to the visitor because the gate opens 8 to 10 m above the hel and no stair is built there yet.
    const mid = (x0 + x1) / 2;
    meshes.push(span(x0, mid, floor, head, zc - 0.12, zc + 0.12, leaf), span(mid, x1, floor, head, zc - 0.12, zc + 0.12, leaf)); // they meet in the middle
    if (towers) meshes.push(...tower(gate, { span, wall, dark, floor, base }));
  }
  return meshes;
}

/** The tower: two piers from the hel to the top, the wall over the opening, a cornice and a parapet, and slit windows. */
function tower(gate, { span, wall, dark, floor, base }) {
  const { x0, x1 } = gateSpan(gate);
  const t = towerPlan(gate);
  const top = floor + GATE_TOWER.rise;
  const out = Math.sign(t.outer - t.zc); // −1 on the north, where the outside is to the north
  const m = [
    // Above the head piece the tower is one block, stopping inside the cornice so no top face shares its plane. The two
    // piers below it reach a decimetre up into it and stand a centimetre inside its faces, so none of their faces lies in
    // one of its; they reach two centimetres into the opening, past the jambs' one, so neither the wall's cut end nor a
    // leaf's edge lies in theirs.
    span(t.x0, t.x1, floor + GATE_HEIGHT + 0.05, top - 0.2, t.z0, t.z1, wall),
    span(t.x0 + 0.01, x0 + 0.02, base, floor + GATE_HEIGHT + 0.15, t.z0 + 0.01, t.z1 - 0.01, wall),
    span(x1 - 0.02, t.x1 - 0.01, base, floor + GATE_HEIGHT + 0.15, t.z0 + 0.01, t.z1 - 0.01, wall),
    // A cornice a little proud on all four faces, then a parapet on its edge, as the court's walls end.
    span(t.x0 - 0.3, t.x1 + 0.3, top - 0.55, top, t.z0 - 0.3, t.z1 + 0.3, wall),
    span(t.x0 - 0.3, t.x1 + 0.3, top, top + 0.9, t.z0 - 0.3, t.z0 + 0.25, wall),
    span(t.x0 - 0.3, t.x1 + 0.3, top, top + 0.9, t.z1 - 0.25, t.z1 + 0.3, wall),
    span(t.x0 - 0.3, t.x0 + 0.25, top, top + 0.9, t.z0 + 0.25, t.z1 - 0.25, wall),
    span(t.x1 - 0.25, t.x1 + 0.3, top, top + 0.9, t.z0 + 0.25, t.z1 - 0.25, wall),
  ];
  // Two tall slits on each pier, outer and inner face, in the storey above the court's wall; three over the opening.
  const sill = floor + cubits(26), lid = floor + cubits(33);
  const slits = [(t.x0 + x0) / 2, (x1 + t.x1) / 2, x0 + (x1 - x0) * 0.25, (x0 + x1) / 2, x0 + (x1 - x0) * 0.75];
  for (const [face, dir] of [[t.outer, out], [t.inner, -out]]) {
    for (const sx of slits) m.push(span(sx - 0.3, sx + 0.3, sill, lid, Math.min(face, face + dir * 0.03), Math.max(face, face + dir * 0.03), dark));
  }
  return m;
}
