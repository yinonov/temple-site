// How the visitor's eyes move: a critically damped follower of the walker's true position and heading, a small vertical bob
// tied to the distance walked, and a fixed step so uneven frames do not show as judder. The walker (controls.js) stays the
// truth: collision, sound, notes and tests read `walker.me`; only the camera takes the smoothed `eye`. Pure and
// deterministic: the same inputs at the same frame times give the same eye (no clock, no random).
//
// A second-order follower chasing a visitor who walks at a steady speed always trails them by `2 · speed · tau` — 30 cm at
// a cruise of 2 m/s and a time constant of 75 ms. That trail is invisible while walking, and then shows as the view
// gliding on for 30 cm after the visitor has stopped. The eye therefore leads by exactly that much, taken from the walker's
// own frame-to-frame velocity (see `step`): the smoothing stays, the trail does not.
import { ME } from "../controls.js";

const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const KEYS = ["x", "y", "z", "yaw", "pitch"];

/**
 * `calm` is `prefers-reduced-motion` (no bob, and a shorter follow so the view never trails the visitor's own input).
 * `tau` is the follower's time constant in seconds (about 75 ms); `dt` the fixed step; `maxSteps` bounds the work a
 * long frame can cause (the rest of that frame's time is dropped, a stall never replays). `stride` is the distance covered
 * by one full bob (two steps), so the bob stays locked to the footfalls however fast the visitor walks.
 */
export function createCameraFeel({ calm = false, tau = 0.075, dt = 1 / 120, maxSteps = 12, stride = 1.6, bob = 0.022, snapDistance = 6 } = {}) {
  const tauEff = calm ? Math.min(tau, 0.06) : tau;
  const w = 1 / tauEff; // natural frequency of the critically damped spring
  const leadMax = 2 * ME.run * tauEff; // a step change in the walker's speed must not throw the lead further than a run would
  const cur = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, prev = { ...cur }, vel = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  const eye = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  let acc = 0, started = false, last = null, walked = 0, bobNow = 0, bobPrev = 0, amp = 0, ampVel = 0;
  let lead = { x: 0, y: 0, z: 0 };
  const target = { ...cur };
  const clamp = (v, m) => Math.min(m, Math.max(-m, v));

  function reset(t) {
    for (const k of KEYS) { cur[k] = prev[k] = target[k] = t[k]; vel[k] = 0; eye[k] = t[k]; }
    last = [t.x, t.y, t.z]; acc = 0; walked = 0; bobNow = bobPrev = 0; amp = ampVel = 0; started = true;
    lead = { x: 0, y: 0, z: 0 };
  }

  function fixedStep(moving) {
    for (const k of KEYS) {
      prev[k] = cur[k];
      vel[k] += (w * w * (target[k] - cur[k]) - 2 * w * vel[k]) * dt;
      cur[k] += vel[k] * dt;
    }
    // The bob's strength follows whether the visitor is walking, through the same kind of spring, so it fades rather than cuts.
    const want = calm || !moving ? 0 : 1;
    ampVel += (w * w * 0.6 * (want - amp) - 2 * w * 0.8 * ampVel) * dt;
    amp = Math.max(0, amp + ampVel * dt);
    bobPrev = bobNow;
    bobNow = calm ? 0 : Math.sin((walked / stride) * TAU) * bob * Math.min(1, amp);
  }

  return {
    eye,
    /** Put the eye exactly on `t` (arrival, a placed visitor, the end of a flight). */
    snap: reset,
    /** Advance by `frameDt` seconds toward `t` ({ x, y, z, yaw, pitch }, the walker's own); `eye` is then current. */
    step(frameDt, t) {
      if (!started || Math.hypot(t.x - cur.x, t.z - cur.z) > snapDistance) reset(t);
      const fdt = Math.max(frameDt, 1e-6);
      const moved = Math.hypot(t.x - last[0], t.z - last[2]);
      // The lead: the trail this follower would otherwise have at the speed the walker is actually going. Horizontal only —
      // a doorway is a step, not a run — and bounded, so a long frame cannot throw the eye.
      const vx = (t.x - last[0]) / fdt, vz = (t.z - last[2]) / fdt;
      lead = { x: clamp(vx * 2 * tauEff, leadMax), z: clamp(vz * 2 * tauEff, leadMax) };
      last = [t.x, t.y, t.z];
      walked += moved;
      for (const k of ["x", "y", "z", "pitch"]) target[k] = k === "x" || k === "z" ? t[k] + lead[k] : t[k];
      target.yaw = cur.yaw + wrap(t.yaw - cur.yaw); // the short way round, never a spin across ±π
      const moving = moved / fdt > 0.25;
      acc += Math.min(frameDt, maxSteps * dt);
      while (acc >= dt) { fixedStep(moving); acc -= dt; }
      const a = acc / dt; // the rest of a step: draw between the last two, so an uneven frame does not stutter
      for (const k of KEYS) eye[k] = prev[k] + (cur[k] - prev[k]) * a;
      eye.y += bobPrev + (bobNow - bobPrev) * a;
      return eye;
    },
  };
}
