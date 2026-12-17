








import { ROOFS, underRoof, stopsVisitor as blocked, floorY } from "../world/places.js";
import { MOUNT, onMount } from "../world/mount.js";

const MARGIN = 10;
export const OVERVIEW = {
  centre: [-25, -32], // near the middle of Herod's oblong Mount (mount.js), a little toward the arch, so all of it stays in frame




  height: 320, radius: 480, aim: 70, zoom: 1.1,
  minHeight: Math.ceil(Math.max(...ROOFS.map((r) => r[4])) + MARGIN), // 82 m: the Sanctuary's roof and ten metres
  margin: MARGIN,
  rise: 3, fade: 0.3, dark: 0.2, // seconds: the whole rise, the darkening of a cut, and how long a cut stays dark
  tall: 2.2, // a screen held upright sees a narrow slice: the circle is this much higher and wider on it
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (k) => k * k * k * (k * (k * 6 - 15) + 10);
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);



export function orbitPose(angle, scale = 1, centre = OVERVIEW.centre, aim = OVERVIEW.aim) {
  const [cx, cz] = centre, r = OVERVIEW.radius * scale;
  return { pos: [cx + r * Math.sin(angle), OVERVIEW.height * scale, cz + r * Math.cos(angle)], look: [cx + aim * Math.sin(angle), 0, cz + aim * Math.cos(angle)] };
}


export function openingAngle(x, z) {
  const [cx, cz] = OVERVIEW.centre;
  return Math.hypot(x - cx, z - cz) < 1 ? Math.PI / 3 : Math.atan2(x - cx, z - cz);
}


export function eyePose({ x, y, z, yaw, pitch }) {
  return { pos: [x, y, z], look: [x - Math.sin(yaw) * Math.cos(pitch) * 10, y + Math.sin(pitch) * 10, z - Math.cos(yaw) * Math.cos(pitch) * 10] };
}



function along(k, home, angle, scale) {
  const from = eyePose(home), to = orbitPose(angle, scale), e = ease(clamp01(k));
  const y = from.pos[1] + (to.pos[1] - from.pos[1]) * e;
  const h = clamp01((y - OVERVIEW.minHeight) / (to.pos[1] - OVERVIEW.minHeight)), side = h * h * (3 - 2 * h);
  return { pos: [from.pos[0] + (to.pos[0] - from.pos[0]) * side, y, from.pos[2] + (to.pos[2] - from.pos[2]) * side], look: mix(from.look, to.look, e), zoom: 1 + (OVERVIEW.zoom - 1) * e };
}

function clearFrom(home, angle, scale) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i += 1) { const mid = (lo + hi) / 2; if (along(mid, home, angle, scale).pos[1] >= OVERVIEW.minHeight) hi = mid; else lo = mid; }
  return hi;
}








export function transitionAt(s, home, angle, { back = false, cut = underRoof(home.x, home.z), scale = 1 } = {}) {
  const T = OVERVIEW.rise, F = OVERVIEW.fade, D = OVERVIEW.dark, t = clamp01(s / T) * T, f = back ? T - t : t; // `f`: seconds from the eye
  const done = s >= T;
  if (!cut) return { ...along(f / T, home, angle, scale), fade: 0, done };
  if (f < F) return { ...eyePose(home), zoom: 1, fade: f / F, done };
  const k0 = clearFrom(home, angle, scale), g = Math.max(0, f - F - D); // `g`: seconds since the dark began to lift
  return { ...along(k0 + (1 - k0) * (g / (T - F - D)), home, angle, scale), fade: clamp01(1 - g / F), done };
}







export function cutClock(s, { back = false, black = false } = {}) {
  if (black) return s;
  const hold = back ? OVERVIEW.rise - OVERVIEW.fade - OVERVIEW.dark : OVERVIEW.fade;
  return s > hold ? hold : s;
}


export function clear([x, y, z]) {
  return ROOFS.every(([x0, x1, z0, z1, top]) => x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1 || y >= top + OVERVIEW.margin);
}

const SANCTUARY = ROOFS[0], EDGE = 3; // the Sanctuary's whole block; how far in from the parapet's line the Mount's floor may be landed on

export function canLand(x, z) {
  if (!onMount(x, z, EDGE) || blocked(x, z)) return false;
  const [x0, x1, z0, z1] = SANCTUARY;
  return (x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1) && Number.isFinite(floorY(x, z));
}

export function landingNear(x, z) {
  const px = Math.min(MOUNT.east - EDGE, Math.max(MOUNT.west + EDGE, x)), pz = Math.min(MOUNT.south - EDGE, Math.max(MOUNT.north + EDGE, z)); // a pick off the Mount comes to its edge first
  if (canLand(px, pz)) return [px, pz];
  for (let r = 0.5; r <= 80; r += 0.5) {
    const n = Math.max(12, Math.round(r * 8));
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2, qx = px + Math.cos(a) * r, qz = pz + Math.sin(a) * r;
      if (canLand(qx, qz)) return [qx, qz];
    }
  }
  return null;
}






export function sightHit(from, toward, reach = 2500) {
  const d = toward.map((v, i) => v - from[i]), len = Math.hypot(...d);
  if (!(len > 0) || d[1] >= 0) return null;
  for (let t = 0; t <= reach; t += 0.5) {
    const x = from[0] + (d[0] / len) * t, y = from[1] + (d[1] / len) * t, z = from[2] + (d[2] / len) * t;
    const roof = ROOFS.reduce((top, [x0, x1, z0, z1, h]) => (x >= x0 && x <= x1 && z >= z0 && z <= z1 ? Math.max(top, h) : top), -Infinity);
    if (y <= Math.max(roof, floorY(x, z))) return [x, z];
  }
  return null;
}
