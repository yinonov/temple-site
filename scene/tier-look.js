// The three tiers draw one hour. High is the reference: its exposure, sun and fill are the bands in look.json.
// Medium keeps the shadow map and drops the occlusion pass, so the same sun runs a little hot. Low has no shadow
// map, so a roofed hall would sit in full daylight; the stoa floor's bake darkens that direct light (royal-stoa.js),
// and the sun here is pulled back so the open courts do not go brighter than high. The fill comes up so open shade
// stays the same grey. The numbers are a pure function of the tier name. Nothing here reads a clock or a frame.

/** Scales on the high tier's light. High is 1. */
export const TIER_LIGHT = {
  high: { exposure: 1, sun: 1, hemi: 1 },
  medium: { exposure: 0.97, sun: 0.95, hemi: 1.08 },
  low: { exposure: 0.95, sun: 0.8, hemi: 1.22 },
};

/**
 * `{ exposure, sun, hemi }` for this tier's air. `air` is what `atmosphereAt` returns.
 * An unknown name is high, so a typo cannot invent a fourth look.
 */
export function tierLight(name, air) {
  const k = TIER_LIGHT[name] ?? TIER_LIGHT.high;
  return {
    exposure: air.exposure * k.exposure,
    sun: air.sun.intensity * k.sun,
    hemi: air.hemi.intensity * k.hemi,
  };
}
