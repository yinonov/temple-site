// Take B (spec 005): the hills around the Mount, rendered once in Cycles (app/scripts/blender/build_backdrop.py) and drawn on the sky
// dome. Only with `?x=backdrop`; the default look is untouched. The render holds the land lit by an even sky (so it carries
// ambient occlusion and no sun) and a data map with distance and normal; the sun, the hour, the haze and the grade are the
// engine's, applied here, so one render serves every instant. Imagination: the land beyond the engine's own is not a survey.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const DIR = new URL("../assets/props/backdrop-olives/", import.meta.url).href;
const MAX_DISTANCE = 30000; // metres, what the data map's red channel spans (backdrop.json)
const HAZE_LENGTH = 7000; // metres over which the land has lost 63 % of itself to the air

const vertexShader = "varying vec2 vUv; varying vec3 d; void main(){ vUv = uv; d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const fragmentShader = `
  uniform sampler2D tColor; uniform sampler2D tData; uniform vec3 uSunDir, uHemi, uSun, uFog; uniform float uHaze;
  varying vec2 vUv; varying vec3 d;
  void main(){
    vec4 c = texture2D(tColor, vUv); vec4 q = texture2D(tData, vUv);
    if (c.a < 0.01) discard;
    vec3 n = vec3(q.g * 2.0 - 1.0, 0.0, q.b * 2.0 - 1.0);
    n.y = sqrt(max(0.0, 1.0 - dot(n, n)));
    float dist = q.r * ${MAX_DISTANCE.toFixed(1)};
    vec3 lit = c.rgb * (uHemi + uSun * max(dot(n, uSunDir), 0.0)) * 0.3183;
    float amt = (1.0 - exp(-dist / ${HAZE_LENGTH.toFixed(1)})) * uHaze;
    vec3 col = mix(lit, uFog, amt);
    gl_FragColor = vec4(col, c.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** A mesh to add to the scene at once; its maps arrive a moment later. `update(air, sunDir, fogColor)` each frame; `position` follows the camera. */
export function buildBackdrop({ raise = 0 } = {}) {
  const mesh = new THREE.Group(); // an empty group until the maps arrive, so a frame never draws a mesh without geometry
  const material = new THREE.ShaderMaterial({
    side: THREE.FrontSide, transparent: true, depthWrite: false, fog: false, vertexShader, fragmentShader,
    uniforms: { tColor: { value: null }, tData: { value: null }, uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uHemi: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector3() }, uHaze: { value: 1 } },
  });
  // the sphere is drawn after the sky, the sun, the moon and the stars (renderOrder -2), before everything else that is see-through
  const tex = new THREE.TextureLoader(), glb = new GLTFLoader();
  const load = (f, srgb) => tex.loadAsync(DIR + f).then((t) => { t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
  Promise.all([glb.loadAsync(DIR + "backdrop-olives.glb"), load("color.webp", true), load("data.webp", false)]).then(([g, color, data]) => {
    let geo = null; g.scene.traverse((o) => { if (o.isMesh && !geo) geo = o.geometry; });
    const sphere = new THREE.Mesh(geo, material);
    sphere.renderOrder = -1; sphere.frustumCulled = false;
    sphere.position.y = raise; // metres: a stage raise of the whole strip so its hills clear the court walls (about 11 degrees at 1400)
    mesh.add(sphere);
    material.uniforms.tColor.value = color;
    material.uniforms.tData.value = data;
    mesh.userData.ready = true;
  }).catch((e) => console.warn("backdrop failed", e));
  mesh.userData.update = (air, sunDir, fog) => {
    const u = material.uniforms;
    u.uSunDir.value.copy(sunDir);
    u.uHemi.value.set(...air.hemi.color).multiplyScalar(air.hemi.intensity);
    u.uSun.value.set(...air.sun.color).multiplyScalar(air.sun.intensity);
    u.uFog.value.set(fog.r, fog.g, fog.b);
  };
  return mesh;
}
