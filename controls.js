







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











export const STICK_MODES = ["strafe", "steer"];
export const stickModeOf = (name) => (STICK_MODES.includes(name) ? name : "strafe");

export const STEER = { dead: 0.15, rate: 1.6, curve: 1.5 };
const shaped = (v) => { const a = Math.abs(v); return a <= STEER.dead ? 0 : Math.sign(v) * ((Math.min(1, a) - STEER.dead) / (1 - STEER.dead)) ** STEER.curve; };

export function steer(x, y) {
  return { forward: 0 - shaped(y) || 0, turn: 0 - STEER.rate * shaped(x) || 0 }; // `|| 0`: never a −0
}





export const hurryFromStick = (magnitude, wasHurrying = false) => magnitude >= (wasHurrying ? 0.8 : 0.9);






export function stickAxes(dx, dy, dead = 0.14) {
  const m = Math.hypot(dx, dy);
  if (!(m > dead)) return { x: 0, y: 0, magnitude: 0 };
  const magnitude = Math.min(1, (m - dead) / (1 - dead));
  const s = magnitude / m;
  return { x: dx * s, y: dy * s, magnitude };
}







export function lookDrag(dx, dy, coarse = false, width = 390) {
  return { yaw: dx * (coarse ? Math.max(0.0031, Math.PI / Math.max(1, width)) : 0.0042), pitch: dy * (coarse ? 0.0024 : 0.0035) };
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
