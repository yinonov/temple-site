




import * as THREE from "three";
import { meshLoader } from "./textures.js";
import { contactPatch } from "./kit.js";

const URL_ = new URL("../assets/props/lamb/lamb.glb", import.meta.url).href;

const STRIDE = 0.69, DUTY = 0.58, SPEED = 1.15;

const FAR = 9;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };


function curls() {
  const n = 256, g = 13, data = new Uint8Array(n * n * 4), at = [];
  const r = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < g * g; i += 1) at.push([r(i, 1), r(i, 2), r(i, 3) * 6.283, r(i, 4) < 0.5 ? 1 : -1]);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const u = (x / n) * g, v = (y / n) * g, cx = Math.floor(u), cy = Math.floor(v);
    let best = 9, h = 0;
    for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) {
      const c = at[((cy + j + g) % g) * g + ((cx + i + g) % g)], dx = cx + i + c[0] - u, dy = cy + j + c[1] - v, d = Math.hypot(dx, dy);
      if (d < best) { best = d; h = 0.5 + 0.5 * Math.sin(Math.atan2(dy, dx) * c[3] + d * 17 + c[2]); }
    }
    const k = (y * n + x) * 4, e = clamp(1 - best * 1.05);
    data[k] = 255 * clamp(0.62 * e ** 0.7 + 0.38 * h * (0.35 + 0.65 * e)); data[k + 1] = data[k + 2] = data[k]; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}


function woolMaterial(map, shell = 0, shells = 1) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uWool = { value: map };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt; varying vec3 vOn;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvAt = position; vOn = normal;${shell ? `\ntransformed += normal * ${(0.0115 * shell / shells).toFixed(5)} * step(0.5, color.a);` : ""}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uWool; varying vec3 vAt; varying vec3 vOn;
float curl() { vec3 w = pow(abs(vOn), vec3(4.0)); w /= w.x + w.y + w.z; vec3 p = vAt * 5.6;
  return texture2D(uWool, p.zy).r * w.x + texture2D(uWool, p.xz).r * w.y + texture2D(uWool, p.xy).r * w.z; }`)
      .replace("#include <color_fragment>", `diffuseColor.rgb *= vColor.rgb; float fleece = smoothstep(0.35, 0.75, vColor.a), lock_ = curl();
${shell ? `if (vColor.a < 0.6 || lock_ < ${(0.16 + 0.5 * shell / shells).toFixed(3)}) discard;` : ""}
diffuseColor.rgb *= mix(1.0, ${shell ? (0.86 + 0.2 * shell / shells).toFixed(3) : "0.62 + 0.55 * lock_"}, fleece);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
  float hx = dFdx(lock_), hy = dFdy(lock_), far = 1.0 - smoothstep(0.35, 0.9, abs(hx) + abs(hy));
  vec3 grad = sign(det) * (hx * r1 + hy * r2) * 0.0065 * fleece * far; normal = normalize(abs(det) * normal - grad); }`);
  };
  m.customProgramCacheKey = () => `lamb-${shell}-${shells}`;
  return m;
}


function metres(o) {
  const src = o.geometry, g = new THREE.BufferGeometry(), p = src.attributes.position, out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) { out[i * 3] = p.getX(i) * o.scale.x; out[i * 3 + 1] = p.getY(i) * o.scale.y; out[i * 3 + 2] = p.getZ(i) * o.scale.z; }
  g.setAttribute("position", new THREE.BufferAttribute(out, 3));
  for (const k of ["normal", "color", "skinIndex", "skinWeight"]) g.setAttribute(k, src.attributes[k]);
  g.setIndex(src.index);
  return g;
}


export async function loadLamb({ shells = 0, shadows = true } = {}) {
  const gltf = await meshLoader().loadAsync(URL_), group = new THREE.Group(), body = new THREE.Group(), info = gltf.scene.userData.bones;
  group.name = "lamb";
  group.add(body);
  const bones = info.map((b) => { const o = new THREE.Bone(); o.name = b.name; return o; }), by = Object.fromEntries(bones.map((b) => [b.name, b]));
  info.forEach((b, i) => {
    const up = info.find((q) => q.name === b.parent);
    bones[i].position.set(...b.at.map((v, k) => v - (up ? up.at[k] : 0)));
    (up ? by[b.parent] : body).add(bones[i]);
  });
  body.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones), map = curls(), base = woolMaterial(map);
  const make = (geometry, material) => { const m = new THREE.SkinnedMesh(geometry, material); m.frustumCulled = false; m.receiveShadow = true; body.add(m); m.bind(skeleton, new THREE.Matrix4()); return m; };
  const nearG = metres(gltf.scene.getObjectByName("lamb")), near = make(nearG, base), mid = make(metres(gltf.scene.getObjectByName("lamb-mid")), base);
  near.castShadow = mid.castShadow = shadows;
  const fuzz = Array.from({ length: shells }, (_, i) => make(nearG, woolMaterial(map, i + 1, shells)));
  const patch = contactPatch(1.05, 0.012);
  patch.scale.z = 1.5;
  group.add(patch);
  const rest = Object.fromEntries(info.map((b) => [b.name, b.at])), restAt = Object.fromEntries(bones.map((b) => [b.name, b.position.clone()]));


  const ang = (y, z) => Math.atan2(z, y), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const span = (a, b) => { const [, ay, az] = rest[a], [, by_, bz] = rest[b]; return { l: Math.hypot(by_ - ay, bz - az), a: ang(by_ - ay, bz - az) }; };

  function reach(up, low, end, py, pz, y, z, side, parent = 0) {
    const A = span(up, low), B = span(low, end), dy = y - py, dz = z - pz, d = clamp(Math.hypot(dy, dz), Math.abs(A.l - B.l) + 1e-3, A.l + B.l - 1e-4);
    const to = ang(dy, dz), k = Math.acos(clamp((A.l * A.l + d * d - B.l * B.l) / (2 * A.l * d), -1, 1)), first = to + side * k;
    const jy = py + Math.cos(first) * A.l, jz = pz + Math.sin(first) * A.l, turnA = wrap(first - A.a), turnB = wrap(ang(y - jy, z - jz) - B.a);
    by[up].rotation.x = turnA - parent; by[low].rotation.x = turnB - turnA;
    return turnB;
  }

  const hoofAt = (u) => { const p = ((u % 1) + 1) % 1, R = (STRIDE * DUTY) / 2; if (p < DUTY) return [R - (p / DUTY) * 2 * R, 0, p / DUTY]; const s = (p - DUTY) / (1 - DUTY); return [-R + smooth(0, 1, s) * 2 * R, 0.055 * Math.sin(Math.PI * s) ** 0.9, -1]; };

  let walk = 0, drink = 0, last = null;
  return {
    group,

    neck(out) { return by.neck.localToWorld(out.set(0, 0.07, 0.05)); },
    update(actor, seconds, dt, d) {
      const fade = actor.fade ?? 0;
      group.visible = fade < 0.985;
      if (!group.visible) return;
      group.position.set(...actor.pos);
      if (actor.heading !== null && actor.heading !== undefined) { const turn = wrap(actor.heading - group.rotation.y); group.rotation.y += dt && last !== null ? turn * Math.min(1, dt * 6) : turn; }
      last = seconds;
      near.visible = d < FAR; mid.visible = !near.visible;
      for (const f of fuzz) f.visible = d < FAR * 0.8 && fade === 0;
      for (const m of [base]) if (m.alphaHash !== fade > 0) { m.alphaHash = fade > 0; m.needsUpdate = true; }
      base.opacity = 1 - smooth(0.1, 0.95, fade);
      near.castShadow = mid.castShadow = shadows && fade < 0.4;
      patch.visible = fade < 0.6;
      const ease = (v, to, rate) => (dt ? v + clamp(to - v, -dt * rate, dt * rate) : to);
      walk = ease(walk, actor.moving ? 1 : 0, 4); drink = ease(drink, actor.pose === "drink" ? 1 : 0, 0.9);
      const u = (seconds * SPEED) / STRIDE, s = seconds, w = walk, wave = (f, p = 0) => Math.sin(s * f + p), bob = w * 0.008 * Math.sin(u * 4 * Math.PI) - 0.006 * w, breath = wave(2.1) * (1 - w);
      by.hips.position.copy(restAt.hips); by.hips.position.y += bob;
      by.hips.rotation.set(0, 0, w * 0.03 * Math.sin(u * 2 * Math.PI));
      by.chest.scale.set(1 + 0.012 * breath, 1 + 0.008 * breath, 1);

      for (const [side, x, hind, fore] of [["L", 1, 0, 0.25], ["R", -1, 0.5, 0.75]]) {
        const F = hoofAt(u + fore), H = hoofAt(u + hind), shift = (1 - drink) * 0.004 * wave(0.4, x);
        { // the fore leg: the shoulder slides with it, the knee bends forward
          const slide = F[0] * 0.36 * w, [, ry, rz] = rest[`fore${side}`], [, ay, az] = rest[`toe${side}`], push = F[2] > 0.7 ? (F[2] - 0.7) / 0.3 : 0;
          by[`fore${side}`].position.copy(restAt[`fore${side}`]); by[`fore${side}`].position.z += slide;
          const shin = reach(`fore${side}`, `shank${side}`, `toe${side}`, ry + bob, rz + slide, ay + w * (F[1] + 0.012 * push), az + w * F[0] + shift, 1);
          by[`toe${side}`].rotation.x = -shin + w * (F[2] < 0 ? 0.55 * Math.sin(Math.PI * clamp((F[0] + 0.2) / 0.4)) : 0.35 * push);
        }
        { // the hind leg: the shank below the hock swings, then the thigh is solved to the hock
          const [, hy, hz] = rest[`thigh${side}`], [, ky, kz] = rest[`cannon${side}`], [, ay, az] = rest[`hoof${side}`], push = H[2] > 0.7 ? (H[2] - 0.7) / 0.3 : 0;
          const y = ay + w * (H[1] + 0.012 * push), z = az + w * H[0], tilt = w * (H[0] * -1.0 + (H[2] < 0 ? 0.45 * Math.sin(Math.PI * clamp((H[0] + 0.2) / 0.4)) : 0.1 * push)), ly = ky - ay, lz = kz - az;
          const shin = reach(`thigh${side}`, `gaskin${side}`, `cannon${side}`, hy + bob, hz, y + ly * Math.cos(tilt) - lz * Math.sin(tilt), z + ly * Math.sin(tilt) + lz * Math.cos(tilt), 1);
          by[`cannon${side}`].rotation.x = tilt - shin;
          by[`hoof${side}`].rotation.x = -tilt + w * (H[2] < 0 ? 0.5 * Math.sin(Math.PI * clamp((H[0] + 0.2) / 0.4)) : 0.35 * push);
        }

        const flick = Math.max(0, wave(0.83, x * 2)) ** 24 * Math.sin(s * 26);
        by[`ear${side}`].rotation.set(0.1 * w * Math.sin(u * 4 * Math.PI + 1), x * 0.25 * flick, x * (0.16 * flick + 0.06 * w * Math.sin(u * 4 * Math.PI)));
      }

      const lift = Math.max(0, wave(0.42, 1)) ** 10, down = smooth(0, 1, drink) * (1 - 0.55 * lift), idle = (1 - w) * (1 - down);
      by.neck.rotation.set(down * 0.72 + w * (0.10 + 0.05 * Math.sin(u * 4 * Math.PI)) + idle * 0.05 * wave(0.5), idle * (0.28 * wave(0.29) ** 3 + 0.1 * wave(0.7, 2)), 0);
      by.head.rotation.set(-down * 0.24 + down * 0.02 * wave(7) + idle * 0.08 * wave(0.61, 4), idle * (0.4 * wave(0.23, 1) ** 3 + 0.12 * wave(0.9)), idle * 0.05 * wave(0.37));
      by.tail.rotation.set(0.04 * w * Math.sin(u * 4 * Math.PI), 0, 0.08 * w * Math.sin(u * 2 * Math.PI) + 0.12 * Math.max(0, wave(0.71, 3)) ** 20 * Math.sin(s * 18));
    },
  };
}
