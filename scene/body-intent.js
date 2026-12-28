


const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const BONES = ["spine1", "spine2", "neck", "head", "upperarmL", "forearmL", "handL", "upperarmR", "forearmR", "handR", "fingersL", "thumbL", "fingersR", "thumbR"];

const OWN = new Set(["bow", "raise", "rake", "push", "crank", "trim", "reach", "carry", "play", "sleep", "hold"]);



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
  if (actor.item) hold(out, actor, s, ph);
  if (actor.moving) {
    out.yaw = 0.32 * sn(0.37, 7) ** 3; out.pitch = 0.1; out.head = 0.7; // a glance now and then, eyes on the way ahead
    return out;
  }
  if (OWN.has(pose)) { out.head = 0; return out; }
  const chat = actor.chat;
  if (TAMID[pose]) { TAMID[pose](out, s, actor.since === null || actor.since === undefined ? 9 : s - actor.since, ph); return out; }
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


const TAMID = {

  kneel(o, s) { const c = 0.012 * Math.sin(s * 1.3); o.lean = 0.3; o.pitch = 0.3; o.R = [0.104, -0.42 + c, 0.42]; o.L = [-0.104, -0.42 + c, 0.42]; o.wR = o.wL = 1; },

  examine(o, s) { o.lean = 0.62; o.pitch = 0.4; o.R = [0.02 + 0.14 * Math.sin(s * 0.9), -0.47, 0.3 + 0.05 * Math.sin(s * 1.7)]; o.L = [-0.04 + 0.1 * Math.sin(s * 0.7 + 1), -0.47, 0.32]; o.wR = o.wL = 1; },
  torch(o, s) { o.pitch = 0.12; o.R = [0, -0.18 + 0.01 * Math.sin(s * 1.1), 0.44]; },
  lead(o, s) { o.pitch = 0.2; o.yaw = 0.25 * Math.sin(s * 0.31); o.R = [0.04, -0.44, 0.32]; o.wR = 1; },

  set(o, s, u) {
    const k = smooth(0, 1.4, u) * (1 - smooth(5.2, 7.4, u)), low = (at, x) => (at ? at.map((v, i) => v + ([x, -0.56, 0.42][i] - v) * k) : [x, -0.5, 0.34]);
    o.lean = 0.95 * k; o.pitch = 0.4 * k; o.wR = o.gR ? 1 : k; o.wL = o.gL ? 1 : k; o.R = low(o.gR && o.R, 0.04); o.L = low(o.gL && o.L, -0.04);
  },
  salt(o, s) { o.lean = 0.42; o.pitch = 0.4; o.R = [0.06 + 0.13 * Math.sin(s * 2.1), -0.3 + 0.03 * Math.sin(s * 9), 0.44 + 0.04 * Math.cos(s * 2.1)]; o.L = [-0.1, -0.34, 0.36]; o.wR = o.wL = 1; },

  throw(o, s, u) {
    const back = smooth(0, 0.7, u), go = smooth(0.8, 1.15, u), rest = 1 - smooth(2.2, 3.6, u);
    o.lean = 0.2 * back - 0.1 * go; o.R = [-0.02, -0.4 - 0.08 * back + 0.62 * go, 0.34 - 0.04 * back + 0.24 * go]; o.L = [0.02, o.R[1], o.R[2]]; o.wR = o.wL = rest;
  },

  pour(o, s) { o.lean = 0.42; o.pitch = 0.4; o.R = [0.1, -0.2 + 0.01 * Math.sin(s), 0.64]; o.L = [-0.1, -0.24, 0.62]; o.wR = o.wL = 1; },

  wave(o, s) { const a = Math.sin(s * 3.4); o.R = [-0.12 + 0.22 * a, 0.5 - 0.1 * Math.abs(a), 0.2]; o.L = [0.12 + 0.22 * a, 0.5 - 0.1 * Math.abs(a), 0.2]; o.wR = o.wL = 1; o.pitch = -0.1; },
  trumpet(o) { o.pitch = -0.1; o.R = o.L = [0, 0, 0]; o.wR = o.wL = 1; }, // both hands on the tube (GRIPS.blow)
};


const FIST = { d: [0.1, -0.12, 1], p: [1, 0, 0], c: 1.85, t: 1 }, PALM = { d: [0.4, 0, 1], p: [0, 1, 0], c: 0.5, t: 0 };
const PINCH = { d: [0.05, -1, 0.3], p: [1, 0, 0], c: 0.2, t: 0.9 }; // a slab by its top edge, the fingers outside and the thumb within
const UNDER = { d: [0.6, 0, 0.85], p: [0.3, 0.95, 0], c: 0.45, t: 0.2 }, ROUND = { d: [0.45, 0, 0.9], p: [0.9, 0, -0.45], c: 0.75, t: 0.6 };
const PIPE = { d: [0.25, 0.95, 0.1], p: [0.95, -0.25, 0], c: 1.75, t: 0.9 };

export const GRIPS = {
  "head-leg": { R: { ...PALM, r: 0.068 }, L: { ...FIST, r: 0.016 } }, arms: { R: { ...FIST, r: 0.014 }, L: { ...FIST, r: 0.014 } }, "rump-leg": { R: { ...FIST, r: 0.03 }, L: { ...FIST, r: 0.016 } },
  "breast-neck": { R: { ...PINCH, r: 0.026 }, L: { ...FIST, r: 0.034 } }, flanks: { R: { ...PINCH, r: 0.02 }, L: { ...PINCH, r: 0.02 } },
  inwards: { R: UNDER, L: UNDER }, flour: { R: UNDER, L: UNDER }, cakes: { R: UNDER, L: UNDER }, wine: { R: { ...ROUND, r: 0 }, L: { ...ROUND, r: 0 } }, cup: { R: ROUND, L: ROUND },
  salt: { L: PALM }, torch: { R: { ...FIST, r: 0.018 } }, rope: { R: { ...FIST, r: 0.008 } }, trumpet: { R: { ...FIST, r: 0.008 } }, blow: { R: { ...PIPE, r: 0.008, m: 0.15 }, L: { ...PIPE, r: 0.008, m: 0.3 } },
  cloths: { R: { ...FIST, r: 0.01 }, L: { ...FIST, r: 0.01 } },
};


const VESSELS = { inwards: 0.1, flour: 0.095, cakes: 0.1, wine: 0.066, cup: 0.066 };
function hold(o, actor, s) {
  const c = 0.008 * Math.sin(s * 1.2), item = actor.item, g = GRIPS[actor.pose === "trumpet" ? "blow" : item], v = VESSELS[item];
  if (!g) return;
  o.gR = g.R ?? null; o.gL = g.L ?? null; o.wR = g.R ? 1 : 0; o.wL = g.L ? 1 : 0;
  if (v) { o.R = [0.17 - v, -0.38 + c, 0.36]; o.L = [v - 0.17, -0.38 + c, 0.36]; }
  else if (item === "torch") o.R = [0.02, -0.2, 0.42];
  else if (item === "rope") o.R = [0, -0.48, actor.moving ? 0.1 : 0.26];
  else if (item === "salt") o.L = [-0.06, -0.3 + c, 0.36];
  else { const y = (k) => (k?.p === PINCH.p && k?.d === PINCH.d ? -0.5 : k?.d === PALM.d ? -0.3 : -0.4); o.R = [0.02, y(g.R) + c, 0.32]; o.L = [-0.02, y(g.L) - c, 0.32]; }
}


function gesture(out, s, ph, k) {
  const sn = (f, p) => Math.sin(s * f + ph * p);
  const beat = (f, p) => 0.5 + 0.5 * Math.max(0, sn(f, p)) ** 2;
  const wR = smooth(0.25, 0.55, 0.5 + 0.5 * sn(0.83, 1.7)), wL = smooth(0.5, 0.8, 0.5 + 0.5 * sn(0.67, 2.9));
  const bR = beat(7.2, 1.1), bL = beat(6.1, 2.3);
  out.R = [0.1 + 0.07 * sn(0.7, 5), -0.36 + 0.1 * bR + 0.05 * sn(0.41, 6), 0.27 + 0.06 * bR]; out.wR = wR * k;
  out.L = [-0.1 - 0.07 * sn(0.6, 4), -0.36 + 0.1 * bL + 0.05 * sn(0.37, 8), 0.26 + 0.06 * bL]; out.wL = wL * k;
}
