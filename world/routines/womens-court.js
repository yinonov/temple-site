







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
const place = (who, k, i, wander, poses, talk) => {
  const [cx, cz] = familyCentre(k), a = u(`${who}a`) * Math.PI * 2, rad = 0.6 + u(`${who}r`) * 1.4, p = u(`${who}p`);
  const pose = p < poses[0] ? "raise" : p < poses[1] ? "bow" : "stand";

  const chat = talk && pose === "stand";
  steps.push({
    who, at: u(`${who}t`) * 40, dur: "until", enter: "womensGate", place: chat ? [cx + Math.cos(a) * 1.1, cz + Math.sin(a) * 1.1] : [cx + Math.cos(a) * rad, cz + Math.sin(a) * rad],
    face: chat ? [cx, cz] : FACE_FRONT, pose: chat ? "chat" : pose, wander: chat ? 0 : wander + u(`${who}w`) * 0.8, sourced: "imagined", ...(chat ? { chat: { g: `family:${k}`, c: [cx, cz] } } : {}),
  });
};
for (let i = 0; i < WOMEN; i += 1) place(`wm${i}`, i % FAMILIES, i, 0.5, [0.12, 0.2], true);
for (let i = 0; i < CHILDREN; i += 1) place(`ch${i}`, i % FAMILIES, i, 1.4, [0, 0.04]);

export const WOMENS_COURT_ROUTINE = {
  id: "womens-court",
  anchor: { at: "sunrise", min: 25 },
  until: { at: "sunset", min: 20 },
  note: "imagined-day",
  steps,
};
