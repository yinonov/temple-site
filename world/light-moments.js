








import { dayKey, solarDay, sunPosition } from "./sky.js";


export const GATE_AXIS = 90;






export function gateAxisMoment(ms) {
  const day = solarDay(dayKey(ms));
  const azimuthAt = (t) => sunPosition(t).azimuth;
  if (azimuthAt(day.sunrise) >= GATE_AXIS) {
    const { altitude, azimuth } = sunPosition(day.sunrise);
    return { at: day.sunrise, altitude, azimuth, atSunrise: true };
  }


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
