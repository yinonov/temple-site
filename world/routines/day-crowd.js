


import { hash } from "../figure-seed.js";

export const DAY_CROWD = 160;
const FACE_ALTAR = [-13.75, -58.5], FACE_FRONT = [-44, -58.5];

const AREAS = [




  ["court-north-east", 3, 6.4, -86.5, -81, 7, 2, FACE_ALTAR],
  ["court-south-east", 3, 6.4, -36, -30.5, 7, 2, FACE_ALTAR],





  ["court-south", -34, -22, -41, -24, 12, 4, FACE_ALTAR],
  ["colonnade-south", -33, 5, -29, -24, 4, 2, null],
  ["womens-court", 38, 62, -86, -31, 44, 11, FACE_FRONT],
  ["platform-north", -48, -8, -145, -114, 43, 10, null],      // on the platform north and south of the hel: coming and going
  ["platform-south", -48, -8, -6, 40, 43, 10, null],
];

const u = (key) => hash(23, key) / 4294967296;

/** The centre of cluster `k` of an area: a jittered grid, the same every day. */
function cluster(a, k) {
  const [name, x0, x1, z0, z1, , n] = a;
  const cols = Math.ceil(Math.sqrt((n * (x1 - x0)) / (z1 - z0))), rows = Math.ceil(n / cols);
  const c = k % cols, r = Math.floor(k / cols);
  return [x0 + ((c + 0.5 + (u(`${name}cx${k}`) - 0.5) * 0.6) / cols) * (x1 - x0), z0 + ((r + 0.5 + (u(`${name}cz${k}`) - 0.5) * 0.6) / rows) * (z1 - z0)];
}



const TALK_AREAS = new Set(["platform-north", "platform-south"]);
const ring = (name, i, j, [cx, cz]) => { const a = u(`${name}g${i}:${j}`) * Math.PI * 2, r = 0.95 + u(`${name}gr${i}:${j}`) * 0.5; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; };
const steps = [];
let id = 0;
for (const a of AREAS) {
  const [name, , , , , people, clusters, face] = a;
  for (let i = 0; i < people; i += 1, id += 1) {
    const k = i % clusters, [cx, cz] = cluster(a, k), who = `v${id}`, at = u(`${name}t${i}`) * 40;
    if (TALK_AREAS.has(name)) {
      for (let j = 0, t = at, kk = k; t < 560; j += 1) {
        const dur = 20 + u(`${name}d${i}:${j}`) * 20, c = cluster(a, kk);
        steps.push({ who, at: t, dur: t + dur >= 560 ? "until" : dur, ...(j ? {} : { enter: "eastGate" }), place: ring(name, i, j, c), face: c, pose: "chat", chat: { g: `${name}:${kk}`, c }, straight: true });
        t += dur; kk = (kk + 1 + Math.floor(u(`${name}k${i}:${j}`) * 3)) % clusters; // on to a group near by in the grid's order
      }
      continue;
    }
    if (name === "womens-court" && k % 3 === 0) {
      steps.push({ who, at, dur: "until", enter: "eastGate", place: ring(name, i, 0, [cx, cz]), face: [cx, cz], pose: "chat", chat: { g: `${name}:${k}`, c: [cx, cz] } });
      continue;
    }
    const ang = u(`${name}a${i}`) * Math.PI * 2, rad = 0.7 + u(`${name}r${i}`) * 1.6;
    const p = u(`${name}p${i}`);
    steps.push({
      who, at, dur: "until", enter: "eastGate",
      place: [cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad], ...(face ? { face } : {}),
      pose: p < 0.1 ? "raise" : p < 0.16 ? "bow" : "stand", wander: 0.6 + u(`${name}w${i}`) * 1.2,
    });
  }
}


export const DAY_PRIESTS = 20;
for (let i = 0; i < DAY_PRIESTS; i += 1) {
  const k = i % 5, cx = -9 + (k % 3) * 2.4 + (u(`pk${k}`) - 0.5) * 1.2, cz = -64 + Math.floor(k / 3) * 7 + (u(`pz${k}`) - 0.5) * 3;
  const ang = u(`pa${i}`) * Math.PI * 2, rad = 0.6 + u(`pr${i}`) * 1.2, p = u(`pp${i}`);
  steps.push({ who: `y${i}`, at: u(`pt${i}`) * 20, dur: "until", enter: "eastGate", place: [cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad], face: FACE_ALTAR, pose: p < 0.3 ? "raise" : p < 0.45 ? "bow" : "stand", wander: 0.4 });
}
if (id !== DAY_CROWD) throw new Error(`day-crowd: ${id} people, ${DAY_CROWD} expected`);

export const DAY_CROWD_ROUTINE = {
  id: "day-crowd",
  view: { eye: [30, -58.5], look: [-13.75, -58.5] }, // where a visitor arriving now is set down: the women's court, looking toward the altar
  anchor: { at: "sunrise", min: 20 },
  until: { at: "sunset", min: 30 }, // they leave as the light goes
  note: "imagined-day",
  steps,
};
