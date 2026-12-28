


import { compileDay } from "./schedule.js";
import { dayKey } from "./sky.js";
import { DOWN, RISE, LAID, SALTED, THROWN, POUR, WAVE } from "./routines/tamid.js";

const MIN = 60000, clamp = (v) => Math.min(1, Math.max(0, v));

export const FLY = 0.9, BURN = 26;

function startOf(day, id, t) {
  const r = day.active.find((a) => a.id === id && t >= a.start - MIN && t < a.start + 110 * MIN);
  return r ? (t - r.start) / MIN : null;
}


export function tamidAt(t) {
  const day = compileDay(dayKey(t)), m = startOf(day, "tamid-ramp", t);
  if (m === null || m < DOWN[0]) return null;
  const a = startOf(day, "tamid-altar", t);
  const laid = [], air = [];
  LAID.forEach((_, n) => { if (m >= DOWN[n] && (a === null || a < RISE[n])) laid.push({ n, salted: clamp((m - SALTED[Math.floor(n / 2)]) / 0.08) }); });
  if (a !== null) THROWN.forEach((at, n) => { const s = (a - at) * 60; if (s >= 0 && s < FLY + BURN) air.push({ n, k: clamp(s / FLY), burn: clamp((s - FLY) / BURN) }); });
  const pour = a === null ? 0 : clamp((a - POUR - 0.03) / 0.02) * clamp((POUR + 0.72 - a) / 0.04);
  return laid.length || air.length || pour ? { laid, air, pour, wave: a !== null && a >= WAVE && a < WAVE + 0.3 } : null;
}
