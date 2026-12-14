








export const COURTYARD_DAWN = {
  id: "courtyard-dawn",
  view: { eye: [-6, -24], look: [-13.75, -50] }, // on the south walk, short of the ramp, looking at the work about it
  anchor: { at: "dawn", min: 12 },
  until: { at: "sunrise", min: 4 },
  note: "imagined-day",
  steps: [

    { who: ["q0", "q1", "q2"], at: 0, dur: 6, place: [-6, -35.5], pose: "carry", enter: "eastGate" },
    { who: ["q0", "q1", "q2"], at: 7, dur: 9, place: "altarTop", pose: "carry" },
    { who: ["q0", "q1", "q2"], at: 17, dur: 12, place: [-6, -35.5], pose: "stand" },
    { who: ["q3", "q4", "q5"], at: 0, dur: 14, place: [-22, -35.25], pose: "rake", enter: "eastGate" },
    { who: ["q3", "q4", "q5"], at: 15, dur: 5, place: [-7, -38.25], pose: "carry" },
    { who: ["q3", "q4", "q5"], at: 21, dur: 12, place: "altarTop", pose: "carry" },

    { who: "s0", at: 1, dur: 16, place: [3, -67.5], pose: "trim", face: [4.5, -67.5] },
    { who: "s1", at: 1, dur: 16, place: [3, -49.5], pose: "trim", face: [4.5, -49.5] },
    { who: "s2", at: 1, dur: 16, place: [-32.75, -75], pose: "trim", face: [-34.25, -75] },
    { who: "s3", at: 1, dur: 16, place: [-32.75, -42], pose: "trim", face: [-34.25, -42] },
    { who: ["s0", "s1", "s2", "s3"], at: 18, dur: 30, place: "levitesPlatform", pose: "stand", wander: 1.5 },

    { who: ["s4", "s5"], at: 0, dur: 14, place: [-9.25, -24.75], pose: "rake", enter: "eastGate" },
    { who: ["s6", "s7"], at: 0, dur: 14, place: [-18.5, -24.25], pose: "rake", enter: "eastGate" },
    { who: ["s4", "s5", "s6", "s7"], at: 15, dur: 30, place: "levitesPlatform", pose: "stand", wander: 1.5 },
  ],
};
