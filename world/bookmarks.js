// The priest's view: standing on the ramp, looking up it, so the pyres on the hearth can be seen.
// The pose is one function of the ramp, so a still and the button cannot drift apart.
import { metres } from "./units.js";

export function priestBookmark(ramp) {
  return {
    x: -13.8,
    z: metres((ramp.zTop + ramp.zFoot) / 2),
    yaw: 0,
    pitch: 0.62,
  };
}
