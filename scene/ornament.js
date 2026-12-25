




import * as THREE from "three";

const { PI, sin, cos, hypot, min, max, abs, floor } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const c = min(1, max(0, t)); return c * c * (3 - 2 * c); };


export class Relief {
  constructor() { this.pos = []; this.col = []; this.idx = []; }

  grid(at, nu, nv, flip = false, wrap = false) {
    const b = this.pos.length / 3, w = wrap ? nu : nu + 1;
    for (let j = 0; j <= nv; j += 1) for (let i = 0; i < w; i += 1) {
      const [x, y, z, s = 1] = at(i / nu, j / nv);
      const k = min(1, max(0.24, s));
      this.pos.push(x, y, z); this.col.push(k, k, k);
    }
    for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) {
      const a = b + j * w + i, c = b + j * w + ((i + 1) % w || (wrap ? 0 : i + 1)), d = a + w, e = c + w;
      if (flip) this.idx.push(a, d, c, c, d, e); else this.idx.push(a, c, d, c, e, d);
    }
    return this;
  }

  quad(a, b, c, d, s = 1) {
    const n = this.pos.length / 3, k = Array.isArray(s) ? s : [s, s, s, s];
    [a, b, c, d].forEach((p, i) => { this.pos.push(...p); this.col.push(k[i], k[i], k[i]); });
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return this;
  }
  box(x0, x1, y0, y1, z0, z1, s = 1, under = s) {
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [under, under, s, s]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [under, under, s, s]);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [under, under, s, s]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [under, under, s, s]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], s);
    return this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], under);
  }

  tube(at, r, segs, sides, shade = () => 1) {
    const P = [], T = [];
    for (let i = 0; i <= segs; i += 1) P.push(new THREE.Vector3(...at(i / segs)));
    for (let i = 0; i <= segs; i += 1) T.push(new THREE.Vector3().subVectors(P[min(segs, i + 1)], P[max(0, i - 1)]).normalize());
    let n = abs(T[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const N = T.map((t) => { n = n.clone().addScaledVector(t, -n.dot(t)).normalize(); return n; }), B = T.map((t, i) => new THREE.Vector3().crossVectors(t, N[i]));
    return this.grid((u, v) => {
      const i = Math.round(v * segs), a = -u * 2 * PI, k = i === 0 || i === segs ? 0.001 : r(v);
      const x = cos(a) * k, y = sin(a) * k, p = P[i];
      return [p.x + N[i].x * x + B[i].x * y, p.y + N[i].y * x + B[i].y * y, p.z + N[i].z * x + B[i].z * y, shade(v, a)];
    }, sides, segs, true, true);
  }
  geometry(place = null) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((this.pos.length / 3) * 2), 2));
    g.setIndex(this.idx);
    if (place) g.applyMatrix4(place);
    g.computeVertexNormals();
    return g;
  }
}





function acanthus(R, on, s0, y0, w, h, curl, [nu, nv]) {
  R.grid((u, v) => {
    const x = 2 * u - 1, lobe = abs(sin(v * PI * 3.5));
    const half = (w / 2) * (0.74 + 0.26 * sin(PI * min(1, v * 1.15))) * (1 - 0.2 * (1 - lobe)) * (v > 0.86 ? mix(1, 0.42, (v - 0.86) / 0.14) : 1);
    const over = smooth((v - 0.62) / 0.38); // the tip leaves the bell and turns down
    const y = y0 + h * (v < 0.82 ? v * 1.12 : 0.918 + 0.082 * sin(((v - 0.82) / 0.18) * PI) - 0.14 * smooth((v - 0.88) / 0.12));
    const rib = 0.5 + 0.5 * cos(x * PI * 4);
    const out = 0.05 * h + 0.05 * h * rib * (1 - abs(x) * 0.4) + 0.07 * h * (1 - x * x) + curl * over;
    return [...on(s0 + x * half, y, out), min(1, 0.36 + 0.34 * rib + 0.42 * over + 0.12 * v)];
  }, nu, nv);
}


function scroll(R, c, e1, e2, r0, turns, a0, cord, segs, sides, dir = 1) {
  R.tube((t) => {
    const a = a0 + dir * t * turns * 2 * PI, r = r0 * (1 - 0.86 * t ** 0.85);
    return c.map((p, i) => p + e1[i] * cos(a) * r + e2[i] * sin(a) * r);
  }, (t) => cord * (1 - 0.45 * t), segs, sides, (t) => 0.62 + 0.38 * (1 - t));
}

const DETAIL = { high: { leaf: [12, 9], scroll: [26, 6], bell: 20 }, low: { leaf: [6, 5], scroll: [12, 4], bell: 10 } };





export function halfCapital({ r, h, axis = 0, lod = "high" }) {
  const D = DETAIL[lod], R = new Relief(), bell = (y) => r * (0.94 + 0.13 * smooth(y / (h * 0.86)) ** 1.6);
  const on = (s, y, out) => { const k = bell(y) + out, a = s / r; return [axis + cos(a) * k, y, -sin(a) * k]; };
  R.grid((u, v) => [...on((u - 0.5) * PI * r * 1.12, v * h * 0.88, 0), 0.34 + 0.2 * v], D.bell, 4);
  for (const [y, k, t] of [[-0.02 * h, 1.03, 0.045 * h], [0.055 * h, 1.0, 0.022 * h]]) R.grid((u, v) => { const a = (u - 0.5) * PI * 1.12, b = v * 2 * PI, q = r * k + cos(b) * t; return [axis + cos(a) * q, y + sin(b) * t, -sin(a) * q, 0.7 + 0.3 * sin(b)]; }, D.bell, 8);
  const step = (PI * r) / 4;
  for (const i of [-1.5, -0.5, 0.5, 1.5]) acanthus(R, on, i * step, 0.06 * h, step * 1.12, 0.37 * h, 0.13 * h, D.leaf);
  for (const i of [-2, -1, 0, 1, 2]) acanthus(R, on, i * step, 0.1 * h, step * 1.05, 0.6 * h, 0.19 * h, D.leaf);
  const [ns, nt] = D.scroll, corner = r * 1.66, q = Math.SQRT1_2;
  for (const s of [-1, 1]) {

    const dir = [q, 0, s * q], c = [axis + dir[0] * corner, 0.745 * h, dir[2] * corner];
    scroll(R, c, dir, [0, 1, 0], 0.125 * h, 1.6, PI / 2, 0.036 * h, ns, nt, -1);
    R.tube((t) => { const k = mix(r * 1.04, corner, t ** 1.8); return [axis + dir[0] * k, mix(0.42, 0.868, sin((t * PI) / 2)) * h, dir[2] * k]; }, (t) => 0.036 * h * (0.7 + 0.3 * t), 8, nt, () => 0.8);
    if (lod === "high") scroll(R, [axis + r * 1.075, 0.76 * h, s * 0.2 * r], [0, 0, s], [0, 1, 0], 0.075 * h, 1.4, 0, 0.022 * h, 16, 5, 1); // the two inner curls, meeting under the flower
  }
  abacus(R, { x0: 0, out: axis + 1.4 * r, half: 1.4 * r, y0: 0.87 * h, y1: h, sag: 0.24 * r, lod });
  flower(R, [axis + r * 1.2, 0.93 * h, 0], 0.085 * h, lod);
  return R.geometry();
}


function abacus(R, { x0, out, half, y0, y1, sag, lod }) {
  const n = lod === "high" ? 14 : 6, ym = mix(y0, y1, 0.5);
  const front = (z, k) => { const t = z / half; return out * k - sag * (1 - t * t); };
  const rows = [[y0, 0.86, 0.5], [mix(y0, ym, 0.6), 0.9, 0.6], [ym, 1, 0.8], [ym, 1.03, 1], [y1, 1.03, 1]];
  for (let i = 0; i < rows.length - 1; i += 1) {
    const [ya, ka, sa] = rows[i], [yb, kb, sb] = rows[i + 1];
    R.grid((u, v) => { const z = (0.5 - u) * 2 * half * mix(ka, kb, v), k = mix(ka, kb, v); return [front(z / k, k), mix(ya, yb, v), z, mix(sa, sb, v)]; }, n, 1);
    for (const s of [-1, 1]) {
      const za = s * half * ka, zb = s * half * kb, fa = front(s * half, ka), fb = front(s * half, kb);
      const f = [[x0, ya, za], [fa, ya, za], [fb, yb, zb], [x0, yb, zb]];
      if (s < 0) f.reverse();
      R.quad(...f, s < 0 ? [sb, sb, sa, sa] : [sa, sa, sb, sb]);
    }
  }
  R.grid((u, v) => { const z = (0.5 - u) * 2 * half * 0.86; return [mix(front(z / 0.86, 0.86), x0, v), y0, z, 0.35]; }, n, 1, true);
  R.grid((u, v) => { const z = (0.5 - u) * 2 * half * 1.03; return [mix(front(z / 1.03, 1.03), x0, v), y1, z, 1]; }, n, 1);
}


export function flower(R, [x, y, z], r, lod = "high") {
  const hi = lod === "high", n = hi ? 24 : 12;
  R.grid((u, v) => { const a = u * 2 * PI, p = abs(cos(a * 3)), k = v * r * (0.7 + 0.3 * p); return [x + r * 0.32 * sin(v * PI) * (0.35 + 0.65 * p), y + sin(a) * k, z + cos(a) * k, 0.42 + 0.58 * p * v]; }, n, hi ? 2 : 1, false, true);
  R.grid((u, v) => { const a = u * 2 * PI, b = (v * PI) / 2, k = sin(b) * r * 0.3; return [x + r * 0.2 + cos(b) * r * 0.3, y + sin(a) * k, z + cos(a) * k, mix(1, 0.6, v)]; }, hi ? 7 : 5, hi ? 2 : 1, false, true);
}


export function halfBase({ r, h, axis = 0, out, half, under = 0, lod = "high" }) {
  const R = new Relief(), n = lod === "high" ? 28 : 12;
  R.box(0, out, -under, 0.3 * h, -half, half); // `under`: how far the plinth goes on down, to stand on what is below it
  const reach = out - axis - 0.01, P = []; // [radius, height, shade] up the profile
  const round = (y, k, t) => { for (let i = 0; i <= 6; i += 1) { const b = -PI / 2 + (i / 6) * PI; P.push([k - t + cos(b) * t, y + sin(b) * t, 0.62 + 0.38 * smooth((sin(b) + 1) / 1.4)]); } };
  round(0.44 * h, reach, 0.14 * h);
  P.push([mix(r, reach, 0.42), 0.6 * h, 0.6], [mix(r, reach, 0.22), 0.67 * h, 0.5], [mix(r, reach, 0.4), 0.745 * h, 0.62]);
  round(0.825 * h, mix(r, reach, 0.62), 0.07 * h);
  P.push([r + 0.04 * h, 0.91 * h, 0.8], [r, h, 1]);
  const m = P.length - 1;
  R.grid((u, v) => { const [k, y, s] = P[Math.round(v * m)], a = (u - 0.5) * PI * 1.16; return [axis + cos(a) * k, y, -sin(a) * k, s]; }, n, m);
  return layUv(R.geometry(), 4.8);
}


function layUv(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 1) { const up = abs(n.getY(i)) > 0.7; uv.setXY(i, (up || abs(n.getX(i)) > abs(n.getZ(i)) ? p.getZ(i) : p.getX(i)) / tile, (up ? p.getX(i) : p.getY(i)) / tile); }
  return g;
}


export function halfShaft({ r0, r1, h, axis = 0, drum = 4.5, tile = 4.8, lod = "high" }) {
  const n = lod === "high" ? 24 : 12, rings = max(6, Math.round(h / drum)), R = new Relief(), ys = [];
  for (let i = 0; i <= rings; i += 1) { const y = (i / rings) * h; if (i > 0 && i < rings) ys.push([y - 0.035, 0], [y, 0.022], [y + 0.035, 0]); else ys.push([y, 0]); }
  const m = ys.length - 1;
  R.grid((u, v) => {
    const [y, cut] = ys[Math.round(v * m)], t = y / h, k = mix(r0, r1, t * t * 0.45 + t * 0.55) - cut, a = (u - 0.5) * PI * 1.16;
    return [axis + cos(a) * k, y, -sin(a) * k, cut ? 0.6 : 1];
  }, n, m);
  const g = R.geometry(), uv = g.attributes.uv, w = n + 1;
  for (let j = 0; j <= m; j += 1) for (let i = 0; i <= n; i += 1) uv.setXY(j * w + i, ((i / n) * PI * 1.16 * r0) / tile, ys[j][0] / tile);
  return g;
}


export const vineLeaf = ({ size = 1, lod = "high" } = {}) => leafRelief(size, lod).geometry();

const EDGE = {
  high: [[0, 0.62], [0.17, 0.47], [0.25, 0.47], [0.42, 0.31], [0.62, 0.46], [0.72, 0.47], [0.87, 0.6], [1, 0.46], [1.14, 0.45], [1.36, 0.3], [1.62, 0.42], [1.88, 0.52], [2.1, 0.4], [2.4, 0.42], [2.76, 0.3], [PI, 0.07]],
  low: [[0, 0.62], [0.42, 0.33], [0.87, 0.6], [1.36, 0.32], [1.88, 0.5], [2.5, 0.38], [PI, 0.07]],
};
function leafRelief(size, lod) {
  const half = EDGE[lod], R = new Relief(), m = half.length - 1, n = 2 * m;
  R.grid((u, v) => {
    const i = Math.round(u * n) - m, [d, k] = half[abs(i)], a = i < 0 ? -d : d, vein = (k / 0.62) ** 2;
    return [size * (0.22 * v * (1 - v) + 0.05 * vein * v - 0.16 * v * v), -0.3 * size - cos(a) * k * v * size, sin(a) * k * v * size, 0.42 + 0.2 * v + 0.42 * vein * v];
  }, n, 2);
  R.tube((t) => [0.03 * size * sin(t * PI), -0.3 * size * t, 0], () => 0.014 * size, 2, 3, () => 0.8); // its stalk, to the cane
  return R;
}


export function grapeCluster({ lod = "high" } = {}) {
  const R = new Relief(), rows = lod === "high" ? 10 : 7, [bu, bv] = lod === "high" ? [6, 4] : [4, 3], b = lod === "high" ? 0.068 : 0.09;
  R.tube((t) => [0.012 * sin(t * 5), -0.1 * t, 0], () => 0.014, 4, 4);
  for (let j = 0; j < rows; j += 1) {
    const t = j / (rows - 1), y = -0.1 - t * 0.84, ring = 0.185 * (j === 0 ? 0.62 : 1) * (1 - 0.92 * t ** 1.5), n = max(1, Math.round((2 * PI * ring) / (b * 1.75)));
    for (let i = 0; i < n; i += 1) {
      const a = ((i + (j % 2) * 0.5) / n) * 2 * PI + j * 0.37, k = ring * (1 + 0.1 * sin(i * 7.3 + j * 3.1)), c = [cos(a) * k, y + 0.012 * sin(i * 5.1 + j), sin(a) * k];
      R.grid((u, v) => { const p = u * 2 * PI, q = v * PI, s = sin(q) * b, d = [cos(p) * s, cos(q) * b * 1.08, sin(p) * s]; return [c[0] + d[0], c[1] + d[1], c[2] + d[2], min(1, 0.52 + 0.44 * ((d[0] * cos(a) + d[2] * sin(a)) / b) + 0.24 * cos(q))]; }, bu, bv, false, true);
    }
  }
  return R.geometry();
}





export function friezeScroll({ p = 2.4, h = 1.2, lod = "high" } = {}) {
  const R = new Relief(), hi = lod === "high", A = h * 0.3, cord = h * 0.052;
  R.tube((t) => [cord * 0.7, -A * cos(t * 2 * PI), (t - 0.5) * p], () => cord, hi ? 24 : 12, hi ? 5 : 3, (t, a) => 0.74 + 0.26 * sin(a + 1));

  scroll(R, [cord * 0.8, -0.05 * h, 0], [0, 0, 1], [0, 1, 0], p * 0.24, 1.5, PI, cord * 0.85, hi ? 20 : 12, hi ? 5 : 3);
  scroll(R, [cord * 0.8, 0.05 * h, -0.5 * p], [0, 0, 1], [0, 1, 0], p * 0.24, 1.5, 0, cord * 0.85, hi ? 20 : 12, hi ? 5 : 3);
  R.add(leafRelief(h * 0.36, "low"), cord * 1.6, 0.09 * h, 0);
  for (let j = 0; j < 4; j += 1) for (let i = 0; i <= 3 - j; i += 1) { // a small cluster: ten berries in a triangle
    const b = h * 0.05, y = 0.17 * h - j * b * 1.7, z = -0.5 * p + (i - (3 - j) / 2) * b * 1.9;
    R.grid((u, v) => { const a = u * 2 * PI, q = (v * PI) / 2, r = sin(q) * b; return [cord + cos(q) * b * 1.5, y + sin(a) * r, z + cos(a) * r, mix(1, 0.45, v)]; }, hi ? 6 : 5, hi ? 2 : 1, false, true);
  }
  return R.geometry();
}






export function doorLeaf({ w, h, t = 0.18, rows = 5, cols = 2, rail = 0.2, faces = [1], ring = 0, lod = "high" }) {
  const R = new Relief(), ch = (h - rail) / rows, cw = (w - rail) / cols, hi = lod === "high", x = t / 2;
  const sunk = 0.05, side = (f, a) => (f < 0 ? a.slice().reverse() : a);
  const Q = (f, a, s) => R.quad(...side(f, a), Array.isArray(s) ? side(f, s) : s);

  R.quad([-x, h, w / 2], [x, h, w / 2], [x, h, -w / 2], [-x, h, -w / 2]).quad([-x, 0, -w / 2], [x, 0, -w / 2], [x, 0, w / 2], [-x, 0, w / 2], 0.6);
  R.quad([-x, 0, w / 2], [x, 0, w / 2], [x, h, w / 2], [-x, h, w / 2]).quad([x, 0, -w / 2], [-x, 0, -w / 2], [-x, h, -w / 2], [x, h, -w / 2]);
  for (const f of [-1, 1]) if (!faces.includes(f)) Q(f, [[f * x, 0, w / 2], [f * x, 0, -w / 2], [f * x, h, -w / 2], [f * x, h, w / 2]], 0.9);

  const slope = (f, a, xa, b, xb, sa, sb) => {
    const A = [[f * xa, a[2], a[1]], [f * xa, a[2], a[0]], [f * xa, a[3], a[0]], [f * xa, a[3], a[1]]], B = [[f * xb, b[2], b[1]], [f * xb, b[2], b[0]], [f * xb, b[3], b[0]], [f * xb, b[3], b[1]]];
    for (let i = 0; i < 4; i += 1) { const j = (i + 1) % 4; Q(f, [A[i], A[j], B[j], B[i]], [sa, sa, sb, sb]); }
  };
  const inset = (r, d) => [r[0] + d, r[1] - d, r[2] + d, r[3] - d];
  for (const f of faces) {
    for (let k = 0; k < rows; k += 1) for (let j = 0; j < cols; j += 1) {
      const z0 = -w / 2 + rail / 2 + j * cw, y0 = rail / 2 + k * ch;
      const cell = [z0 - (j === 0 ? rail / 2 : 0), z0 + cw + (j === cols - 1 ? rail / 2 : 0), y0 - (k === 0 ? rail / 2 : 0), y0 + ch + (k === rows - 1 ? rail / 2 : 0)];
      const open = inset([z0, z0 + cw, y0, y0 + ch], rail / 2), field = inset(open, 0.06), foot = inset(field, 0.07), top = inset(foot, min(cw, ch) * 0.13);
      slope(f, cell, x, open, x, 1, 0.98); // the rails and stiles
      slope(f, open, x, field, x - sunk, 0.9, 0.5); // down into the sunk field
      slope(f, field, x - sunk, foot, x - sunk, 0.42, 0.4);
      slope(f, foot, x - sunk, top, x + 0.03, 0.55, 1); // up the raised panel
      Q(f, [[f * (x + 0.03), top[2], top[1]], [f * (x + 0.03), top[2], top[0]], [f * (x + 0.03), top[3], top[0]], [f * (x + 0.03), top[3], top[1]]], 0.94);
      const F = new Relief(); flower(F, [0, 0, 0], min(top[1] - top[0], top[3] - top[2]) * 0.38, lod);
      for (let i = 0; i < F.pos.length; i += 3) F.pos[i] *= 0.45; // beaten low: a visitor walks past an open leaf
      R.add(F, f * (x + 0.031), (top[2] + top[3]) / 2, (top[0] + top[1]) / 2, f < 0);
    }
    for (let k = 0; k <= rows; k += 1) for (let j = 0; j <= cols; j += 1) {
      const y = rail / 2 + k * ch, z = -w / 2 + rail / 2 + j * cw;
      R.grid((u, v) => { const a = u * 2 * PI * f, b = (v * PI) / 2, r = sin(b) * rail * 0.34; return [f * (x + cos(b) * rail * 0.26), y + sin(a) * r, z + cos(a) * r, mix(1, 0.55, v ** 3)]; }, hi ? 8 : 5, hi ? 2 : 1, false, true);
    }
    if (ring) {
      const y = 1.35, z = ring * (w / 2 - rail * 0.5);
      R.tube((s) => [f * (x + 0.05 + 0.02 * sin(s * PI)), y - 0.17 + 0.15 * cos(s * 2 * PI), z + 0.13 * sin(s * 2 * PI)], () => 0.022, hi ? 20 : 10, 6, () => 0.95);
      R.grid((u, v) => { const a = u * 2 * PI * f, b = (v * PI) / 2, r = sin(b) * 0.09; return [f * (x + cos(b) * 0.09), y + sin(a) * r, z + cos(a) * r, mix(1, 0.55, v ** 3)]; }, 10, 3, false, true);
    }
  }
  return R.geometry();
}


Relief.prototype.add = function add(other, x = 0, y = 0, z = 0, back = false) {
  const b = this.pos.length / 3, s = back ? -1 : 1;
  for (let i = 0; i < other.pos.length; i += 3) this.pos.push(x + s * other.pos[i], y + other.pos[i + 1], z + s * other.pos[i + 2]);
  this.col.push(...other.col);
  for (const i of other.idx) this.idx.push(b + i);
  return this;
};


export const FRAME = [[0, 0, 0.5], [0, 0.1, 0.85], [0.03, 0.13, 1], [0.27, 0.13, 0.92], [0.27, 0.19, 0.55], [0.3, 0.21, 1], [0.6, 0.21, 0.92], [0.6, 0.27, 0.5], [0.63, 0.3, 1], [0.7, 0.32, 1], [0.76, 0.3, 0.8], [0.8, 0.36, 0.5], [0.9, 0.43, 0.95], [0.97, 0.45, 1], [1, 0.43, 0.9], [1, 0, 0.6]];





export function gateFrame({ half, y1, w, proud = w, studs = 0, head = false, lod = "high" }) {
  const R = new Relief(), at = ([o, k]) => { const z = half + o * w, y = y1 + o * w; return [[k * proud, 0, -z], [k * proud, y, -z], [k * proud, y, z], [k * proud, 0, z]]; };
  for (let i = 0; i < FRAME.length - 1; i += 1) {
    const a = at(FRAME[i]), b = at(FRAME[i + 1]), sa = FRAME[i][2], sb = FRAME[i + 1][2];

    for (let k = head ? 1 : 0; k < (head ? 2 : 3); k += 1) R.quad(b[k], b[k + 1], a[k + 1], a[k], [sb, sb, sa, sa]);
  }
  if (head) for (const s of [0, 1]) { // a head alone, over leaves that stand open beside the opening: close its two ends
    const P = FRAME.map((f) => at(f)[1 + s]), c = at([0, 0])[1 + s];
    for (let i = 0; i < P.length - 1; i += 1) { const q = [c, P[i], P[i + 1], P[i + 1]]; if (!s) q.reverse(); R.quad(...q, 0.7); }
  }
  if (studs) {
    const F = new Relief(), o = half + 0.45 * w, n = Math.max(2, Math.round(y1 / studs)), m = Math.max(1, Math.round((2 * o) / studs));
    flower(F, [0, 0, 0], w * 0.13, lod);
    if (!head) for (const z of [-o, o]) for (let i = 0; i < n; i += 1) R.add(F, 0.21 * proud, ((i + 0.5) / n) * y1, z);
    for (let i = 0; i <= m; i += 1) R.add(F, 0.21 * proud, y1 + 0.45 * w, -o + (i / m) * 2 * o);
  }
  return R.geometry();
}





export function carvedBeam({ len, h, out, lod = "high" }) {
  const R = new Relief(), L = len / 2, lip = h * 0.17, back = -0.1, F = new Relief();
  flower(F, [0, 0, 0], h * 0.27, lod);
  R.box(back, out, 0, lip, -L, L, 1, 0.6).box(back, out + 0.05, h - lip, h, -L, L, 1, 0.45).box(back, out - 0.07, lip, h - lip, -L + 0.07, L - 0.07, 0.62);
  const n = Math.round((len - 0.1) / (h * 0.95)), cell = (len - 0.1) / n, bar = h * 0.09;
  for (let i = 0; i <= n; i += 1) { const z = -L + 0.05 + i * cell; R.box(out - 0.08, out - 0.015, lip, h - lip, max(-L + 0.02, z - bar), min(L - 0.02, z + bar), 0.95); }
  for (let i = 0; i < n; i += 1) R.add(F, out - 0.075, h / 2, -L + 0.05 + (i + 0.5) * cell);
  return R.geometry();
}


export function scallop({ r, depth = 0.4, ribs = 11, lod = "high" }) {
  const R = new Relief(), n = ribs * (lod === "high" ? 6 : 4);
  R.grid((u, v) => {
    const a = PI * u, k = v * r * (1 - 0.045 * (0.5 + 0.5 * cos(u * ribs * 2 * PI))), rib = 0.5 - 0.5 * cos(u * ribs * 2 * PI);
    return [0.03 + depth * (1 - v) ** 2 * 0.35 + 0.16 * rib * v ** 0.7, sin(a) * k, cos(a) * k, 0.38 + 0.6 * rib];
  }, n, 6);
  R.grid((u, v) => { const a = PI * u, b = (v * PI) / 2, k = sin(b) * r * 0.16; return [0.12 + cos(b) * r * 0.1, sin(a) * k, cos(a) * k, 1 - 0.4 * v]; }, 12, 4);
  return R.geometry();
}


export function pilasterCapital({ w, h, out, lod = "high" }) {
  const D = DETAIL[lod], R = new Relief(), on = (s, y, k) => [out + k, y, -s];
  R.box(0, out + 0.02, 0, 0.88 * h, -w / 2, w / 2, 0.45).box(0, out + 0.06, -0.03 * h, 0.05 * h, -w / 2 - 0.05, w / 2 + 0.05, 1, 0.6);
  for (const i of [-1, 0, 1]) acanthus(R, on, (i * w) / 3, 0.06 * h, w * 0.36, 0.36 * h, 0.1 * h, D.leaf);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) acanthus(R, on, (i * w) / 3.4, 0.1 * h, w * 0.33, 0.58 * h, 0.14 * h, D.leaf);
  for (const s of [-1, 1]) scroll(R, [out + 0.12, 0.74 * h, s * w * 0.46], [0, 0, s], [0, 1, 0], 0.12 * h, 1.5, PI / 2, 0.035 * h, D.scroll[0], D.scroll[1], -1);
  R.box(0, out + 0.2, 0.87 * h, 0.94 * h, -w * 0.6, w * 0.6, 0.85, 0.5).box(0, out + 0.25, 0.94 * h, h, -w * 0.65, w * 0.65, 1, 0.6);
  const F = new Relief(); flower(F, [0, 0, 0], 0.08 * h, lod); R.add(F, out + 0.2, 0.91 * h, 0);
  return R.geometry();
}
