// The morning in the courts (spec 008, US3): while the morning service goes on, the south of the inner court is at work, so a
// visitor set down there sees many different tasks at once, not people standing about. Wood goes up the ramp (Mishnah Tamid
// 2:2 names the wood and the ramp), ash is raked (Tamid 1:4), the laver is washed at (Middot 3:6; Tamid 1:4 names its wheel),
// the lamp stands are trimmed, the superintendent directs (the memuneh of Middot 1:2), a Levite keeps his post (Middot 1:1).
// Which person does which task, and the sweepers' corner, are imagination (the title screen says so). Every step carries
// `sourced`: a fact id, or "imagined". `kind` is read off the pose (world/tasks.js) unless a step names it.
//
// It is staged on the work around the ramp and the laver and stops short of the slaughter: no step names a place or a pose
// in app/content/exclusions.json (courts-morning.test.js holds it to that). The visitor is set down at the south-west of the
// court, where five kinds of work are within fifteen metres.
//
// Cast: p4-p9 and q6-q7 (priests who stand about in the court at the morning service in routines.js) and w10-w12 (Levite watchmen),
// plus the memuneh. A later routine's claim cuts an earlier one short, so these people leave their standing for the work.
export const COURTS_MORNING = {
  id: "courts-morning",
  view: { eye: [-19.5, -42], look: [-24, -33.5] }, // the ramp foot, the laver and the lamp stand are all within fifteen metres
  anchor: { at: "sunrise", min: 8 },
  until: { at: "sunrise", min: 78 },
  note: "imagined-day",
  steps: [
    // Wood for the altar, up the ramp and back for more. Two pairs share the cycle, with a minute or two of overlap at the foot
    // of the ramp, so there is always wood at the foot of the ramp.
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
    // The ash of the court raked into a pile at the south-west corner of the court.
    { who: ["p6", "p7"], at: 0, dur: 64, place: [-23, -35], pose: "rake", wander: 1.5, sourced: "imagined" },
    // The laver: one priest turns the wheel, another washes.
    { who: "p8", at: 0, dur: 24, place: "laver", pose: "crank", sourced: "tamid-1-4-wheel" },
    { who: "p8", at: 25, dur: 36, place: "laver", pose: "wash", sourced: "middot-3-6-laver" },
    { who: "p9", at: 6, dur: 54, place: "laver", pose: "wash", wander: 0.6, sourced: "middot-3-6-laver" },
    // The lamp stands of the court, trimmed by Levites, and one Levite at his post by the ramp.
    { who: ["w10", "w11"], at: 0, dur: 70, place: [-32.75, -42], pose: "trim", face: [-34.25, -42], sourced: "imagined" },
    { who: "w12", at: 0, dur: 66, place: [-24, -33], pose: "hold", face: [-13.75, -45], sourced: "middot-1-1-watch" },
    // The superintendent goes about the work, and points.
    { who: "memuneh", at: 2, dur: 19, place: [-16.5, -38], pose: "point", face: [-13.75, -50], sourced: "middot-1-2-rounds" },
    { who: "memuneh", at: 22, dur: 54, place: [-24.5, -44], pose: "ask", face: [-28, -48.5], sourced: "middot-1-2-rounds" },
  ],
};
