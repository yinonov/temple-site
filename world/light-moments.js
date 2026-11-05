// The day's one light moment: the rising sun standing on the gate axis, so that its light comes straight down the
// east–west line of the gates and falls on the front of the Sanctuary.
//
// The axis is due east (azimuth 90°), and the Sanctuary front faces it. The sun reaches that azimuth on the rising side
// at a different hour every day: near sunrise at the equinoxes, well into the morning in summer. In winter it crosses
// due east below the horizon, so the day's moment is sunrise itself — the sun rises as close to the axis as it comes.
//
// A pure function of the instant, like the rest of the world: no clock, no chance, the same instant always the same.

import { dayKey, solarDay, sunPosition } from "./sky.js";

/** Azimuth (degrees clockwise from north) of the gate axis: due east. */
export const GATE_AXIS = 90;

/**
 * The instant on the solar day containing `ms` when the sun stands on the gate axis: on the rising side, between
 * sunrise and noon. `atSunrise` marks the winter days whose due-east crossing is below the horizon; the moment is then
 * the sunrise. `altitude` and `azimuth` are the sun's at the returned instant.
 */
export function gateAxisMoment(ms) {
  const day = solarDay(dayKey(ms));
  const azimuthAt = (t) => sunPosition(t).azimuth;
  if (azimuthAt(day.sunrise) >= GATE_AXIS) {
    const { altitude, azimuth } = sunPosition(day.sunrise);
    return { at: day.sunrise, altitude, azimuth, atSunrise: true };
  }
  // The azimuth rises monotonically from sunrise to noon at this latitude, so the crossing is a bisection. Thirty-two
  // halvings of a morning is a few milliseconds, well inside the ten minutes it takes the sun to move its own width.
  let lo = day.sunrise;
  let hi = day.noon;
  for (let i = 0; i < 32; i += 1) {
    const mid = (lo + hi) / 2;
    if (azimuthAt(mid) < GATE_AXIS) lo = mid;
    else hi = mid;
  }
  const at = (lo + hi) / 2;
  const { altitude, azimuth } = sunPosition(at);
  return { at, altitude, azimuth, atSunrise: false };
}
