








import { ME } from "../controls.js";

const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const KEYS = ["x", "y", "z", "yaw", "pitch"];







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

    const want = calm || !moving ? 0 : 1;
    ampVel += (w * w * 0.6 * (want - amp) - 2 * w * 0.8 * ampVel) * dt;
    amp = Math.max(0, amp + ampVel * dt);
    bobPrev = bobNow;
    bobNow = calm ? 0 : Math.sin((walked / stride) * TAU) * bob * Math.min(1, amp);
  }

  return {
    eye,

    snap: reset,

    step(frameDt, t) {
      if (!started || Math.hypot(t.x - cur.x, t.z - cur.z) > snapDistance) reset(t);
      const fdt = Math.max(frameDt, 1e-6);
      const moved = Math.hypot(t.x - last[0], t.z - last[2]);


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
