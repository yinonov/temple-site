












export const COURTS_MORNING = {
  id: "courts-morning",
  view: { eye: [-19.5, -42], look: [-24, -33.5] }, // the ramp foot, the laver and the lamp stand are all within fifteen metres
  anchor: { at: "sunrise", min: 8 },
  until: { at: "sunrise", min: 78 },
  note: "imagined-day",
  steps: [


    { who: ["p4", "p5"], at: 0, dur: 16, place: "rampFoot", pose: "carry", sourced: "imagined" },
    { who: ["p4", "p5"], at: 17, dur: 10, place: "altarTop", pose: "carry", sourced: "imagined" },
    { who: ["p4", "p5"], at: 28, dur: 18, place: "rampFoot", pose: "carry", sourced: "imagined" },
    { who: ["p4", "p5"], at: 47, dur: 10, place: "altarTop", pose: "carry", sourced: "imagined" },
    { who: ["p4", "p5"], at: 58, dur: 18, place: "rampFoot", pose: "carry", sourced: "imagined" },
    { who: ["q6", "q7"], at: 0, dur: 10, place: "altarTop", pose: "carry", enter: "eastGate", sourced: "imagined" },
    { who: ["q6", "q7"], at: 11, dur: 18, place: "rampFoot", pose: "carry", sourced: "imagined" },
    { who: ["q6", "q7"], at: 30, dur: 10, place: "altarTop", pose: "carry", sourced: "imagined" },
    { who: ["q6", "q7"], at: 41, dur: 18, place: "rampFoot", pose: "carry", sourced: "imagined" },
    { who: ["q6", "q7"], at: 60, dur: 10, place: "altarTop", pose: "carry", sourced: "imagined" },

    { who: ["p6", "p7"], at: 0, dur: 64, place: [-23, -35], pose: "rake", wander: 1.5, sourced: "imagined" },

    { who: "p8", at: 0, dur: 24, place: "laver", pose: "crank", sourced: "tamid-1-4-wheel" },
    { who: "p8", at: 25, dur: 36, place: "laver", pose: "wash", sourced: "middot-3-6-laver" },
    { who: "p9", at: 6, dur: 54, place: "laver", pose: "wash", wander: 0.6, sourced: "middot-3-6-laver" },

    { who: ["w10", "w11"], at: 0, dur: 70, place: [-32.75, -42], pose: "trim", face: [-34.25, -42], sourced: "imagined" },
    { who: "w12", at: 0, dur: 66, place: [-24, -33], pose: "hold", face: [-13.75, -45], sourced: "middot-1-1-watch" },

    { who: "memuneh", at: 2, dur: 19, place: [-20.6, -36.5], pose: "point", face: [-13.75, -50], sourced: "middot-1-2-rounds" },
    { who: "memuneh", at: 22, dur: 54, place: [-24.5, -44], pose: "ask", face: [-28, -48.5], sourced: "middot-1-2-rounds" },
  ],
};
