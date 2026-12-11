// The visitors of an ordinary day, as data (spec 006, the richness pass). The Mount was a place people came to, and from above the
// court and the platforms read as empty without them. The sources give no census of an ordinary day, so every number, rect and hour
// here is imagination (the title screen says so once); this routine carries no quoted speech and no fact claims. People stand in
// small groups, face the altar or the Sanctuary where there is one, and drift a little. It stops well short of the slaughter: no
// rect touches app/content/exclusions.json's zones, nobody is near the ramp or the Holy of Holies, and no pose is forbidden
// (day-crowd.test.js holds it to that).
//
// Everything that varies is a hash of the cluster or the person (never chance), so the crowd is the same for everyone at the same
// instant. Cast: 160 visitors (v0 to v159, look "villager", so garments and colours come from figure-seed.js), all away at night.
import { hash } from "../figure-seed.js";

export const DAY_CROWD = 160;
const FACE_ALTAR = [-13.75, -58.5], FACE_FRONT = [-44, -58.5];
// [name, x0, x1, z0, z1, people, clusters, facing] in metres in the layout frame.
const AREAS = [
  // Israel's court is the eleven cubits inside the Nicanor gate (Middot 2:6), x 1.4 to 8, and the gatehouse stands in
  // most of it: a lay visitor goes no further (Kelim 1:8-9). On 2026-11-27 the groups that stood north of the altar, in
  // the north colonnade and on the duchan were moved: two stand in the open ends of Israel's court, the rest joined
  // those coming and going on the platform.
  ["court-north-east", 3, 6.4, -86.5, -81, 7, 2, FACE_ALTAR],
  ["court-south-east", 3, 6.4, -36, -30.5, 7, 2, FACE_ALTAR],
  // STILL A DEPARTURE: these two groups stand south of the altar and under the south colonnade, in the priests' court.
  // Moving them fails courts-morning.test.js ("arrival favours the busy view", which must win over four fifths of the
  // morning): without their sixteen the women's court outweighs the morning's work from about fifty minutes after
  // sunrise, and the arrival sets the visitor down there. docs/run-log.md, 2026-11-27, has the numbers and the choice
  // that is the owner's to make.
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

const steps = [];
let id = 0;
for (const a of AREAS) {
  const [name, , , , , people, clusters, face] = a;
  for (let i = 0; i < people; i += 1, id += 1) {
    const k = i % clusters, [cx, cz] = cluster(a, k);
    const ang = u(`${name}a${i}`) * Math.PI * 2, rad = 0.7 + u(`${name}r${i}`) * 1.6;
    const p = u(`${name}p${i}`);
    steps.push({
      who: `v${id}`, at: u(`${name}t${i}`) * 40, dur: "until", enter: "eastGate",
      place: [cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad], ...(face ? { face } : {}),
      pose: p < 0.1 ? "raise" : p < 0.16 ? "bow" : "stand", wander: 0.6 + u(`${name}w${i}`) * 1.2,
    });
  }
}
// Priests in white about the altar's south-east, standing and a few at prayer: twenty of the festival watches' cast (f0 to f19), who are away on ordinary
// days otherwise. Imagined; they keep out of the ramp (x -19 to -8) and of the slaughter zone north of the altar.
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
