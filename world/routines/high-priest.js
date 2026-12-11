// The High Priest goes up to the altar (spec 008, US4). Mishnah Tamid 7:3: when the High Priest wished to offer, he went up the
// ramp with the deputy (the segan) at his right hand, and at the middle of the ramp the deputy took his right hand and helped him
// up. Mishnah Yoma 7:5 gives him eight garments to the ordinary priest's four; the four more are drawn as a dress of their own
// over the tunic (build_high_priest.py; docs/assets/figure-high-priest.md says what is read from where and what is imagined).
//
// "When he wished" is the source's own wording, so on which days he comes is imagination: Shabbat and the pilgrim festivals, once,
// after the first wood has gone up. Nothing past the top of the ramp is staged: no slaughter, no entry to the Sanctuary
// (courts-morning.test.js style exclusions hold in high-priest.test.js). He is the same man every day (cast "hp", permanent), always
// an elder with a full grey beard; the deputy ("sg") is also a permanent post. The deputy's rank and the exact walk are imagined.
import { PLACES } from "../places.js";

// The deputy stands at the High Priest's right hand (Tamid 7:3), a pace off. Until 2026-11 both were given the same place, and
// the deputy stood inside him: a second beard under the first, and a white tunic showing through his back.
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
