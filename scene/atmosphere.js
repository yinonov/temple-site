






import look from "../content/look.json" with { type: "json" };

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export const rgb = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

const BANDS = look.bands;
const LAST = BANDS.length - 1;
const FIELDS = ["fog", "hemi", "sun", "exposure", "envIntensity", "haze", "grade"];
for (const [i, b] of BANDS.entries()) {
  for (const f of FIELDS) if (b[f] === undefined) throw new Error(`look.json: band ${b.id} has no ${f}`);
  if (i && !(b.at > BANDS[i - 1].at)) throw new Error(`look.json: band ${b.id} at ${b.at} does not come after ${BANDS[i - 1].id}`);
}





export const HAZE_FALLOFF = BANDS[0].haze.falloff;








export function atmosphereAt({ sun: sunDeg }) {

  let lo = 0, hi = LAST;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (BANDS[mid].at <= sunDeg) lo = mid; else hi = mid - 1; }
  const a = BANDS[lo], b = lo === LAST ? a : BANDS[lo + 1];
  const k = lo === LAST ? 0 : sstep(a.at, b.at, sunDeg);
  return {
    fog: { color: mix(a.fog.color, b.fog.color, k), density: lerp(a.fog.density, b.fog.density, k) },
    hemi: { color: mix(a.hemi.color, b.hemi.color, k), ground: mix(a.hemi.ground, b.hemi.ground, k), intensity: lerp(a.hemi.intensity, b.hemi.intensity, k) },


    sun: { color: mix(a.sun.color, b.sun.color, k), intensity: lerp(a.sun.intensity, b.sun.intensity, k), lit: sstep(0.2, 2.4, sunDeg) },
    exposure: lerp(a.exposure, b.exposure, k),
    envIntensity: lerp(a.envIntensity, b.envIntensity, k),
    haze: { toward: mix(a.haze.toward, b.haze.toward, k), strength: lerp(a.haze.strength, b.haze.strength, k), falloff: lerp(a.haze.falloff, b.haze.falloff, k) },
    grade: { shade: mix(a.grade.shade, b.grade.shade, k), light: mix(a.grade.light, b.grade.light, k), amount: lerp(a.grade.amount, b.grade.amount, k) },
  };
}
