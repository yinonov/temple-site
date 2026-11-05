// The visitor's body: walking on the floors of the Mount at eye height, turning and looking, stopped by walls and by
// anything more than a step high. Input comes from keys, mouse, or touch (see main.js).
//
// The pace is calibrated against the size of the place (a court is 135 cubits, about 80 m): at 2 m/s — a brisk walk — it
// crosses the inner court in forty seconds, which reads as deliberate rather than slow. It is a *state*, not a switch: the
// speed ramps up at `accel` and down at `decel`, so the visitor feels the start and the stop, and `me.speed` — which the
// footfalls, the sound and the camera's bob all read — is that ramped value.
import { floorY, blocked, zoneOf } from "./world/places.js";

export const EYE = 1.6;
const STEP = 0.6;

/**
 * The visitor's pace and turn, in one place: `cruise`/`run` m/s, `accel`/`decel` m/s², `turn` rad/s, `fov` degrees.
 * The field of view is vertical, so on a portrait phone it gives a narrow horizontal slice whatever the number; 72° is what
 * the phone had before this phase and 62° felt like looking through a tube, while the desktop widens from 62° to 75° so the
 * court reads as a place you stand in. The detail-level switch is decided on a person's size on screen, which the field of
 * view cancels out of, so this number never moves the switch distance.
 */
export const ME = { cruise: 2.0, run: 3.6, accel: 6.7, decel: 8.0, turn: 3.2, fov: { desktop: 75, phone: 72 } };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** `gateOpen()` says whether the great gate stands open: the Sanctuary is entered only then (and always left). */
export function createWalker({ x = 0, z = -37.5, yaw = Math.PI / 2, pitch = -0.05 } = {}, { gateOpen = () => true } = {}) {
  const me = { x, z, yaw, pitch, y: floorY(x, z) + EYE, speed: 0 };
  const shut = (nx, nz) => zoneOf(nx, nz) === "heichal" && zoneOf(me.x, me.z) !== "heichal" && !gateOpen();
  const canStand = (nx, nz) => !blocked(nx, nz) && !shut(nx, nz) && floorY(nx, nz) - floorY(me.x, me.z) <= STEP;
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
      if (dx || dz) {
        if (canStand(me.x + dx, me.z + dz)) { me.x += dx; me.z += dz; }
        else if (canStand(me.x + dx, me.z)) me.x += dx; // slide along walls
        else if (canStand(me.x, me.z + dz)) me.z += dz;
      }
      const target = floorY(me.x, me.z) + EYE; // the head-bob belongs to the camera (scene/camera-feel.js), not to where the visitor stands
      me.y += (target - me.y) * Math.min(1, dt * 10);
    },
    look(dYaw, dPitch) {
      me.yaw += dYaw;
      me.pitch = Math.max(-1.2, Math.min(1.2, me.pitch + dPitch));
    },
    place(nx, nz, nyaw = me.yaw) { me.x = nx; me.z = nz; me.yaw = nyaw; me.y = floorY(nx, nz) + EYE; },
  };
}
