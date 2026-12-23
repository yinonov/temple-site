

import * as THREE from "three";
import { createAltarColumn } from "./altar-plume.js";
import { halo } from "./kit.js";
import { SPARK_DOT_GLSL, SPARK_SIZE_GLSL, trackHalfHeight } from "./spark-points.js";
import { EMBER_COUNTS, FLAME_COUNTS, PYRES, TAPUACH, WOODS, ashHeight, emberAt, fireGlow, flameSheets, jit, pyreLogs, sparkHeat } from "./altar-fire.js";

const FLICK = `
float s = fract(SEED * 0.37);
float flick = 0.6
+ (0.2 * sin(TAU * (97.0 * uClock) / 60.0 + s * TAU)
+ 0.12 * sin(TAU * (143.0 * uClock) / 60.0 + s * 12.9)
+ 0.08 * sin(TAU * (211.0 * uClock) / 60.0 + s * 4.1)) * mix(1.0, 0.1, uCalm);
`;


const NOISE = `
float fhash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pnoise(vec2 p, float per) {
vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
float y0 = mod(i.y, per), y1 = mod(i.y + 1.0, per);
return mix(mix(fhash(vec2(i.x, y0)), fhash(vec2(i.x + 1.0, y0)), f.x), mix(fhash(vec2(i.x, y1)), fhash(vec2(i.x + 1.0, y1)), f.x), f.y);
}
`;

const ASH = new THREE.Color("#c9c4bb"), ASH_DARK = new THREE.Color("#8d8780"), CHAR = new THREE.Color("#1b1612");
const COAL = new THREE.Color("#2a211c"), CUT = new THREE.Color("#b08f66");


function builder() {
  const pos = [], nor = [], col = [], heat = [], coal = [];
  return {
    add(geo, colourAt, heatAt, coalAt = () => 0) {
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const g = geo.index ? geo.toNonIndexed() : geo;
      const p = g.attributes.position, n = g.attributes.normal;
      const v = new THREE.Vector3(), m = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 1) {
        v.fromBufferAttribute(p, i); m.fromBufferAttribute(n, i);
        pos.push(v.x, v.y, v.z); nor.push(m.x, m.y, m.z);
        const c = colourAt(v, m);
        col.push(c.r, c.g, c.b); heat.push(heatAt(v, m)); coal.push(coalAt(v, m));
      }
    },
    geometry() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute("aHeat", new THREE.Float32BufferAttribute(heat, 1));
      geo.setAttribute("aCoal", new THREE.Float32BufferAttribute(coal, 1));
      geo.computeBoundingSphere();
      return geo;
    },
  };
}


function mound(cx, cz, rx, rz, rings, segs, heightAt) {
  const pos = [cx, heightAt(0, 0), cz], idx = [];
  for (let ri = 1; ri <= rings; ri += 1) for (let si = 0; si < segs; si += 1) {
    const a = (si / segs) * Math.PI * 2, d = ri / rings;
    pos.push(cx + Math.cos(a) * rx * d, heightAt(d, a), cz + Math.sin(a) * rz * d);
  }
  const v = (ri, si) => (ri === 0 ? 0 : 1 + (ri - 1) * segs + (si % segs));
  for (let ri = 0; ri < rings; ri += 1) for (let si = 0; si < segs; si += 1) {
    if (ri === 0) idx.push(0, v(1, si + 1), v(1, si));
    else idx.push(v(ri, si), v(ri + 1, si + 1), v(ri + 1, si), v(ri, si), v(ri, si + 1), v(ri + 1, si + 1));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}


function addTapuach(b) {
  const reach = TAPUACH.r * 1.12;
  const geo = mound(TAPUACH.x, TAPUACH.z, reach, reach, 12, 36, (d, a) => ashHeight(d * reach, a) + 0.006 + 0.012 * (1 - d));
  const tmp = new THREE.Color();
  const eastFoot = (v) => {
    const dx = v.x - TAPUACH.x, dz = v.z - TAPUACH.z, r = Math.hypot(dx, dz), d = r / TAPUACH.r;
    return Math.max(0, dx / Math.max(1e-6, r)) ** 2 * THREE.MathUtils.smoothstep(d, 0.55, 0.95);
  };
  b.add(geo,
    (v) => {
      const top = v.y / TAPUACH.h;
      const grain = 0.07 * (jit(Math.floor(v.x * 7 + 200), Math.floor(v.z * 7 + 200)) - 0.5);
      tmp.copy(ASH_DARK).lerp(ASH, Math.min(1, 0.3 + top * 1.2)).offsetHSL(0, 0, grain);
      return tmp.lerp(CHAR, 0.6 * eastFoot(v));
    },
    (v) => 0.35 * eastFoot(v));
}


function addCoalBed(b, pyre, heap) {
  const rx = pyre.half[0] * 1.3, rz = pyre.half[1] * 1.3;
  const geo = mound(pyre.x, pyre.z, rx, rz, 7, 28, (d, a) => 0.014 + heap * (1 - d * d) + (d < 1 ? 0.03 * jit(Math.round(a * 9), Math.round(d * 7)) * (1 - d) : 0));
  const inner = (v) => 1 - THREE.MathUtils.smoothstep(Math.hypot((v.x - pyre.x) / rx, (v.z - pyre.z) / rz), 0.55, 0.95);
  const tmp = new THREE.Color();
  b.add(geo, (v) => tmp.copy(ASH).lerp(COAL, inner(v)), () => 0, (v) => inner(v));
}


function addLog(b, log, k) {
  const geo = new THREE.CylinderGeometry(log.r, log.r * (0.9 + 0.15 * jit(k, 21)), log.len, 7, 1, false);
  geo.rotateY(jit(k, 22) * Math.PI);
  geo.rotateZ(Math.PI / 2);
  if (log.along === "z") geo.rotateY(Math.PI / 2);
  geo.rotateY(log.yaw);
  geo.translate(log.x, log.y, log.z);
  const bark = new THREE.Color(WOODS[log.wood]).offsetHSL(0, 0, (jit(k, 23) - 0.5) * 0.06);
  const tmp = new THREE.Color();
  const axis = new THREE.Vector3(log.along === "z" ? 0 : 1, 0, log.along === "z" ? 1 : 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), log.yaw);
  b.add(geo,
    (v, n) => {
      const end = Math.abs(n.dot(axis)) > 0.9;
      const under = THREE.MathUtils.clamp(0.5 - n.y * 0.5, 0, 1);
      const burnt = Math.min(1, log.char * (0.55 + 0.6 * under));
      return end ? tmp.copy(CUT).lerp(CHAR, Math.min(1, log.char * 0.9 + 0.1)) : tmp.copy(bark).lerp(CHAR, burnt);
    },
    (v, n) => log.heat * THREE.MathUtils.clamp(0.25 - n.y * 0.75, 0, 1) * (0.7 + 0.3 * jit(k, 24)));
}

function hearthMesh() {
  const b = builder();
  addTapuach(b);
  addCoalBed(b, PYRES[0], 0.08);
  addCoalBed(b, PYRES[1], 0.16);
  pyreLogs().forEach((log, k) => addLog(b, log, k));
  const uniforms = { uClock: { value: 0 }, uGlow: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aHeat; attribute float aCoal; varying float vHeat; varying float vCoal; varying vec3 vHearth;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHeat = aHeat; vCoal = aCoal; vHearth = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uClock; uniform float uGlow; varying float vHeat; varying float vCoal; varying vec3 vHearth;\n${NOISE}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{
vec2 q = vHearth.xz;
float n = pnoise(q * 3.1, 1000.0) * 0.6 + pnoise(q * 8.3 + 17.0, 1000.0) * 0.4;
float pulse = 0.72 + 0.28 * sin(6.2831853 * (23.0 * uClock) / 60.0 + n * 9.0);
float coal = vCoal * smoothstep(0.42, 0.72, n) * pulse;
float heat = max(vHeat * (0.45 + 0.55 * n) * (0.8 + 0.2 * pulse), coal);
vec3 hot = mix(vec3(0.85, 0.1, 0.015), vec3(1.0, 0.5, 0.1), heat);
totalEmissiveRadiance += hot * heat * heat * uGlow;
diffuseColor.rgb *= 1.0 - 0.5 * coal;
}`);
  };
  material.customProgramCacheKey = () => "altar-hearth";
  const mesh = new THREE.Mesh(b.geometry(), material);
  mesh.name = "altar-hearth";
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, uniforms };
}

function flameGeometry() {
  const geo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  geo.index = quad.index;
  geo.setAttribute("position", quad.getAttribute("position"));
  geo.setAttribute("uv", quad.getAttribute("uv"));
  const sheets = flameSheets();
  const flames = new Float32Array(sheets.length * 4), seeds = new Float32Array(sheets.length);
  sheets.forEach((s, i) => { flames.set([s.x, s.z, s.h, s.w], i * 4); seeds[i] = i; });
  geo.setAttribute("iFlame", new THREE.InstancedBufferAttribute(flames, 4));
  geo.setAttribute("iSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  geo.instanceCount = FLAME_COUNTS.all;
  return geo;
}

export function createAltarFire({ parent, at }) {
  const group = new THREE.Group();
  group.position.set(at[0], at[1], at[2]);
  group.name = "altar-fire";
  const hearth = hearthMesh();
  group.add(hearth.mesh);

  const clockU = { value: 0 }, dayU = { value: 0 }, calmU = { value: 0 };
  const flamesGeo = flameGeometry();

  const flames = new THREE.Mesh(flamesGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uClock: clockU, uDay: dayU, uCalm: calmU },
    vertexShader: `
const float TAU = 6.2831853;
attribute vec4 iFlame; attribute float iSeed;
uniform float uClock; uniform float uCalm;
varying vec2 vUv; varying float vSeed; varying float vFlick;
void main() {
vUv = uv; vSeed = iSeed;
${FLICK.replace("SEED", "iSeed")}
vFlick = flick;
vec4 mv = modelViewMatrix * vec4(iFlame.x, 0.1, iFlame.y, 1.0);
vec3 upV = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
float L = length(upV.xy);
vec2 up = L > 0.001 ? upV.xy / L : vec2(0.0, 1.0);
vec2 right = vec2(up.y, -up.x);
float h = iFlame.z * (0.86 + 0.28 * flick) * max(L, 0.4);
mv.xy += right * position.x * iFlame.w + up * (position.y + 0.5) * h;
gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `
uniform float uClock; uniform float uDay;
varying vec2 vUv; varying float vSeed; varying float vFlick;
${NOISE}
void main() {
float y = vUv.y, sd = vSeed * 1.73;

float n = pnoise(vec2(vUv.x * 3.0 + sd, y * 4.0 - uClock * 4.0), 16.0) * 0.62
+ pnoise(vec2(vUv.x * 7.0 - sd, y * 9.0 - uClock * 8.0), 16.0) * 0.38;
float x = (vUv.x - 0.5) * 2.0 + (n - 0.5) * 0.95 * y;
float w = pow(max(1.0 - y, 0.0), 0.85) * (0.6 + 0.4 * smoothstep(0.0, 0.3, y));
float d = abs(x) / max(w, 0.001);
float shape = 1.0 - smoothstep(0.45, 1.0, d);
float body = shape * smoothstep(0.0, 0.08, y) * clamp((n * 1.25 + 0.42 - y) * 2.2, 0.0, 1.0);
float core = (1.0 - smoothstep(0.0, 0.6, d)) * (1.0 - smoothstep(0.05, 0.55, y)) * smoothstep(0.0, 0.06, y);
vec3 col = mix(vec3(0.75, 0.13, 0.02), vec3(1.0, 0.5, 0.1), smoothstep(0.05, 0.6, body));
col = mix(col, vec3(1.0, 0.9, 0.62), core);
float bright = mix(2.1, 1.15, uDay) * (0.75 + 0.4 * vFlick);
float cover = mix(0.3, 0.85, uDay);
gl_FragColor = vec4(col * body * bright, body * cover);
}`,
  }));
  flames.frustumCulled = false;
  flames.renderOrder = 3;
  flames.name = "altar-flames";
  group.add(flames);


  const emberPos = new Float32Array(EMBER_COUNTS.all * 3);
  const emberCol = new Float32Array(EMBER_COUNTS.all * 3);
  const emberSize = new Float32Array(EMBER_COUNTS.all);
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  emberGeo.setAttribute("color", new THREE.BufferAttribute(emberCol, 3));
  emberGeo.setAttribute("aSize", new THREE.BufferAttribute(emberSize, 1));
  emberGeo.setDrawRange(0, EMBER_COUNTS.all);
  const halfH = { value: 450 };
  const embers = new THREE.Points(emberGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uHalfH: halfH },
    vertexShader: `${SPARK_SIZE_GLSL}
attribute float aSize;
varying vec3 vCol;
void main() {
vCol = color; vFade = 0.0;
vec4 mv = modelViewMatrix * vec4(position, 1.0);
gl_Position = projectionMatrix * mv;
gl_PointSize = aSize > 0.0 ? sparkPx(aSize, -mv.z) : 0.0;
}`,
    fragmentShader: `${SPARK_DOT_GLSL}
varying vec3 vCol; varying float vFade;
void main() { gl_FragColor = vec4(vCol, sparkDot() * vFade); }`,
  }));
  trackHalfHeight(embers, halfH);
  embers.frustumCulled = false;
  embers.renderOrder = 5;
  embers.name = "altar-embers";
  group.add(embers);

  const fireHalo = halo("#ff9440", 1, 0.9, group);
  fireHalo.position.set(PYRES[0].x, 1.4, PYRES[0].z);
  const anchor = new THREE.Group();
  anchor.position.set(PYRES[0].x, 0.6, PYRES[0].z);
  group.add(anchor);
  const plume = createAltarColumn(anchor);
  parent.add(group);

  let level = "all";
  const apply = (next) => {
    level = FLAME_COUNTS[next] ? next : "minimal";
    flamesGeo.instanceCount = FLAME_COUNTS[level];
    emberGeo.setDrawRange(0, EMBER_COUNTS[level]);
    plume.setLevel(level);
  };

  return {
    group, plume, halo: fireHalo, setLevel: apply,
    counts: () => ({ sheets: flamesGeo.instanceCount, embers: emberGeo.drawRange.count, level }),
    update(clock, { day = 0, embers: heatIn = 1, calm = false } = {}) {
      clockU.value = clock; dayU.value = day; calmU.value = calm ? 1 : 0;
      const n = EMBER_COUNTS[level];
      for (let i = 0; i < n; i += 1) {
        const e = emberAt(clock, i);
        emberPos[i * 3] = e.x; emberPos[i * 3 + 1] = e.y; emberPos[i * 3 + 2] = e.z;
        const [r, g, b] = sparkHeat(e.k);
        emberCol[i * 3] = r * e.a; emberCol[i * 3 + 1] = g * e.a; emberCol[i * 3 + 2] = b * e.a;
        emberSize[i] = e.a > 0.004 ? 0.05 * (1 - 0.45 * e.k) : 0;
      }
      emberGeo.attributes.position.needsUpdate = true;
      emberGeo.attributes.color.needsUpdate = true;
      emberGeo.attributes.aSize.needsUpdate = true;
      const glow = fireGlow(clock, calm);
      const heat = 0.75 + 0.55 * Math.min(1, Math.max(0, heatIn));
      hearth.uniforms.uClock.value = clock;
      hearth.uniforms.uGlow.value = (2.4 - 1.5 * day) * (0.85 + 0.15 * Math.min(glow, 1.4)) * (0.8 + 0.3 * heatIn);
      fireHalo.scale.setScalar((16 - 9 * day) * (0.92 + 0.08 * Math.min(glow, 1.4)) * (0.9 + 0.25 * heatIn));
      fireHalo.material.opacity = 0.55 - 0.3 * day;
      return glow * heat * (9 - day);
    },
  };
}
