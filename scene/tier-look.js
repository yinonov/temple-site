






export const TIER_LIGHT = {
  high: { exposure: 1, sun: 1, hemi: 1 },
  medium: { exposure: 0.97, sun: 0.95, hemi: 1.08 },
  low: { exposure: 0.95, sun: 0.8, hemi: 1.22 },
};





export function tierLight(name, air) {
  const k = TIER_LIGHT[name] ?? TIER_LIGHT.high;
  return {
    exposure: air.exposure * k.exposure,
    sun: air.sun.intensity * k.sun,
    hemi: air.hemi.intensity * k.hemi,
  };
}
