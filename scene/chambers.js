// The chambers' exteriors (spec 009 slice 1): massing and doorways only, no interiors, drawn in code like the court walls, the
// colonnades and the Nicanor chambers beside them (בית המוקד is not one of these blocks: it is a hall with an inside, drawn by scene/beit-hamoked.js).
//
// What the sources fix: the four chambers of the women's court are forty cubits square and had no roof (Middot 2:5); the six of
// the court stand on its north and south sides (Middot 5:3–4). What is ours: every height, the thickness of a wall, the coping,
// the doorway's form, the string course and the window.
// `kit` brings the scene's helpers and materials: span(x0, x1, y0, y1, z0, z1, material) builds one block.
import { cubits } from "../world/units.js";

/** Wall heights above the floor they stand on (inferred; no source gives one). */
export const HEIGHT = { womens: cubits(11), court: cubits(15) };

/**
 * Returns [{ chamber, meshes }] for every built chamber in `chambers` (world/chambers.js entries).
 * `kit`: { span, wall, front, dark, F, WOMEN }.
 */
export function buildChamberBlocks(chambers, kit) {
  const { span, wall, front, dark, F, WOMEN } = kit;
  const out = [];
  for (const c of chambers) {
    if (!c.built) continue;
    const [x0, x1, z0, z1] = c.rect;
    const womens = c.element === "womens-court-chambers";
    const y0 = womens ? WOMEN : F, h = womens ? HEIGHT.womens : HEIGHT.court, y1 = y0 + h;
    const doorW = cubits(c.door.widthCubits), doorH = cubits(c.door.heightCubits);
    const m = [];
    if (womens) {
      // An enclosure open to the sky ("ולא היו מקורות"): four walls, a coping, a doorway in the wall that faces the court, no roof.
      const T = 0.9, side = c.door.side; // the wall the door is in
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      // The north and south walls run the full width; the west and east walls stand between them, so no two share a face.
      const wallsBare = [
        ["north", x0, x1, z0, z0 + T], ["south", x0, x1, z1 - T, z1], ["west", x0, x0 + T, z0 + T, z1 - T], ["east", x1 - T, x1, z0 + T, z1 - T],
      ];
      for (const [name, ax0, ax1, az0, az1] of wallsBare) {
        if (name !== side) { m.push(span(ax0, ax1, y0, y1, az0, az1, wall)); continue; }
        // The wall with the door: two piers and a lintel over the gap.
        if (name === "east" || name === "west") {
          m.push(span(ax0, ax1, y0, y1, az0, cz - doorW / 2, wall), span(ax0, ax1, y0, y1, cz + doorW / 2, az1, wall), span(ax0, ax1, y0 + doorH, y1, cz - doorW / 2, cz + doorW / 2, wall));
          const face = name === "east" ? ax1 : ax0;
          m.push(span(face - 0.02, face + 0.02, y0, y0 + doorH, cz - doorW / 2 + 0.05, cz + doorW / 2 - 0.05, dark)); // the dark of the doorway
        } else {
          m.push(span(ax0, cx - doorW / 2, y0, y1, az0, az1, wall), span(cx + doorW / 2, ax1, y0, y1, az0, az1, wall), span(cx - doorW / 2, cx + doorW / 2, y0 + doorH, y1, az0, az1, wall));
        }
      }
      // Coping on the walls' tops, a little proud, so the open box reads as a built enclosure.
      m.push(span(x0 - 0.12, x1 + 0.12, y1, y1 + 0.3, z0 - 0.12, z0 + T + 0.12, front), span(x0 - 0.12, x1 + 0.12, y1, y1 + 0.3, z1 - T - 0.12, z1 + 0.12, front), span(x0 - 0.12, x0 + T + 0.12, y1, y1 + 0.3, z0 + T + 0.12, z1 - T - 0.12, front), span(x1 - T - 0.12, x1 + 0.12, y1, y1 + 0.3, z0 + T + 0.12, z1 - T - 0.12, front)); // the side copings between the end ones
    } else {
      // A block in the court's wall line, higher than the colonnade in front of it: flat roof, parapet, string course, a doorway and a window on the court face.
      const north = c.door.side === "south"; // the block is on the north wall; its face is its south side
      const faceZ = north ? z1 : z0, out1 = north ? 1 : -1;
      const cx = (x0 + x1) / 2;
      m.push(span(x0, x1, y0, y1, z0, z1, wall));
      m.push(span(x0, x1, y1, y1 + 0.35, z0 - 0.15, z1 + 0.15, front)); // cornice: proud of the two long faces, flush at the ends, where the next chamber's begins
      m.push(span(x0, x1, y1 + 0.35, y1 + 0.9, faceZ - out1 * 0.4, faceZ, front)); // parapet on the court face
      m.push(span(x0 - 0.05, x1 + 0.05, y0 + cubits(8), y0 + cubits(8) + 0.3, faceZ, faceZ + out1 * 0.12, front)); // string course
      m.push(span(cx - doorW / 2, cx + doorW / 2, y0, y0 + doorH, faceZ, faceZ + out1 * 0.1, dark)); // the doorway
      m.push(span(cx - doorW / 2 - 0.3, cx + doorW / 2 + 0.3, y0 + doorH, y0 + doorH + 0.35, faceZ, faceZ + out1 * 0.18, front)); // its lintel
      m.push(span(cx - 0.5, cx + 0.5, y0 + cubits(10), y0 + cubits(12.5), faceZ, faceZ + out1 * 0.08, dark)); // one window above
    }
    out.push({ chamber: c, meshes: m });
  }
  return out;
}
