



const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * `meta`: { duration, speed } of the clip being played (`want`: "walk", "carry", or any other). `speed` is the ground speed in
 * m/s, `build` the body's stride scale. Returns the new walk time in seconds.
 */
export function stepWalk(walkT, { want, moving, speed, build, meta, dt }) {
  const dur = meta?.duration || 1;


  if (want === "carry" && !moving) return walkT + ((Math.round(walkT / dur - 0.25) + 0.25) * dur - walkT) * (dt ? Math.min(1, dt * 6) : 1);
  if (want === "walk" || want === "carry") return walkT + dt * clamp(speed / ((meta.speed || 1) * build), 0.35, 1.6);
  return walkT;
}
