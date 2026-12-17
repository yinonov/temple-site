


import layout from "../content/layout.json" with { type: "json" };
import { cubits } from "./units.js";


export function rectOf(c) {
  const [x, z] = c.from, [w, d] = c.sizeCubits.map((n) => cubits(n));
  const dz = c.inward[1] * d;
  return [x, x + w, Math.min(z, z + dz), Math.max(z, z + dz)];
}


export const CHAMBERS = (layout.chambers ?? []).map((c) => ({ ...c, built: c.built !== false, rect: rectOf(c) }));

export const BUILT_CHAMBERS = CHAMBERS.filter((c) => c.built);
export const CHAMBER_BY_ID = new Map(CHAMBERS.map((c) => [c.id, c]));

export const HALLS = CHAMBERS.filter((c) => c.hall);

export const chamberOverX = (x, row) => [...BUILT_CHAMBERS.filter((c) => c.element === row), ...(row === "court-chambers-north" ? HALLS : [])].some((c) => x > c.rect[0] - 0.3 && x < c.rect[1] + 0.3);
