

import { cubits } from "../world/units.js";
import { ROOMS } from "../world/chamber-rooms.js";

export const HEIGHT = { womens: cubits(11), court: cubits(15) };

export function buildChamberBlocks(kit) {
  const { span, wall, front, dark, F, WOMEN } = kit;
  return ROOMS.map(({ chamber: c, walls, door, inner }) => {
    const [x0, x1, z0, z1] = c.rect;
    const womens = c.element === "womens-court-chambers";
    const y0 = womens ? WOMEN : F, y1 = y0 + (womens ? HEIGHT.womens : HEIGHT.court), doorH = cubits(c.door.heightCubits);
    const m = walls.map(([a, b, p, q]) => span(a, b, y0, y1, p, q, wall));
    m.push(span(door[0], door[1], y0 + doorH, y1, door[2], door[3], wall)); // over the doorway
    if (womens) {

      const T = inner[0] - x0;
      m.push(span(x0 - 0.12, x1 + 0.12, y1, y1 + 0.3, z0 - 0.12, z0 + T + 0.12, front), span(x0 - 0.12, x1 + 0.12, y1, y1 + 0.3, z1 - T - 0.12, z1 + 0.12, front), span(x0 - 0.12, x0 + T + 0.12, y1, y1 + 0.3, z0 + T + 0.12, z1 - T - 0.12, front), span(x1 - T - 0.12, x1 + 0.12, y1, y1 + 0.3, z0 + T + 0.12, z1 - T - 0.12, front));
    } else {
      const north = c.door.side === "south", faceZ = north ? z1 : z0, out1 = north ? 1 : -1, cx = (door[0] + door[1]) / 2, doorW = door[1] - door[0];
      m.push(span(x0, x1, y1, y1 + 0.35, z0 - 0.15, z1 + 0.15, front));
      m.push(span(x0, x1, y1 + 0.35, y1 + 0.9, faceZ - out1 * 0.4, faceZ, front));
      m.push(span(x0 - 0.05, x1 + 0.05, y0 + cubits(8), y0 + cubits(8) + 0.3, faceZ, faceZ + out1 * 0.12, front));
      m.push(span(cx - doorW / 2 - 0.3, cx + doorW / 2 + 0.3, y0 + doorH, y0 + doorH + 0.35, faceZ, faceZ + out1 * 0.18, front));
      m.push(span(cx - 0.5, cx + 0.5, y0 + cubits(10), y0 + cubits(12.5), faceZ, faceZ + out1 * 0.08, dark));
    }
    return { chamber: c, meshes: m };
  });
}
