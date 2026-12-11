// Women and children in the Women's Court (spec 008, US5). The Mishnah names the women's court and the gallery it had (Middot 2:5)
// and lists women and children among those not obliged to appear at the pilgrim festivals (Chagigah 1:1), so they came by
// choice, in families. How many, where they stand and what they do is imagination (the title screen says so once); this routine
// carries no quoted speech. They keep to the women's court and never enter the court of Israel (the court's own zone is
// asserted in womens-court.test.js), and they stay out of every excluded zone.
//
// Cast: wm0-wm11 (women) and ch0-ch7 (children). Six families: two women and one or two children each, in a jittered grid
// over the court's open floor, children wandering more than their mothers. Everything varied is a hash, never chance.
import { hash } from "../figure-seed.js";

export const WOMEN = 12, CHILDREN = 8, FAMILIES = 6; // the cast has more (24, 16) for the festivals; a quiet weekday keeps the court's murmur down
const FACE_FRONT = [-44, -58.5]; // toward the court of Israel and the Sanctuary, over the wall
const RECT = [38, 62, -72, -45]; // x0, x1, z0, z1 of the open floor of the women's court, between the four corner chambers (Middot 2:5, spec 009) and clear of the steps
const u = (key) => hash(31, key) / 4294967296;

/** The centre of family `k`: a jittered grid, the same every day. */
export function familyCentre(k) {
  const [x0, x1, z0, z1] = RECT, cols = 4, rows = 2;
  const c = k % cols, r = Math.floor(k / cols);
  return [x0 + ((c + 0.5 + (u(`fx${k}`) - 0.5) * 0.5) / cols) * (x1 - x0), z0 + ((r + 0.5 + (u(`fz${k}`) - 0.5) * 0.5) / rows) * (z1 - z0)];
}

const steps = [];
const place = (who, k, i, wander, poses) => {
  const [cx, cz] = familyCentre(k), a = u(`${who}a`) * Math.PI * 2, rad = 0.6 + u(`${who}r`) * 1.4, p = u(`${who}p`);
  steps.push({
    who, at: u(`${who}t`) * 40, dur: "until", enter: "womensGate", place: [cx + Math.cos(a) * rad, cz + Math.sin(a) * rad], face: FACE_FRONT,
    pose: p < poses[0] ? "raise" : p < poses[1] ? "bow" : "stand", wander: wander + u(`${who}w`) * 0.8, sourced: "imagined",
  });
};
for (let i = 0; i < WOMEN; i += 1) place(`wm${i}`, i % FAMILIES, i, 0.5, [0.12, 0.2]);
for (let i = 0; i < CHILDREN; i += 1) place(`ch${i}`, i % FAMILIES, i, 1.4, [0, 0.04]);

export const WOMENS_COURT_ROUTINE = {
  id: "womens-court",
  anchor: { at: "sunrise", min: 25 },
  until: { at: "sunset", min: 20 },
  note: "imagined-day",
  steps,
};
