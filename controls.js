// The visitor's body: walking on the floors of the Mount at eye height, turning and looking, stopped by walls and by
// anything more than a step high. Input comes from keys, mouse, or touch (see main.js).
//
// The pace is calibrated against the size of the place: the Mount is about 300 m across, and at 2 m/s the owner found the
// walk slow (2026-11-10, spec 011). At 3 m/s it is crossed in a hundred seconds and at the hurry in fifty; the hurry is
// Shift on a keyboard and a full push of the stick on touch. The pace is a *state*, not a switch: the
// speed ramps up at `accel` and down at `decel`, so the visitor feels the start and the stop, and `me.speed` — which the
// footfalls, the sound and the camera's bob all read — is that ramped value.
import { floorY, stopsVisitor, zoneOf } from "./world/places.js";

export const EYE = 1.6;
const STEP = 0.6;

/**
 * The visitor's pace and turn, in one place: `cruise`/`run` m/s, `accel`/`decel` m/s², `turn` rad/s, `fov` degrees.
 * The field of view is vertical, so on a portrait phone it gives a narrow horizontal slice whatever the number; 72° is what
 * the phone had before this phase and 62° felt like looking through a tube, while the desktop widens from 62° to 75° so the
 * court reads as a place you stand in. The detail-level switch is decided on a person's size on screen, which the field of
 * view cancels out of, so this number never moves the switch distance. `accel` and `decel` keep the times of the 2 m/s
 * walk (pace in 0.30 s, rest in 0.25 s). `maxMove` is the longest single move in metres: a frame's travel is cut into
 * moves no longer than this, each tested on its own, so a long frame at the hurry cannot step over a wall or a deck edge,
 * and the steepest stair (the fifteen steps, 0.37 m in a quarter metre) stays under the step the visitor can climb.
 */
export const ME = { cruise: 3.0, run: 6.0, accel: 10.05, decel: 12.0, turn: 3.2, maxMove: 0.25, fov: { desktop: 75, phone: 72 } };

/**
 * Whether a touch stick pushed to `magnitude` (0…1 of its travel) hurries: on at 0.9, and once on it stays on down to
 * 0.8, so a thumb resting near the rim does not flicker between the two paces.
 */
export const hurryFromStick = (magnitude, wasHurrying = false) => magnitude >= (wasHurrying ? 0.8 : 0.9);

/**
 * A touch stick's offset, already divided by its radius so the rim is 1.
 * A thumb resting inside `dead` does not creep. Past the dead zone the rim is still full scale,
 * so a full push still hurries.
 */
export function stickAxes(dx, dy, dead = 0.14) {
  const m = Math.hypot(dx, dy);
  if (!(m > dead)) return { x: 0, y: 0, magnitude: 0 };
  const magnitude = Math.min(1, (m - dead) / (1 - dead));
  const s = magnitude / m;
  return { x: dx * s, y: dy * s, magnitude };
}

/** Drag to look, in radians. A coarse pointer is a little slower, so a thumb does not spin the court. */
export function lookDrag(dx, dy, coarse = false) {
  return { yaw: dx * (coarse ? 0.0031 : 0.0042), pitch: dy * (coarse ? 0.0024 : 0.0035) };
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** `gateOpen()` says whether the great gate stands open: the Sanctuary is entered only then (and always left). */
export function createWalker({ x = 0, z = -37.5, yaw = Math.PI / 2, pitch = -0.05 } = {}, { gateOpen = () => true } = {}) {
  const me = { x, z, yaw, pitch, y: floorY(x, z) + EYE, speed: 0 };
  const shut = (nx, nz) => zoneOf(nx, nz) === "heichal" && zoneOf(me.x, me.z) !== "heichal" && !gateOpen();
  const canStand = (nx, nz) => !stopsVisitor(nx, nz) && !shut(nx, nz) && floorY(nx, nz) - floorY(me.x, me.z) <= STEP + 1e-6;
  return {
    me,
    /** Advance by dt seconds. `move` is { forward, right } in −1…1; `run` raises the pace. */
    step(dt, move, run = false) {
      const wants = Math.hypot(move.forward, move.right) > 1e-4;
      const before = me.speed;
      me.speed += clamp((wants ? (run ? ME.run : ME.cruise) : 0) - me.speed, -ME.decel * dt, ME.accel * dt);
      // The trapezoid of the two speeds, so a ramp covers exactly v²/2a: a stop from cruise slides 25 cm, not 27.
      let pace = ((before + me.speed) / 2) * dt;
      // Pressing two keys must not be a diagonal run: the input direction is clamped to unit length, as the stick already is.
      const m = Math.hypot(move.forward, move.right);
      const forward = m > 1 ? move.forward / m : move.forward, right = m > 1 ? move.right / m : move.right;
      const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
      const dx = (fx * forward - fz * right) * pace, dz = (fz * forward + fx * right) * pace;
      const moves = Math.max(1, Math.ceil(Math.hypot(dx, dz) / ME.maxMove)), mx = dx / moves, mz = dz / moves;
      for (let i = 0; (dx || dz) && i < moves; i += 1) {
        if (canStand(me.x + mx, me.z + mz)) { me.x += mx; me.z += mz; continue; }
        // Stopped: come up to what stops them in shorter moves, so the visitor stands at the wall and not a stride short
        // of it, then slide along it with whatever part of the move runs beside it.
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
