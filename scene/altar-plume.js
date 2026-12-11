// The altar's column, drawn. Two instanced draws, parented to the fire (so positions are metres above the hearth).
// The vertex math is columnPuff / columnSpark in altar-column.js; the shaders repeat it. lifeClock drives uClock.
import * as THREE from "three";
import { COLUMN_COUNTS, SPARK_COUNTS } from "./altar-column.js";

const TAU = "const float TAU = 6.2831853;";

export function createAltarColumn(parent, { level = "all", calm = false } = {}) {
  const clockU = { value: 0 }, windU = { value: 0.3 }, dirU = { value: 0.4 }, calmU = { value: calm ? 1 : 0 };
  const countU = { value: COLUMN_COUNTS[level] ?? COLUMN_COUNTS.minimal };
  const alphaU = { value: 1 }, sparkCountU = { value: SPARK_COUNTS[level] ?? SPARK_COUNTS.minimal };

  const puffGeo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  puffGeo.index = quad.index;
  puffGeo.setAttribute("position", quad.getAttribute("position"));
  puffGeo.setAttribute("uv", quad.getAttribute("uv"));
  const ids = new Float32Array(COLUMN_COUNTS.all);
  for (let i = 0; i < ids.length; i += 1) ids[i] = i;
  puffGeo.setAttribute("iIndex", new THREE.InstancedBufferAttribute(ids, 1));
  puffGeo.instanceCount = countU.value;
  const puffs = new THREE.Mesh(puffGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uClock: clockU, uWind: windU, uDir: dirU, uCalm: calmU, uCount: countU, uAlpha: alphaU },
    toneMapped: false,
    vertexShader: `${TAU}
      attribute float iIndex;
      uniform float uClock; uniform float uWind; uniform float uDir; uniform float uCalm; uniform float uCount;
      varying vec2 vUv; varying float vK;
      void main() {
        vUv = uv;
        float k = fract(uClock / 15.0 + iIndex / max(uCount, 1.0));
        vK = k;
        float sway = sin(TAU * uClock / 15.0) * mix(1.0, 0.15, uCalm);
        float mag = (uWind * 2.2 + sway * 0.9) * k * k;
        float ang = iIndex * 2.39996323;
        float puff = 0.55 + 0.45 * (0.5 + 0.5 * sin(TAU * k * 2.0 + iIndex * 1.7));
        float rad = k * k * 13.0 * puff;
        vec3 p = vec3(cos(uDir) * mag + cos(ang) * rad, 1.6 + k * 42.0, sin(uDir) * mag + sin(ang) * rad * 0.7);
        vec4 mvPosition = viewMatrix * modelMatrix * vec4(p, 1.0);
        mvPosition.xy += position.xy * (3.2 + k * 11.0);
        gl_Position = projectionMatrix * mvPosition;
      }`,
    fragmentShader: `
      varying vec2 vUv; varying float vK; uniform float uAlpha;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float soft = pow(smoothstep(1.0, 0.0, r), 1.8);
        float body = smoothstep(0.0, 0.05, vK) * (1.0 - smoothstep(0.72, 1.0, vK));
        vec3 warm = mix(vec3(0.45, 0.22, 0.08), vec3(0.16, 0.15, 0.14), smoothstep(0.0, 0.28, vK));
        gl_FragColor = vec4(warm, soft * body * 0.2 * uAlpha);
      }`,
  }));
  puffs.frustumCulled = false;
  puffs.renderOrder = 4;
  puffs.name = "altar-column";
  parent.add(puffs);

  const sparkGeo = new THREE.BufferGeometry();
  const n = SPARK_COUNTS.all;
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const index = new Float32Array(n);
  for (let i = 0; i < n; i += 1) index[i] = i;
  sparkGeo.setAttribute("aIndex", new THREE.BufferAttribute(index, 1));
  sparkGeo.setDrawRange(0, sparkCountU.value);
  const sparks = new THREE.Points(sparkGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uClock: clockU, uCount: sparkCountU, uPx: { value: 1 } },
    vertexShader: `${TAU}
      attribute float aIndex;
      uniform float uClock; uniform float uCount; uniform float uPx;
      varying float vA;
      void main() {
        float k = fract(uClock / 10.0 + aIndex / max(uCount, 1.0));
        float a = aIndex * 2.4 + k * 3.0;
        vec3 p = vec3(cos(a) * (0.55 + k * 1.5), 1.1 + k * 7.5, sin(a) * (0.55 + k * 1.5));
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (k < 0.88 ? 1.0 : 0.0) * clamp(uPx * 4.5 / max(-mv.z, 0.4), 1.5, 9.0);
        vA = (k < 0.88 ? 1.0 : 0.0) * (1.0 - k) * 0.9;
      }`,
    fragmentShader: `varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(1.0, 0.72, 0.35, smoothstep(1.0, 0.15, r) * vA);
      }`,
  }));
  sparks.frustumCulled = false;
  sparks.renderOrder = 5;
  sparks.name = "altar-sparks";
  parent.add(sparks);

  return {
    setLevel(next) {
      const puffsN = COLUMN_COUNTS[next] ?? COLUMN_COUNTS.minimal;
      const sparksN = SPARK_COUNTS[next] ?? SPARK_COUNTS.minimal;
      countU.value = puffsN;
      puffGeo.instanceCount = puffsN;
      sparkCountU.value = sparksN;
      sparkGeo.setDrawRange(0, sparksN);
    },
    /** `clock` is lifeClock, `wind` is windLevel, `dir` is the day's lean in radians, `day` is 0 at night and 1 at noon. */
    update(clock, wind, dir, day, calm = false) {
      clockU.value = clock;
      windU.value = wind;
      dirU.value = dir;
      calmU.value = calm ? 1 : 0;
      alphaU.value = 0.55 + 0.2 * day;
    },
    counts: () => ({ puffs: puffGeo.instanceCount, sparks: sparkGeo.drawRange.count }),
  };
}
