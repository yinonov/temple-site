









export const LOD = { band: 0.1, cooldown: 30, stagger: 3 };


export const FIGURE_HEIGHT = 1.75;







export function chooseLevel({ coverage, nearCoverage, level, since, frame, rigFrame }) {
  const now = level === 0 || level === 1 ? level : coverage < nearCoverage ? 1 : 0; // a fresh rig starts at the level it belongs to
  if (since < LOD.cooldown || (frame + rigFrame) % LOD.stagger !== 0) return { level: now, switched: false };
  if (now === 0 && coverage < nearCoverage * (1 - LOD.band)) return { level: 1, switched: true }; // only well past the boundary
  if (now === 1 && coverage > nearCoverage * (1 + LOD.band)) return { level: 0, switched: true };
  return { level: now, switched: false };
}




export const RINGS = ["near", "mid", "far", "hidden"];


export function ringAt(d, { near, mid, seen, occluded = false } = {}) {
  if (occluded || !(d < seen)) return "hidden";
  if (d < near) return "near";
  if (d < mid) return "mid";
  return "far";
}

const outerEdge = (ring, { near, mid, seen }) => (ring === "near" ? near : ring === "mid" ? mid : seen);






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






export function rigDuty({ alive, frame = 0, slot = 0, dt = 1 / 60, locomotion = false, justSwitched = false } = {}) {
  const near = alive === "near";
  const pose = near || dt === 0 || dt > 1 / 45 || locomotion || justSwitched || (frame + slot) % 3 === 0;
  return { pose, ik: near && pose, shadow: near };
}
