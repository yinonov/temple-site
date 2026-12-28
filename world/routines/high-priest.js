









import { PLACES, ALTAR } from "../places.js";
import { TAMID_ALTAR, FIRE, PYRE, HORN, POURER, DEPUTY, THROWN, POUR, WINE_GIVEN, highDay } from "./tamid.js";



const atRight = (place, pace = 0.8) => {
  const { at, face } = PLACES[place], fx = face[0] - at[0], fz = face[1] - at[1], n = Math.hypot(fx, fz);
  return { place: [at[0] - (fz / n) * pace, at[1] + (fx / n) * pace], face: [face[0] - (fz / n) * pace, face[1] + (fx / n) * pace] };
};

const START = 66, T = TAMID_ALTAR.anchor.min - START; // minutes after sunrise; and from here to the start of the altar's part
const [hx, hz] = [ALTAR.x, ALTAR.z], R = 6.1; // the way round, inside the hearth's edge and clear of the fires and the heap
const DONE = T + Math.max(...THROWN) + 0.25, POURED = T + POUR + 1.3;

export const HIGH_PRIEST = {
  id: "high-priest",
  view: { eye: [-13.75, -24], look: [-13.75, -30] }, // south of the foot of the ramp, looking up it
  anchor: { at: "sunrise", min: START },
  days: highDay,
  note: "imagined-day",
  steps: [
    { who: "hp", at: 0, dur: 6, place: "priestsCourt", pose: "stand", enter: "nicanor", sourced: "yoma-7-5-high-priest-eight" },
    { who: "sg", at: 0, dur: 6, ...atRight("priestsCourt"), pose: "stand", enter: "nicanor", sourced: "imagined" },
    { who: "hp", at: 7, dur: T - 7.6, place: "rampFoot", pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },
    { who: "sg", at: 7, dur: T - 7.6, ...atRight("rampFoot"), pose: "stand", sourced: "tamid-7-3-high-priest-ramp" },

    { who: "hp", at: T - 0.3, dur: 0.12, place: [-13.75, -41.7], pose: "stand", face: [-13.75, -58.5], sourced: "tamid-7-3-high-priest-ramp" },
    { who: "sg", at: T - 0.3, dur: 0.12, place: [-12.95, -41.7], pose: "stand", face: [-13.75, -42.2], sourced: "tamid-7-3-high-priest-ramp" },
    { who: "hp", at: T, dur: DONE - T, place: FIRE, face: PYRE, pose: "stand", straight: true, sourced: "tamid-7-3-limbs" },
    { who: "sg", at: T, dur: DONE - T, place: [FIRE[0] + 0.71, FIRE[1] + 0.37], face: PYRE, pose: "stand", straight: true, sourced: "tamid-7-3-limbs" },

    ...[[hx + R, hz + R], [hx + R, hz - R], [hx - R, hz - R], [hx - R + 0.4, hz + 2.6]].map((place, k) => ({ who: "hp", at: DONE + 0.01 * k, dur: 0, place, pose: "stand", straight: true, sourced: "tamid-7-3-limbs" })),
    { who: "hp", at: DONE + 0.05, dur: POURED - DONE - 0.05, place: POURER, face: HORN, pose: "stand", straight: true, sourced: "tamid-7-3-wine" },
    { who: "hp", at: T + WINE_GIVEN, dur: POUR - WINE_GIVEN + 1.1, item: "wine", sourced: "tamid-7-3-wine" },
    { who: "sg", at: DONE + 0.01, dur: POURED - DONE - 0.01, place: DEPUTY, face: [-13.8, -58.5], item: "cloths", pose: "stand", straight: true, sourced: "tamid-7-3-wine" },
    ...["hp", "sg"].flatMap((who, k) => [
      { who, at: POURED + 0.01, dur: 0, place: [-13.75 + k * 0.8, -51.9], pose: "stand", straight: true, sourced: "imagined" },
      { who, at: POURED + 0.02, dur: 0, place: [-13.75 + k * 0.8, -31], pose: "stand", straight: true, sourced: "imagined" },
      { who, at: POURED + 0.03, dur: 30, place: [-6 + k * 0.85, -30], face: [-13.75, -52], pose: "stand", idle: true, sourced: "imagined" },
    ]),
  ],
};
