// The detail-level decision, on its own so that it can be reasoned about (and tested) without a scene: given how large a
// person is on screen now and how large one is at the tier's near distance, which of the two levels should draw them, and
// is that a change? Pure: no clock, no random, no state beyond what is passed in. figures.js re-exports it and uses it.
//
// A level change is a hard cut, so the only thing that can go wrong is a rig sitting on the boundary changing its mind
// every frame. Three rules prevent that, and each is visible in the numbers a reviewer can log (`?lodlog=1`):
//   * a 10% band, so a person who is merely near the boundary is left alone;
//   * a 30-frame cooldown, so no rig can switch twice in half a second;
//   * a stagger, so neighbours cannot switch on the same frame and the crowd never pulses as a whole.

export const LOD = { band: 0.1, cooldown: 30, stagger: 3 };

/** A person as built, in metres, before their own build and height seed scales them. */
export const FIGURE_HEIGHT = 1.75;

/**
 * `coverage` is how tall the person is on screen, in screen heights: `height / (2 d tan(fovY / 2))`; `nearCoverage` is what
 * the tier's `near` distance corresponds to, so the two are on the same scale and the 10% band means 10% of a screen.
 * `level` is the level now in use (0 near, 1 mid); `since`, the frames since that level was chosen; `frame` the world's
 * frame counter; `rigFrame` the rig's index in the pool. Returns the level to draw and whether this frame changes it.
 */
export function chooseLevel({ coverage, nearCoverage, level, since, frame, rigFrame }) {
  const now = level === 0 || level === 1 ? level : coverage < nearCoverage ? 1 : 0; // a fresh rig starts at the level it belongs to
  if (since < LOD.cooldown || (frame + rigFrame) % LOD.stagger !== 0) return { level: now, switched: false };
  if (now === 0 && coverage < nearCoverage * (1 - LOD.band)) return { level: 1, switched: true }; // only well past the boundary
  if (now === 1 && coverage > nearCoverage * (1 + LOD.band)) return { level: 0, switched: true };
  return { level: now, switched: false };
}

// Rings of aliveness (spec 013): how much of a person is simulated, as opposed to which mesh is drawn.
// The same band, cooldown and stagger as the mesh level, so a person on a boundary does not flicker and neighbours
// do not switch on the same frame. The world record is not an input that gets written back.
export const RINGS = ["near", "mid", "far", "hidden"];

/** The ring a distance belongs to, with no memory. Occlusion hides; the visitor's own body radius is not a ring. */
export function ringAt(d, { near, mid, seen, occluded = false } = {}) {
  if (occluded || !(d < seen)) return "hidden";
  if (d < near) return "near";
  if (d < mid) return "mid";
  return "far";
}

const outerEdge = (ring, { near, mid, seen }) => (ring === "near" ? near : ring === "mid" ? mid : seen);

/**
 * The ring to keep. `ring` null starts the person where they belong, and that is not a switch.
 * Leaving for `hidden` by distance waits until `d` is past `seen` by the band; occlusion hides on the next legal frame.
 * Coming back from `hidden` waits until clearly inside `seen`.
 */
export function chooseRing({ d, near, mid, seen, occluded = false, ring, since, frame, slot }) {
  const radii = { near, mid, seen };
  const target = ringAt(d, { ...radii, occluded });
  if (ring == null || !RINGS.includes(ring)) return { ring: target, switched: false };
  if (target === ring) return { ring, switched: false };
  if (since < LOD.cooldown || (frame + slot) % LOD.stagger !== 0) return { ring, switched: false };
  if (target === "hidden") {
    if (occluded || d > seen * (1 + LOD.band)) return { ring: "hidden", switched: true };
    return { ring, switched: false };
  }
  if (ring === "hidden") {
    if (!occluded && d < seen * (1 - LOD.band)) return { ring: target, switched: true };
    return { ring, switched: false };
  }
  const outward = RINGS.indexOf(target) > RINGS.indexOf(ring);
  const edge = outward ? outerEdge(ring, radii) : outerEdge(RINGS[RINGS.indexOf(ring) - 1], radii);
  if (outward ? d > edge * (1 + LOD.band) : d < edge * (1 - LOD.band)) return { ring: target, switched: true };
  return { ring, switched: false };
}

/**
 * What a rig owes this frame. Near is full. Mid poses every third frame, staggered by slot, with no foot pinning and no
 * shadow. A walk, a still, the frame the mesh level changes, and a frame already longer than 1/45 s pose every time,
 * so a stride does not freeze and a slow device does not step.
 */
export function rigDuty({ alive, frame = 0, slot = 0, dt = 1 / 60, locomotion = false, justSwitched = false } = {}) {
  const near = alive === "near";
  const pose = near || dt === 0 || dt > 1 / 45 || locomotion || justSwitched || (frame + slot) % 3 === 0;
  return { pose, ik: near && pose, shadow: near };
}
