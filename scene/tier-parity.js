// Comparing the three tiers at one camera. Luminance is the displayed grey; warmth is red minus blue,
// so a frame that has gone cold (the old blue shade) fails even when it is the right brightness.
// High is the reference. The tolerance is absolute, on the 0–1 frame.

export const TIER_TOLERANCE = { luma: 0.08, warmth: 0.06 };

/** The five cameras the tiers are compared at. Day is the afternoon the stoa gap was measured; night is its own instant. */
export const PARITY_DAY = "2026-10-14T14:20:00Z";
export const PARITY_NIGHT = "2026-10-13T23:30:00Z";
export const PARITY_VIEWS = [
  { id: "hero-east", at: PARITY_DAY, cam: "40,46,-58.5,-30,24,-58.5" },
  { id: "stoa", at: PARITY_DAY, pos: "15,215,1.571,0.06" },
  { id: "above", at: PARITY_DAY, above: "78", pos: "0,-40,0,0" },
  { id: "west-wall", at: PARITY_DAY, pos: "-182,10,1.5708,-0.28" },
  { id: "night", at: PARITY_NIGHT, cam: "40,46,-58.5,-30,24,-58.5" },
];

/** Query string for one view at one tier. People and the governor are off, so the frame is the place. */
export function parityQuery(view, tier) {
  const q = [`at=${view.at}`, "still=1", "governor=0", "people=0", "clean=1", `tier=${tier}`];
  if (view.pos) q.push(`pos=${view.pos}`);
  if (view.cam) q.push(`cam=${view.cam}`);
  if (view.above) q.push(`above=${view.above}`);
  return q.join("&");
}

export const frameLuma = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
export const frameWarmth = (c) => c.r - c.b;

/**
 * `samples`: `{ camera, tier, luma, warmth }`. Returns a list of failures (empty when every tier sits with high).
 */
export function tierGaps(samples, tol = TIER_TOLERANCE) {
  const byCam = new Map();
  for (const s of samples) {
    if (!byCam.has(s.camera)) byCam.set(s.camera, {});
    byCam.get(s.camera)[s.tier] = s;
  }
  const errors = [];
  for (const [camera, tiers] of byCam) {
    const hi = tiers.high;
    if (!hi) { errors.push(`${camera}: no high sample`); continue; }
    for (const tier of ["medium", "low"]) {
      const s = tiers[tier];
      if (!s) { errors.push(`${camera}: no ${tier} sample`); continue; }
      const dl = Math.abs(s.luma - hi.luma), dw = Math.abs(s.warmth - hi.warmth);
      if (dl > tol.luma) errors.push(`${camera} ${tier}: luminance ${s.luma.toFixed(3)} against high ${hi.luma.toFixed(3)}`);
      if (dw > tol.warmth) errors.push(`${camera} ${tier}: warmth ${s.warmth.toFixed(3)} against high ${hi.warmth.toFixed(3)}`);
    }
  }
  return errors;
}
