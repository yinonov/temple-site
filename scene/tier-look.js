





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
