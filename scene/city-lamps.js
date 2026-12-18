

const U = [23 / 128, 59 / 128, 95 / 128], V = [1 - 37 / 128, 1 - 81 / 128]; // the windows drawn on a house's face (scene/city.js, facadeTexture)
export const PANE = [14 / 128, 22 / 128];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (n) => { let h = Math.imul(n ^ (n >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };


export function lampPanes(i) {
  const r = (k) => mix(i * 16 + k + 977);
  if (r(0) > 0.7) return [];
  const n = 1 + Math.floor(r(1) * 3.4), late = r(2), out = [];
  for (let k = 0; k < n; k += 1) out.push({ face: Math.floor(r(3 + k * 4) * 4), u: U[Math.floor(r(4 + k * 4) * 3)], v: V[Math.floor(r(5 + k * 4) * 2)], rank: k === 0 ? late : late + (1 - late) * r(6 + k * 4) });
  return out;
}


export function lampShare(t, { sunrise, sunset }) {
  const HOUR = 3600000;
  if (t >= sunset) return 1 - 0.8 * sstep(2.5, 7, (t - sunset) / HOUR);
  if (t < sunrise) return 0.2 + 0.2 * (1 - sstep(0.5, 2.5, (sunrise - t) / HOUR));
  return 1;
}
