// The air and light of the Mount, band by band. `content/look.json` holds ten judged moments of the day; the sun's altitude
// chooses the two bands it stands between and the light between them is a smoothstep of that one number, colours mixed in
// linear RGB. Nothing here reads a clock, keeps state or touches the DOM: the same instant gives the same air for every
// visitor. Colours are linear RGB triples; the scene turns them into three.js colours.
//
// The bands are content, so the file is checked as it is read: a hand edit that reorders them, or leaves a field out, fails
// loudly at load rather than making the day run backwards in the middle of a visit.
import look from "../content/look.json" with { type: "json" };

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** "#rrggbb" to linear RGB. */
export const rgb = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

const BANDS = look.bands;
const LAST = BANDS.length - 1;
const FIELDS = ["fog", "hemi", "sun", "exposure", "envIntensity", "haze", "grade"];
for (const [i, b] of BANDS.entries()) {
  for (const f of FIELDS) if (b[f] === undefined) throw new Error(`look.json: band ${b.id} has no ${f}`);
  if (i && !(b.at > BANDS[i - 1].at)) throw new Error(`look.json: band ${b.id} at ${b.at} does not come after ${BANDS[i - 1].id}`);
}

/**
 * How quickly the haze thins with height above the paving, per metre, for the shader in `haze.js` (built once, so it takes
 * the first band's; every band says the same today). The courtyard sits in the thick of it, the wall tops above it.
 */
export const HAZE_FALLOFF = BANDS[0].haze.falloff;

/**
 * `{ dawn, sun }`: `dawn` 0 (night) to 1 (full day) and `sun` the sun's altitude in degrees (world.env). Returns
 * `{ fog, hemi, sun, exposure, envIntensity, haze, grade }`.
 *
 * `dawn` is still accepted because the world hands it over — `world.js` derives it from this same altitude — but the bands
 * carry the whole curve, so the light is a function of the sun's height alone.
 */
export function atmosphereAt({ sun: sunDeg }) {
  // The band at or below the sun, and the one above it; below the first or above the last the nearer end holds.
  let lo = 0, hi = LAST;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (BANDS[mid].at <= sunDeg) lo = mid; else hi = mid - 1; }
  const a = BANDS[lo], b = lo === LAST ? a : BANDS[lo + 1];
  const k = lo === LAST ? 0 : sstep(a.at, b.at, sunDeg);
  return {
    fog: { color: mix(a.fog.color, b.fog.color, k), density: lerp(a.fog.density, b.fog.density, k) },
    hemi: { color: mix(a.hemi.color, b.hemi.color, k), ground: mix(a.hemi.ground, b.hemi.ground, k), intensity: lerp(a.hemi.intensity, b.hemi.intensity, k) },
    // `lit` is a switch rather than a look — the shadow map is rebuilt only while the disc is up — so it is computed from
    // the altitude and not carried in the file.
    sun: { color: mix(a.sun.color, b.sun.color, k), intensity: lerp(a.sun.intensity, b.sun.intensity, k), lit: sstep(0.2, 2.4, sunDeg) },
    exposure: lerp(a.exposure, b.exposure, k),
    envIntensity: lerp(a.envIntensity, b.envIntensity, k),
    haze: { toward: mix(a.haze.toward, b.haze.toward, k), strength: lerp(a.haze.strength, b.haze.strength, k), falloff: lerp(a.haze.falloff, b.haze.falloff, k) },
    grade: { shade: mix(a.grade.shade, b.grade.shade, k), light: mix(a.grade.light, b.grade.light, k), amount: lerp(a.grade.amount, b.grade.amount, k) },
  };
}
