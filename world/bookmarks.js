

import { metres } from "./units.js";

export function priestBookmark(ramp) {
  return {
    x: -13.8,
    z: metres((ramp.zTop + ramp.zFoot) / 2),
    yaw: 0,
    pitch: 0.62,
  };
}
