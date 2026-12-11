// The hearth's two fires: one merged pile of logs, crossed sheets of flame, embers, a halo and the column.
// The sheets and the embers are a function of lifeClock. Fewer of each on the lower tiers. One draw for the
// sheets and one for the embers. The shader's flicker is the same three sines as flameFlicker (life-clock.js).
import * as THREE from "three";
import { createAltarColumn } from "./altar-plume.js";
import { halo } from "./kit.js";
import { EMBER_COUNTS, FLAME_COUNTS, PYRES, emberAt, fireGlow, flameSheets } from "./altar-fire.js";

const FLICK = `
  float s = fract(vSeed * 0.37);
  float flick = 0.6
    + (0.2 * sin(TAU * (97.0 * uClock) / 60.0 + s * TAU)
    + 0.12 * sin(TAU * (143.0 * uClock) / 60.0 + s * 12.9)
    + 0.08 * sin(TAU * (211.0 * uClock) / 60.0 + s * 4.1)) * mix(1.0, 0.1, uCalm);
`;

function logMesh(cedar) {
  const parts = [];
  const add = (sx, sy, sz, x, y, z, turn) => {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (turn) g.rotateY(Math.PI / 2);
    g.translate(x, y, z);
    parts.push(g.toNonIndexed());
  };
  for (const pyre of PYRES) {
    for (let layer = 0; layer < 3; layer += 1) for (const o of [-1, 0, 1]) {
      const along = layer % 2 === 1;
      add(2.2 * pyre.log, 0.22, 0.28 * pyre.log, pyre.x + (along ? 0 : o * 0.55 * pyre.log), 0.16 + layer * 0.22, pyre.z + (along ? o * 0.55 * pyre.log : 0), along);
    }
  }
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const size = parts[0].attributes[name].itemSize;
    const out = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].count * size, 0));
    let at = 0;
    for (const g of parts) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  return new THREE.Mesh(merged, cedar);
}

function sheetGeometry() {
  const geo = new THREE.InstancedBufferGeometry();
  const plane = new THREE.PlaneGeometry(1, 1);
  const pos = [], uv = [], idx = [];
  const add = (yaw) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), base = pos.length / 3;
    for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
      pos.push(x * c, y, x * s);
      uv.push(x + 0.5, y + 0.5);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  add(0); add(Math.PI / 2);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const ids = new Float32Array(FLAME_COUNTS.all);
  for (let i = 0; i < ids.length; i += 1) ids[i] = i;
  geo.setAttribute("iIndex", new THREE.InstancedBufferAttribute(ids, 1));
  const origins = new Float32Array(FLAME_COUNTS.all * 3);
  flameSheets().forEach((s, i) => { origins[i * 3] = s.x; origins[i * 3 + 1] = s.h; origins[i * 3 + 2] = s.z; });
  geo.setAttribute("iOrigin", new THREE.InstancedBufferAttribute(origins, 3));
  geo.instanceCount = FLAME_COUNTS.all;
  return geo;
}

export function createAltarFire({ cedar, parent, at }) {
  const group = new THREE.Group();
  group.position.set(at[0], at[1], at[2]);
  group.name = "altar-fire";
  group.add(logMesh(cedar));

  const clockU = { value: 0 }, dayU = { value: 0 }, calmU = { value: 0 };
  const sheetsGeo = sheetGeometry();
  const sheets = new THREE.Mesh(sheetsGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uClock: clockU, uDay: dayU, uCalm: calmU },
    vertexShader: `
      const float TAU = 6.2831853;
      attribute float iIndex; attribute vec3 iOrigin;
      uniform float uClock; uniform float uCalm;
      varying vec2 vUv; varying float vSeed; varying float vH;
      void main() {
        vUv = uv; vSeed = iIndex; vH = iOrigin.y;
        float s = fract(iIndex * 0.37);
        float flick = 0.6
          + (0.2 * sin(TAU * (97.0 * uClock) / 60.0 + s * TAU)
          + 0.12 * sin(TAU * (143.0 * uClock) / 60.0 + s * 12.9)
          + 0.08 * sin(TAU * (211.0 * uClock) / 60.0 + s * 4.1)) * mix(1.0, 0.1, uCalm);
        vec3 p = position;
        p.x *= 0.7 + 0.35 * iOrigin.y;
        p.y = (p.y + 0.5) * iOrigin.y * (0.82 + flick * 0.35);
        vec4 mv = modelViewMatrix * vec4(p + vec3(iOrigin.x, 0.35, iOrigin.z), 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      const float TAU = 6.2831853;
      uniform float uClock; uniform float uDay; uniform float uCalm;
      varying vec2 vUv; varying float vSeed;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        float n = noise(vec2(vUv.x * 4.0 + vSeed, vUv.y * 5.0 - uClock / 60.0 * 4.0));
        n = n * 0.65 + noise(vec2(vUv.x * 8.0, vUv.y * 9.0 - uClock / 60.0 * 8.0)) * 0.35;
        float mask = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x) * smoothstep(0.0, 0.08, vUv.y);
        float body = smoothstep(0.25, 0.75, n) * mask * (1.05 - vUv.y);
        ${FLICK}
        vec3 col = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.86, 0.45), clamp(vUv.y + n * 0.3, 0.0, 1.0));
        float dusk = mix(1.15, 0.45, uDay);
        gl_FragColor = vec4(col * body * flick * dusk, body);
      }`,
  }));
  sheets.frustumCulled = false;
  sheets.name = "altar-flames";
  group.add(sheets);

  const emberPos = new Float32Array(EMBER_COUNTS.all * 3);
  const emberCol = new Float32Array(EMBER_COUNTS.all * 3);
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  emberGeo.setAttribute("color", new THREE.BufferAttribute(emberCol, 3));
  emberGeo.setDrawRange(0, EMBER_COUNTS.all);
  const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({
    size: 0.09, vertexColors: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true,
  }));
  embers.frustumCulled = false;
  embers.name = "altar-embers";
  group.add(embers);

  const fireHalo = halo("#ff9440", 1, 0.9, group);
  fireHalo.position.set(PYRES[0].x, 2.4, PYRES[0].z);
  const anchor = new THREE.Group();
  anchor.position.set(PYRES[0].x, 0.5, PYRES[0].z);
  group.add(anchor);
  const plume = createAltarColumn(anchor);
  parent.add(group);

  let level = "all";
  const apply = (next) => {
    level = FLAME_COUNTS[next] ? next : "minimal";
    sheetsGeo.instanceCount = FLAME_COUNTS[level];
    emberGeo.setDrawRange(0, EMBER_COUNTS[level]);
    plume.setLevel(level);
  };

  return {
    group, plume, halo: fireHalo, setLevel: apply,
    counts: () => ({ sheets: sheetsGeo.instanceCount, embers: emberGeo.drawRange.count, level }),
    update(clock, { day = 0, embers: heatIn = 1, calm = false } = {}) {
      clockU.value = clock; dayU.value = day; calmU.value = calm ? 1 : 0;
      const n = EMBER_COUNTS[level];
      for (let i = 0; i < n; i += 1) {
        const e = emberAt(clock, i);
        emberPos[i * 3] = e.x; emberPos[i * 3 + 1] = e.y; emberPos[i * 3 + 2] = e.z;
        emberCol[i * 3] = 1; emberCol[i * 3 + 1] = 0.45 + 0.4 * (1 - e.a); emberCol[i * 3 + 2] = 0.12;
        emberCol[i * 3] *= e.a; emberCol[i * 3 + 1] *= e.a; emberCol[i * 3 + 2] *= e.a;
      }
      emberGeo.attributes.position.needsUpdate = true;
      emberGeo.attributes.color.needsUpdate = true;
      const glow = fireGlow(clock, calm);
      const heat = 0.75 + 0.55 * Math.min(1, Math.max(0, heatIn));
      fireHalo.scale.setScalar((20 - 11 * day) * (0.92 + 0.08 * Math.min(glow, 1.4)) * (0.9 + 0.25 * heatIn));
      fireHalo.material.opacity = 0.6 - 0.3 * day;
      return glow * heat * (9 - day);
    },
  };
}
