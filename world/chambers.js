// The chambers (לשכות): their footprints, derived from `content/layout.json` `chambers[]`. A footprint is a size in cubits
// (`world/units.js`) grown from a corner on a wall's inner face, so a sourced size is written as a cubit count and never as
// a metre literal. Collision (`places.js`) and the scene (`scene/chambers.js`) both read the rectangles from here.
import layout from "../content/layout.json" with { type: "json" };
import { cubits } from "./units.js";

/** The rectangle [x0, x1, z0, z1] (metres, layout frame) a chamber entry covers. */
export function rectOf(c) {
  const [x, z] = c.from, [w, d] = c.sizeCubits.map((n) => cubits(n));
  const dz = c.inward[1] * d;
  return [x, x + w, Math.min(z, z + dz), Math.max(z, z + dz)];
}

/** Every chamber with its rectangle. `built: false` reserves the ground (בית המוקד) and builds nothing. */
export const CHAMBERS = (layout.chambers ?? []).map((c) => ({ ...c, built: c.built !== false, rect: rectOf(c) }));
/** The ones the scene builds, and so the ones people walk around. */
export const BUILT_CHAMBERS = CHAMBERS.filter((c) => c.built);
export const CHAMBER_BY_ID = new Map(CHAMBERS.map((c) => [c.id, c]));
/** The walled halls (בית המוקד): not one of the solid blocks, so `built` stays false; `scene/beit-hamoked.js` builds them with an inside. */
export const HALLS = CHAMBERS.filter((c) => c.hall);
/** Whether the footprint of a chamber of this row, or of a hall on the north side, stands over column position x on the colonnade (so no column is drawn there). */
export const chamberOverX = (x, row) => [...BUILT_CHAMBERS.filter((c) => c.element === row), ...(row === "court-chambers-north" ? HALLS : [])].some((c) => x > c.rect[0] - 0.3 && x < c.rect[1] + 0.3);
