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
