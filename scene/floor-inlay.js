// Off by default since 2026-12-10 (`?inlay=1` draws it): the pinned Holyland photographs show the courts in plain paving, and
// this inlay is imagined (board review of 2026-12-10, row 14). Kept for comparison.
// Inlaid paving for the two courts (owner, 2026-10-30: the look first). The text says nothing of how the courts were laid out; Herodian floors
// elsewhere are patterned in coloured stone (opus sectile), so this is imagined staging: a band of darker stone round each court a few metres
// inside its walls, and in the women's court a framed carpet with a rosette. Flat meshes a hair above the floor; nothing near the altar,
// its ramp or the slaughter zone (the inner court gets its border along the walls only). Deterministic, no draws.
import * as THREE from "three";

const F = 11.7, W = 7.2; // the inner court's and the women's court's floor heights (layout.json)
const CREAM = "#f6ebcf", ROSE = "#94604c", SLATE = "#6a6c74", SAND = "#dcc48e", GOLD = "#c9a24a";

export function buildFloorInlay({ detail = 1 } = {}) {
  const g = new THREE.Group();
  const mats = new Map();
  const mat = (color) => mats.get(color) ?? (mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), mats.get(color));
  const rect = (x0, x1, z0, z1, y, color) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), 0.03, Math.abs(z1 - z0)), mat(color));
    m.position.set((x0 + x1) / 2, y + 0.015, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); return m;
  };
  const ring = (x, z, y, r0, r1, color, seg = 48) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, seg), mat(color));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.03, z); m.receiveShadow = true; g.add(m); return m;
  };
  // A frame of bands round a rectangle: a wide band in `a`, with a narrow line of `b` just inside it.
  const frame = (x0, x1, z0, z1, y, wide, a, b) => {
    rect(x0, x1, z0, z0 + wide, y, a); rect(x0, x1, z1 - wide, z1, y, a); rect(x0, x0 + wide, z0 + wide, z1 - wide, y, a); rect(x1 - wide, x1, z0 + wide, z1 - wide, y, a);
    const i = wide + 0.25, l = 0.18;
    rect(x0 + i, x1 - i, z0 + i, z0 + i + l, y, b); rect(x0 + i, x1 - i, z1 - i - l, z1 - i, y, b); rect(x0 + i, x0 + i + l, z0 + i + l, z1 - i - l, y, b); rect(x1 - i - l, x1 - i, z0 + i + l, z1 - i - l, y, b);
  };

  // The women's court, x 9 to 90, z -99 to -18: a border band under its walls and, in the middle, a carpet with a rosette.
  frame(12.5, 86.5, -95.5, -21.5, W, 2.0, ROSE, CREAM);
  frame(29.5, 69.5, -78.5, -38.5, W, 1.5, SLATE, GOLD);
  const cx = 49.5, cz = -58.5;
  ring(cx, cz, W, 8.5, 10.0, ROSE); ring(cx, cz, W, 6.6, 7.2, CREAM); ring(cx, cz, W, 4.0, 6.0, SAND); ring(cx, cz, W, 0.0, 3.4, SLATE); ring(cx, cz, W, 0.0, 2.4, GOLD); ring(cx, cz, W, 0.0, 1.2, CREAM);
  if (detail > 0.5) { // eight small discs round the rosette
    for (let k = 0; k < 8; k += 1) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; ring(cx + Math.cos(a) * 12.4, cz + Math.sin(a) * 12.4, W, 0, 1.0, k % 2 ? ROSE : SLATE, 20); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) ring(cx + s * 24, cz + t * 24, W, 0, 2.6, SAND, 24); // and four at the carpet's corners
  }

  // The inner court: a band along its east, north and south walls (nothing on the Sanctuary side and nothing near the altar).
  rect(-30, 6, -97.0, -95.2, F, ROSE); rect(-30, 6, -21.8, -20.0, F, ROSE); // north and south, from the Sanctuary's front to the east
  rect(4.6, 6.4, -95.2, -21.8, F, ROSE); // east, under the gate wall
  rect(-30, 6, -94.6, -94.3, F, CREAM); rect(-30, 6, -22.9, -22.6, F, CREAM);
  g.name = "floor-inlay";
  return g;
}
