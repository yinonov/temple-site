








import { hash } from "../figure-seed.js";

export const FESTIVAL_CROWD = 96;
const FACE = [-13.75, -55];

const BLOCKS = [
  [-34, -21.875, -41.25, -23.75, 40],
  [-5.75, 6.5, -37.5, -23.75, 28],
  [-4.5, 3.4, -70, -46.25, 28],
];

/** Where person `i` stands: a jittered grid in its block, the same for everyone every day (a hash of the index, no chance). */
function stand(i) {
  let k = i;
  for (const [x0, x1, z0, z1, n] of BLOCKS) {
    if (k < n) {
      const cols = Math.ceil(Math.sqrt((n * (x1 - x0)) / (z1 - z0))), rows = Math.ceil(n / cols);
      const c = k % cols, r = Math.floor(k / cols);
      const jx = (hash(7, `fx${i}`) / 4294967296 - 0.5) * 0.6, jz = (hash(7, `fz${i}`) / 4294967296 - 0.5) * 0.6;
      return [x0 + ((c + 0.5) / cols) * (x1 - x0) + jx, z0 + ((r + 0.5) / rows) * (z1 - z0) + jz];
    }
    k -= n;
  }
  throw new Error("more people than places");
}

const steps = [];
for (let i = 0; i < FESTIVAL_CROWD; i += 1) {
  const u = hash(11, `pose${i}`) / 4294967296;
  steps.push({
    who: `f${i}`, at: 0.25 * i, dur: 480, place: stand(i), enter: "eastGate", face: FACE, wander: 0.4,
    pose: u < 0.14 ? "raise" : u < 0.2 ? "bow" : "stand",
  });
}

export const COURTYARD_FESTIVAL = {
  id: "courtyard-festival",
  view: { eye: [2.5, -26], look: [-17.5, -37.5] }, // on the south walk, already at the priests' pavement, looking across the crowd
  anchor: { at: "sunrise", min: 45 },
  until: { at: "sunrise", min: 540 }, // through the day, until the afternoon service is near
  days: (cal) => cal.pilgrimage,
  note: "imagined-day",
  steps,
};
