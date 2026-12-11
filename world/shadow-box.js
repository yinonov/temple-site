// Where the sun's one shadow map lies (run 2, item 5). Pure numbers: no three.js, no clock.
//
// The map is a square box on the ground, `2 × reach` metres on a side, seen from the sun. Walking, it reaches from just
// behind the visitor to what stands ahead of them. A camera in the air (a still's `?cam=`, a flight) gets a box round the
// ground it looks at, wider the further off that ground is. From above the box covers the Mount. The centre moves in
// whole texels of the map as the sun sees it, so a shadow's edge does not crawl when the visitor walks.

/** Half the box's side, metres. `walk` was 36 until item 5: a wall or the Sanctuary across a court cast nothing. */
export const SHADOW_REACH = { walk: 64, above: 180 };

const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * `{ eye: [x, y, z], dir: [x, y, z] (the view), sun: [x, y, z] (toward the sun), mapSize, mode, target? }` →
 * `{ target: [x, 0, z], reach }`. `mode` is "walk", "air" or "above"; "above" is given its `target` ([x, z]).
 */
export function shadowBox({ eye, dir, sun, mapSize, mode = "walk", target = null, reach: forced = null }) {
  let reach, at;
  if (mode === "above") { reach = SHADOW_REACH.above; at = [target[0], 0, target[1]]; }
  else if (mode === "air" && dir[1] < -0.02 && eye[1] > 0) {
    // The ground the camera looks at, no further than 400 m off; the box grows with the distance to it.
    const d = Math.min(400, eye[1] / -dir[1]);
    reach = Math.min(SHADOW_REACH.above, Math.max(SHADOW_REACH.walk, d * 0.75));
    at = [eye[0] + dir[0] * d, 0, eye[2] + dir[2] * d];
  } else {
    // Walking (or a level camera): the box starts a little behind the eye and lies along the view.
    reach = SHADOW_REACH.walk;
    const h = Math.hypot(dir[0], dir[2]) || 1, ahead = reach * 0.7;
    at = [eye[0] + (dir[0] / h) * ahead, 0, eye[2] + (dir[2] / h) * ahead];
  }
  if (forced) reach = forced;
  return { target: snap(at, sun, (2 * reach) / Math.max(1, mapSize)), reach };
}

/** `at` moved to a whole number of texels along the two axes of the map, as the sun's camera holds them (up is +y). */
export function snap(at, sun, texel) {
  const f = norm([-sun[0], -sun[1], -sun[2]]);
  let r = cross(f, [0, 1, 0]);
  if (Math.hypot(...r) < 1e-6) return [...at]; // the sun straight overhead: the axes are not defined, and nothing crawls
  r = norm(r);
  const u = cross(r, f);
  const dr = dot(at, r) % texel, du = dot(at, u) % texel;
  return [at[0] - r[0] * dr - u[0] * du, at[1] - r[1] * dr - u[1] * du, at[2] - r[2] * dr - u[2] * du];
}
