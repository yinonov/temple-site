





import { DOWN, GIVEN, TRUMPETS, POUR, SONG } from "./routines/tamid.js";

export const STOPS = {
  "before-dawn": { min: 6.92, eye: [-84.2, -91], look: [-79.2, -92.7], pitch: -0.12, note: "lottery" },
  barkai: { min: 3.92, eye: [9.5, -56.2], look: [16.5, -58.7] },
  "great-gate": { min: 8.72, eye: [-40, -58.5], look: [-48, -58.5], pitch: 0.12 },
  "afternoon-service": { min: 9.88, eye: [-3.4, -53.2], look: [2.6, -57.9], pitch: -0.1 },
  evening: { min: 5.6, eye: [-40, -58.5], look: [-48, -58.5], pitch: 0.12, note: "great-gate" },
  "shabbat-bread": { min: 4.86, eye: [-59.8, -58.9], look: [-65.2, -62], pitch: -0.12 },
  "rosh-hashanah-shofar": { min: 0.92, eye: [-3.4, -61.6], look: [0, -59.4], pitch: -0.12 },
  "water-libation": { min: 6.42, eye: [-15.8, -50.8], look: [-13.6, -56.2], note: "water-libation" },
  "water-drawing": { min: 4.05, eye: [37.5, -72.5], look: [50, -58.5] },
  "sukkot-circuit": { min: 0.68, eye: [-24.3, -57], look: [-25.5, -68], note: "sukkot-circuit" },
  "first-fruits": { min: 0.7, eye: [-12, 73.5], look: [0, 88], note: "first-fruits" },
};
for (const [id, base] of [["before-dawn-festival", "before-dawn"], ["afternoon-pesach-eve", "afternoon-service"], ["afternoon-pesach-eve-friday", "afternoon-service"], ["sukkot-seven-circuits", "sukkot-circuit"]]) STOPS[id] = STOPS[base];







export const ACTS = [
  { id: "lamb", moment: "tamid-lamb", of: "tamid-lamb", min: 1.88, eye: [-30.9, -87.4], look: [-33.2, -90.1], pitch: -0.24, offer: 40 },
  { id: "row", moment: "morning-service", of: "tamid-ramp", min: 1.4, eye: [-27.2, -85.7], look: [-30.6, -88.3], pitch: -0.28, offer: 15 },
  { id: "ramp", of: "tamid-ramp", min: Math.min(...DOWN) - 0.12, eye: [-12.4, -33.2], look: [-16.6, -37.6], pitch: -0.12, offer: 25 },
  { id: "fire", moment: "tamid-altar", of: "tamid-altar", min: GIVEN[0] - 0.03, eye: [-7.4, -53.4], look: [-11, -57.2], pitch: -0.08, note: "tamid-altar", offer: 30 },
  { id: "trumpets", of: "tamid-altar", min: TRUMPETS - 0.12, eye: [-21.2, -35.8], look: [-20.4, -40.1], pitch: -0.08, note: "tamid-altar", offer: 12 },
  { id: "wine", of: "tamid-altar", min: POUR - 0.07, eye: [-20.3, -55.4], look: [-20.5, -51.2], pitch: -0.2, note: "tamid-altar", offer: 25 },
  { id: "song", of: "tamid-altar", min: SONG - 0.08, eye: [-3.4, -53.2], look: [2.6, -57.9], pitch: -0.1, note: "tamid-altar" },
];
for (const a of ACTS) if (a.moment) STOPS[a.moment] = a;
