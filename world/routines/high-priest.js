








import { PLACES } from "../places.js";



const atRight = (place, pace = 0.8) => {
  const { at, face } = PLACES[place], fx = face[0] - at[0], fz = face[1] - at[1], n = Math.hypot(fx, fz);
  return { place: [at[0] - (fz / n) * pace, at[1] + (fx / n) * pace], face: [face[0] - (fz / n) * pace, face[1] + (fx / n) * pace] };
};

export const HIGH_PRIEST = {
  id: "high-priest",
  view: { eye: [-13.75, -24], look: [-13.75, -30] }, // south of the foot of the ramp, looking up it
  anchor: { at: "sunrise", min: 32 },
  days: (cal) => cal.weekday === 6 || cal.pilgrimage,
  note: "imagined-day",
  steps: [
    { who: "hp", at: 0, dur: 6, place: "priestsCourt", pose: "stand", enter: "nicanor", sourced: "yoma-7-5-high-priest-eight" },
    { who: "sg", at: 0, dur: 6, ...atRight("priestsCourt"), pose: "stand", enter: "nicanor", sourced: "imagined" },
    { who: "hp", at: 7, dur: 6, place: "rampFoot", pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },
    { who: "sg", at: 7, dur: 6, ...atRight("rampFoot"), pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },
    { who: "hp", at: 14, dur: 10, place: "altarTop", pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },
    { who: "sg", at: 14, dur: 10, ...atRight("altarTop"), pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },
    { who: "hp", at: 25, dur: 10, place: "rampFoot", pose: "stand", sourced: "imagined" },
    { who: "sg", at: 25, dur: 10, ...atRight("rampFoot"), pose: "stand", sourced: "imagined" },
    { who: "hp", at: 36, dur: 40, place: "priestsCourt", pose: "stand", wander: 1.2, idle: true, sourced: "imagined" },
    { who: "sg", at: 36, dur: 40, place: "priestsCourt", pose: "stand", wander: 1.2, idle: true, sourced: "imagined" },
  ],
};
