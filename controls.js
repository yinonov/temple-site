







import { floorY, stopsVisitor, zoneOf } from "./world/places.js";
import { inWicketWay } from "./world/sanctuary-plan.js";

export const EYE = 1.6;
const STEP = 0.6;











export const ME = { cruise: 3.0, run: 6.0, accel: 10.05, decel: 12.0, turn: 3.2, maxMove: 0.25, fov: { desktop: 75, phone: 72 } };







export const LENS = { wide: { desktop: 100, phone: 106 }, close: 28 };

export function clampLens(lens, portrait = false) {
  const base = portrait ? ME.fov.phone : ME.fov.desktop;
  return Math.min(base / LENS.close, Math.max(base / (portrait ? LENS.wide.phone : LENS.wide.desktop), lens));
}



















export const ALIGN = { reach: { stick: (100 * Math.PI) / 180, keys: Math.PI / 4 + 1e-6 }, regrip: 0.35 };











export const GAZE = { quick: { k: 14, cap: 4 }, steady: { k: 9, cap: 3 }, calm: { k: 6, cap: 2 } };
export const GAZE_DEFAULT = "steady";

export const gazeOf = (name) => (Object.hasOwn(GAZE, name ?? "") ? name : GAZE_DEFAULT);


export const walkOffset = (forward, right) => Math.atan2(-right, forward);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));


export function leans(forward, right, from = "keys") {
  if (!(Math.hypot(forward, right) > 1e-3)) return false;
  const off = Math.abs(walkOffset(forward, right));
  if (from === "stick") return off > 1e-3 && off <= ALIGN.reach.stick;
  return forward > 1e-3 && Math.abs(right) > 1e-3 && off <= ALIGN.reach.keys;
}






export function createLean({ gaze = GAZE_DEFAULT } = {}) {
  const spring = GAZE[gazeOf(gaze)];
  let held = null; // { frame: the view's yaw when the push began, angle: the push against that frame, from, done }
  let vel = 0; // the view's turn rate now, rad/s
  return {
    get held() { return held; },
    get gaze() { return gazeOf(gaze); },
    looked(dYaw = 0) { if (held) { held.frame += dYaw; held.done = true; } vel = 0; },
    reset() { held = null; vel = 0; },
    step(dt, move, { from = "keys", yaw = 0 } = {}) {
      const m = Math.hypot(move.forward, move.right);
      if (!(m > 1e-3)) { held = null; vel = 0; return { forward: 0, right: 0, turn: 0 }; }
      const angle = walkOffset(move.forward, move.right);
      const regrip = from === "keys" ? 1e-3 : ALIGN.regrip;
      if (!held || held.from !== from || Math.abs(wrapAngle(angle - held.angle)) > regrip) held = { frame: yaw, angle, from, done: false };
      const travel = held.frame + angle; // the walk's direction in the world
      let turn = 0;
      if (!held.done && dt > 0 && leans(Math.cos(held.angle), -Math.sin(held.angle), from)) {

        const { k, cap } = spring, y0 = wrapAngle(travel - yaw), d0 = -vel, e = Math.exp(-k * dt);
        const y1 = (y0 + (d0 + k * y0) * dt) * e, d1 = (d0 - k * (d0 + k * y0) * dt) * e;
        turn = clamp(y0 - y1, -cap * dt, cap * dt);
        vel = clamp(-d1, -cap, cap);
        if (Math.abs(turn) >= Math.abs(y0) || turn * y0 < 0) { turn = Math.abs(turn) >= Math.abs(y0) ? y0 : 0; vel = 0; } // never past the walk, never away from it
      } else vel = 0;
      const rel = wrapAngle(travel - (yaw + turn));
      return { forward: m * Math.cos(rel), right: -m * Math.sin(rel), turn };
    },
  };
}





export const hurryFromStick = (magnitude, wasHurrying = false) => magnitude >= (wasHurrying ? 0.8 : 0.9);






export function stickAxes(dx, dy, dead = 0.14) {
  const m = Math.hypot(dx, dy);
  if (!(m > dead)) return { x: 0, y: 0, magnitude: 0 };
  const magnitude = Math.min(1, (m - dead) / (1 - dead));
  const s = magnitude / m;
  return { x: dx * s, y: dy * s, magnitude };
}


export function lookDrag(dx, dy, coarse = false) {
  return { yaw: dx * (coarse ? 0.0031 : 0.0042), pitch: dy * (coarse ? 0.0024 : 0.0035) };
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));


export function createWalker({ x = 0, z = -37.5, yaw = Math.PI / 2, pitch = -0.05 } = {}, { gateOpen = () => true } = {}) {
  const me = { x, z, yaw, pitch, y: floorY(x, z) + EYE, speed: 0 };

  const shut = (nx, nz) => zoneOf(nx, nz) === "heichal" && zoneOf(me.x, me.z) !== "heichal" && !inWicketWay(me.x, me.z) && !gateOpen();
  const canStand = (nx, nz) => !stopsVisitor(nx, nz) && !shut(nx, nz) && floorY(nx, nz) - floorY(me.x, me.z) <= STEP + 1e-6;
  return {
    me,

    step(dt, move, run = false) {
      const wants = Math.hypot(move.forward, move.right) > 1e-4;
      const before = me.speed;
      me.speed += clamp((wants ? (run ? ME.run : ME.cruise) : 0) - me.speed, -ME.decel * dt, ME.accel * dt);

      let pace = ((before + me.speed) / 2) * dt;

      const m = Math.hypot(move.forward, move.right);
      const forward = m > 1 ? move.forward / m : move.forward, right = m > 1 ? move.right / m : move.right;
      const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
      const dx = (fx * forward - fz * right) * pace, dz = (fz * forward + fx * right) * pace;
      const moves = Math.max(1, Math.ceil(Math.hypot(dx, dz) / ME.maxMove)), mx = dx / moves, mz = dz / moves;
      for (let i = 0; (dx || dz) && i < moves; i += 1) {
        if (canStand(me.x + mx, me.z + mz)) { me.x += mx; me.z += mz; continue; }


        for (const k of [0.5, 0.25, 0.125]) if (canStand(me.x + mx * k, me.z + mz * k)) { me.x += mx * k; me.z += mz * k; }
        if (canStand(me.x + mx, me.z)) me.x += mx;
        else if (canStand(me.x, me.z + mz)) me.z += mz;
        else break;
      }
      const target = floorY(me.x, me.z) + EYE; // the head-bob belongs to the camera (scene/camera-feel.js), not to where the visitor stands
      me.y += (target - me.y) * Math.min(1, dt * 10);
    },
    look(dYaw, dPitch) {
      me.yaw += dYaw;
      me.pitch = Math.max(-1.2, Math.min(1.2, me.pitch + dPitch));
    },
    place(nx, nz, nyaw = me.yaw, npitch = me.pitch) { me.x = nx; me.z = nz; me.yaw = nyaw; me.pitch = npitch; me.y = floorY(nx, nz) + EYE; },
  };
}
