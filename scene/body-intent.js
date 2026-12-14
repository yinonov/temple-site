


const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const BONES = ["spine1", "spine2", "neck", "head", "upperarmL", "forearmL", "handL", "upperarmR", "forearmR", "handR"];

const OWN = new Set(["bow", "raise", "rake", "push", "crank", "trim", "reach", "carry", "play", "sleep", "hold"]);

/** Head `yaw`/`pitch` (radians from heading `h`, down +), hand targets `R`/`L` (metres from the shoulder) and weights `wR`/`wL`,
 * upper-back `lean`. `s` seconds, `ph` the person's phase, `focus` the speaker a listener watches or null. */
export function bodyIntent(actor, s, ph, focus, h) {
  const out = bodyRaw(actor, s, ph, focus);
  if (out.look) {
    const [x, y, z] = actor.pos, dx = out.look[0] - x, dz = out.look[2] - z;
    let rel = wrap(Math.atan2(dx, dz) - h);
    if (Math.abs(rel) > 1.9) rel = Math.sign(rel) * 0.5; // behind them: a glance over the shoulder at most
    out.yaw += rel; out.pitch += Math.atan2(y + 1.6 - out.look[1], Math.hypot(dx, dz) + 0.01) * 0.8;
  }
  out.yaw = clamp(out.yaw, -1.15, 1.15) * out.head; out.pitch = clamp(out.pitch, -0.45, 0.6) * out.head;
  return out;
}
function bodyRaw(actor, s, ph, focus) {
  const out = { look: null, yaw: 0, pitch: 0, R: null, L: null, wR: 0, wL: 0, lean: 0, head: 1 };
  const pose = actor.pose, sn = (f, p) => Math.sin(s * f + ph * p);
  if (actor.moving) {
    out.yaw = 0.32 * sn(0.37, 7) ** 3; out.pitch = 0.1; out.head = 0.7; // a glance now and then, eyes on the way ahead
    return out;
  }
  if (OWN.has(pose)) { out.head = 0; return out; }
  const chat = actor.chat;
  if (pose === "wash") {

    const c = 0.05 * Math.sin(s * 5.5 + ph), d = 0.04 * Math.cos(s * 5.5 + ph);
    out.lean = 0.35; out.pitch = 0.35;
    out.R = [0.14 + c, -0.46 + d, 0.3]; out.L = [-0.14 + c, -0.46 - d, 0.3]; out.wR = out.wL = 1;
    return out;
  }
  if (pose === "point") {
    const sway = 0.04 * sn(0.6, 3);
    out.R = [0.02 + sway, 0.12, 0.55]; out.wR = 1; out.pitch = -0.12; out.yaw = 0.08 * sn(0.4, 5);
    return out;
  }
  if (chat) {
    out.look = chat.talk ? [chat.c[0], 1.55, chat.c[1]] : focus ?? [chat.c[0], 1.55, chat.c[1]];
    if (chat.talk) {
      out.yaw = 0.55 * sn(0.45, 3); // the speaker looks round the ring
      gesture(out, s, ph, 1);
    } else {
      out.pitch = 0.16 * Math.max(0, sn(2.1, 11)) ** 6 * (0.5 + 0.5 * sn(0.27, 2)); // a nod now and then
      out.yaw = 0.12 * sn(0.21, 4);
    }
    if (pose === "ask") gesture(out, s * 0.6, ph + 2, 0.8);
    return out;
  }
  if (pose === "ask") { gesture(out, s * 0.6, ph, 0.8); out.yaw = 0.2 * sn(0.3, 2); return out; }
  out.yaw = 0.75 * sn(0.19, 3) ** 3 + 0.22 * sn(0.53, 5);
  out.pitch = 0.07 * sn(0.17, 9) - 0.02;
  return out;
}


function gesture(out, s, ph, k) {
  const sn = (f, p) => Math.sin(s * f + ph * p);
  const beat = (f, p) => 0.5 + 0.5 * Math.max(0, sn(f, p)) ** 2;
  const wR = smooth(0.25, 0.55, 0.5 + 0.5 * sn(0.83, 1.7)), wL = smooth(0.5, 0.8, 0.5 + 0.5 * sn(0.67, 2.9));
  const bR = beat(7.2, 1.1), bL = beat(6.1, 2.3);
  out.R = [0.1 + 0.07 * sn(0.7, 5), -0.36 + 0.1 * bR + 0.05 * sn(0.41, 6), 0.27 + 0.06 * bR]; out.wR = wR * k;
  out.L = [-0.1 - 0.07 * sn(0.6, 4), -0.36 + 0.1 * bL + 0.05 * sn(0.37, 8), 0.26 + 0.06 * bL]; out.wL = wL * k;
}
