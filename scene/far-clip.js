


import { stepWalk } from "./walk-phase.js";

export const CLIP_BLEND = 0.25; // seconds, as the rigs'
export const GROUND_SPEED = 1.15; // m/s: the pace of everyone who is walking (world/schedule.js WALK)
const frac = (x) => ((x % 1) + 1) % 1;


export function clipFraction(clip, { seconds, variant, walkT, meta, since }) {
  const dur = meta[clip].duration;
  if (clip === "walk" || clip === "carry") return frac(walkT / dur);
  if (clip === "bow" && since !== null && since !== undefined) return Math.min(0.999, Math.max(0, (seconds - since) / dur)); // bowing with the others: once, from its start
  return frac(seconds * variant.rate / dur + variant.phase);
}





export function stepFar(st, { want, moving, build, meta, dt }) {
  if (want !== st.clip) { st.prev = st.clip; st.clip = want; st.blend = 1; }
  st.blend = Math.max(0, st.blend - dt / CLIP_BLEND);
  st.walkT = stepWalk(st.walkT, { want, moving, speed: moving ? GROUND_SPEED : 0, build, meta: meta[want], dt });
  return st;
}
export const newFarState = (clip, walkT = 0) => ({ clip, prev: clip, blend: 0, walkT });


export const clipRows = (rows, clip, fraction) => ({ row0: rows[clip].row, count: rows[clip].count, f: fraction * rows[clip].count });


export function instanceNumbers(st, ctx) {
  const a = clipFraction(st.clip, { ...ctx, walkT: st.walkT }), b = clipFraction(st.prev, { ...ctx, walkT: st.walkT });
  const A = clipRows(ctx.rows, st.clip, a), B = clipRows(ctx.rows, st.prev, b);
  return { a: [A.row0, A.count, a], b: [B.row0, B.count, b], w: st.blend };
}
