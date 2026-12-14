


import { CAST } from "./cast.js";

const say = (he, gloss, facts) => ({ he, gloss, facts });
const PRIESTS = CAST.filter((c) => /^p\d+$/.test(c.id)).map((c) => c.id);
const P = (from, count) => PRIESTS.slice(from, from + count);
const has = (cal, id) => cal.festivals.find((f) => f.id === id);
const WALK = 1.15 * 60; // metres a minute

/** A festival's whole Hebrew day, from the sunset before to sunset: a marker its notes can hang on. */
const wholeDay = (id, festival) => ({ id, anchor: { at: "sunset", day: -1 }, until: { at: "sunset" }, days: (cal) => Boolean(has(cal, festival)), steps: [] });


const LOOP = [[-1.25, -71.25], [-25.375, -71.25], [-25.375, -25.625], [-1.25, -25.625]];
function circuits(laps) {
  const steps = [], walkers = P(0, 10);
  let t = 0;
  for (let lap = 0; lap < laps; lap += 1) for (let c = 0; c < LOOP.length; c += 1) {
    const [x, z] = LOOP[c], [px, pz] = LOOP[(c + LOOP.length - 1) % LOOP.length];
    t += lap === 0 && c === 0 ? 0 : Math.hypot(x - px, z - pz) / WALK;
    walkers.forEach((who, i) => steps.push({ who, at: t + i * 0.025, dur: 0.01, place: [x, z], pose: "hold" }));
  }
  return { steps, end: t + Math.hypot(LOOP[0][0] - LOOP[3][0], LOOP[0][1] - LOOP[3][1]) / WALK };
}
function sukkotCircuit(id, laps, days) {
  const { steps, end } = circuits(laps);
  return {
    id,
    view: { eye: [-4, -28], look: [-13.75, -50] }, // on the priests' pavement, east of the ramp, looking toward the altar
    anchor: { at: "sunrise", min: 135 },
    days,
    note: "sukkah-4-5-circuit",
    steps: [
      ...steps,
      ...(laps === 7 ? [{ who: "p0", at: end, dur: 0.15, say: say("יופי לך מזבח", { he: "יופי לך, מזבח!", en: "Beauty is yours, O altar!" }, ["sukkah-4-5-farewell"]) }] : []),
      { who: P(0, 10), at: end + 0.5, dur: 240, place: "priestsCourt", pose: "stand", wander: 5 }, // back to the day's work
    ],
  };
}
const sukkotDay = (cal) => has(cal, "sukkot") && cal.weekday !== 6;



const waterDrawingNight = (cal) => cal.month === 7 && cal.day >= 16 && cal.day <= 21 && cal.weekday !== 6;

export const FESTIVAL_ROUTINES = [


  sukkotCircuit("sukkot-circuit", 1, (cal) => sukkotDay(cal) && has(cal, "sukkot").day < 7),
  sukkotCircuit("sukkot-seven-circuits", 7, (cal) => sukkotDay(cal) && has(cal, "sukkot").day === 7),
  {
    id: "water-libation",
    view: { eye: [-32.5, -23.5], look: [-13.75, -37.5] }, // where a visitor arriving now is set down
    anchor: { at: "sunrise", min: 60 },
    days: (cal) => Boolean(has(cal, "sukkot")),
    note: "sukkah-4-9-libation",
    steps: [
      { who: "p6", at: 0, dur: 1.5, place: "waterGate", pose: "carry" },
      { who: ["p13", "p14"], at: 0, dur: 2, place: "waterGateTrumpets", pose: "raise" },
      { who: "p13", at: 0.6, dur: 0.3, sound: "trumpet" },
      { who: "p6", at: 3, dur: 2, place: "rampFoot", pose: "carry" },
      { who: "p6", at: 6, dur: 4, place: "altarTop", pose: "carry" },
      { who: "p7", at: 2, dur: 8, place: [-8.125, -30], pose: "point", face: [-13.75, -47.5] },
      { who: "p7", at: 6.5, dur: 1.5, say: say("הגבה ידך", { he: "הרם את ידך!", en: "Raise your hand!" }, ["sukkah-4-9-libation"]) },
      { who: ["p6", "p7", "p13", "p14"], at: 11, dur: 240, place: "priestsCourt", pose: "stand", wander: 4 }, // back to the court
    ],
  },
  {
    id: "water-drawing",
    view: { eye: [37.5, -72.5], look: [50, -58.5] }, // where a visitor arriving now is set down
    anchor: { at: "nightfall", min: 20 },
    until: { at: "dawn", day: 1, min: -30 },
    days: waterDrawingNight,
    note: "sukkah-5-2-lamps",
    steps: [

      ...["q0", "q1", "q2", "q3"].map((who, i) => ({ who, at: 0, dur: 9, place: `lampStand${i}`, pose: "reach" })),
      ...["q0", "q1", "q2", "q3"].map((who) => ({ who, at: 10, dur: "until", place: "womensCourt", pose: "stand", wander: 6 })),

      { who: { group: "s", count: 8 }, at: 2, dur: "until", place: "fifteenSteps", pose: "raise" },
      ...Array.from({ length: 30 }, (_, k) => ({ who: "s0", at: 6 + k * 14, dur: 0.3, sound: k % 3 === 1 ? "flute" : k % 3 === 2 ? "cymbal" : "song" })),
      { who: { group: "g", count: 24 }, at: 4, dur: "until", place: "womensCourt", pose: "raise", wander: 7 },
    ],
  },
  {

    id: "water-drawing-dawn",
    view: { eye: [72, -58.5], look: [86, -58.5] }, // on the women's court axis, the gallery leaving the way through open
    anchor: { at: "dawn", min: -32 },
    days: waterDrawingNight,
    note: "sukkah-5-4-faces",
    steps: [
      { who: ["q4", "q5"], at: 0, dur: 2, place: "upperGate", pose: "raise" },
      { who: "q4", at: 0.5, dur: 0.3, sound: "trumpet" },
      { who: ["q4", "q5"], at: 2.2, dur: 1, place: [11.75, -58.5], pose: "raise" },
      { who: "q4", at: 2.5, dur: 0.3, sound: "trumpet" },
      { who: ["q4", "q5"], at: 3.6, dur: 1, place: [16.25, -58.5], pose: "raise" },
      { who: "q4", at: 3.9, dur: 0.3, sound: "trumpet" },
      { who: ["q4", "q5"], at: 5, dur: 4, place: "womensGateInside", pose: "stand", face: [0, -58.5] },
      { who: "q5", at: 6, dur: 2, say: say("אבותינו שהיו במקום הזה אחוריהם אל היכל ופניהם קדמה", { he: "אבותינו שעמדו במקום הזה — גבם אל ההיכל ופניהם מזרחה", en: "Our fathers who stood in this place had their backs to the Sanctuary and their faces to the east" }, ["sukkah-5-4-faces"]) },
    ],
  },

  {
    id: "rosh-hashanah-shofar",
    view: { eye: [40, -58.5], look: [24, -58.5] }, // in the women's court, looking toward the inner court along the open way
    anchor: { at: "sunrise", min: 112 },
    days: (cal) => Boolean(has(cal, "rosh-hashanah")),
    note: "rosh-hashanah-3-3-shofar",
    steps: [
      { who: "p12", at: 0, dur: 9, place: [0, -59.375], pose: "raise", face: [-13.75, -58.5] },
      { who: "p13", at: 0, dur: 9, place: [0, -61.25], pose: "raise", face: [-13.75, -58.5] },
      { who: "p14", at: 0, dur: 9, place: [0, -57.5], pose: "raise", face: [-13.75, -58.5] },
      ...[1, 3.5, 6].flatMap((at) => [{ who: "p12", at, dur: 0.3, sound: "shofar" }, { who: "p13", at: at + 0.05, dur: 0.2, sound: "trumpet" }]),
      { who: ["p12", "p13", "p14"], at: 10, dur: 240, place: "priestsCourt", pose: "stand", wander: 4 }, // back to the court
    ],
  },

  {
    id: "first-fruits",
    view: { eye: [-15, 75], look: [-38.25, 125] }, // where a visitor arriving now is set down
    anchor: { at: "sunrise", min: 150 },
    days: (cal) => Boolean(has(cal, "shavuot")),
    note: "bikkurim-3-3-ox",
    steps: [
      { who: "ox", at: 0, dur: 30, place: [-30, 82.5], pose: "stand", enter: "huldahWest" },
      { who: { group: "b", count: 16 }, at: 0.6, dur: 6, place: "outerSouth", pose: "carry", enter: "huldahWest" },
      ...[1, 3, 5].map((at) => ({ who: "b0", at, dur: 0.3, sound: "flute" })),
      { who: { group: "b", count: 16 }, at: 12, dur: 6, place: "womensCourt", pose: "carry" },
      { who: { group: "b", count: 16 }, at: 22, dur: 8, place: "firstFruits", pose: "carry" },
      { who: { group: "s", count: 8 }, at: 20, dur: 14, place: "levitesPlatform", pose: "play" },
      { who: { group: "s", count: 8 }, at: 24, dur: 8, pose: "play", sound: "song" },
    ],
  },

  wholeDay("sukkot-day", "sukkot"),
  wholeDay("yom-kippur-day", "yom-kippur"),
  wholeDay("chanukah-day", "chanukah"),
  wholeDay("purim-day", "purim"),
  wholeDay("rosh-chodesh-day", "rosh-chodesh"),
];
