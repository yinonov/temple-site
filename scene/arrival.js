// The opening glide. A pure function of progress and of the spot the visitor will stand on: the same inputs
// always return the same eye. No clock and no random. The page plays it once, and a test that pins the instant
// (`?at=`, `?still=`) never plays it. Reduced motion skips it. It states nothing about the Temple.

/** How long the glide takes when it is watched through, in seconds. Under ten, and short enough to skip. */
export const ARRIVAL_SECONDS = 8;

const ease = (u) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};

// A fixed point in the open air east of the court, looking toward the Sanctuary front. Not a walkable spot:
// the eye only, and it meets the visitor's own eyes at the end.
const FROM = [34, 16, -78];
const LOOK_FROM = [-12, 9, -58.5];

/**
 * Pose at progress `u` (0 at the first moment, 1 when the visitor has arrived).
 * `home` is the walkable start: `{ x, y, z, yaw, pitch? }`.
 * Returns `{ pos: [x, y, z], look: [x, y, z], done }`.
 */
export function arrivalPose(u, home) {
  const t = ease(u);
  const yaw = home.yaw ?? 0;
  const pitch = home.pitch ?? -0.04;
  const cos = Math.cos(pitch);
  const lookTo = [
    home.x - Math.sin(yaw) * cos * 14,
    home.y + Math.sin(pitch) * 14,
    home.z - Math.cos(yaw) * cos * 14,
  ];
  const here = [home.x, home.y, home.z];
  const pos = FROM.map((v, i) => v + (here[i] - v) * t);
  const look = LOOK_FROM.map((v, i) => v + (lookTo[i] - v) * t);
  return { pos, look, done: u >= 1 };
}
