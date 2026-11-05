// Sun shafts (owner, 2026-10-30: the look first). A screen-space pass: the sky is the light, every pixel with geometry in it blocks the
// light, and 40 taps along the line from a pixel toward the sun's screen position gather what gets through, so rays stream past the
// Sanctuary's silhouette, between the colonnade's columns and over the walls. It needs the depth the scene pass wrote (the sky is
// drawn without depth, so a cleared pixel is sky). It switches itself off when the sun is behind the camera or high in the sky, and
// it is only built for tiers that have the post chain at all.
import * as THREE from "three";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const SHADER = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, sunUV: { value: new THREE.Vector2(0.5, 0.5) }, strength: { value: 0 }, tint: { value: new THREE.Color("#ffd9a0") } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 sunUV; uniform float strength; uniform vec3 tint; varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      vec2 delta = (sunUV - vUv) * (1.1 / 40.0);
      vec2 p = vUv;
      float acc = 0.0, w = 1.0;
      for (int i = 0; i < 40; i++) {
        p += delta;
        if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) break;
        float sky = step(0.99999, texture2D(tDepth, p).x);
        vec2 q = p - sunUV;
        acc += sky * exp(-dot(q, q) * 70.0) * w; // the light is the sky's glow round the sun, not the sky's own HDR value (that veils the whole frame)
        w *= 0.955;
      }
      float d = distance(vUv, sunUV);
      float fall = 1.0 / (1.0 + 10.0 * d * d); // brightest round the sun
      gl_FragColor = vec4(base.rgb + tint * acc * (1.0 / 40.0) * strength * fall, base.a);
    }`,
};

export function createSunShafts() {
  const pass = new ShaderPass(SHADER);
  pass.enabled = false;
  const v = new THREE.Vector3();
  const render = pass.render.bind(pass);
  pass.render = (renderer, writeBuffer, readBuffer, ...rest) => { pass.uniforms.tDepth.value = readBuffer.depthTexture; render(renderer, writeBuffer, readBuffer, ...rest); };
  return {
    pass,
    /** Aim at the sun and set how strong, from the sun's direction (unit vector toward it) and the camera. `scale` is the tier's budget. */
    update(camera, sunDir, scale = 1) {
      // The sun's direction in the camera's own space (the camera may sit in a rig, so its `position` is not its place in the world), then onto the screen.
      camera.updateMatrixWorld();
      v.copy(sunDir).transformDirection(camera.matrixWorldInverse);
      const inFront = v.z < -0.01;
      v.multiplyScalar(50).applyMatrix4(camera.projectionMatrix);
      const onScreen = Math.abs(v.x) < 2.2 && Math.abs(v.y) < 2.2;
      const low = Math.min(1, Math.max(0, (0.7 - sunDir.y) / 0.6)), up = Math.min(1, Math.max(0, sunDir.y * 12)); // strongest with the sun low, none below the horizon
      const k = scale * low * up;
      pass.enabled = inFront && onScreen && k > 0.01;
      if (pass.enabled) { pass.uniforms.sunUV.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); pass.uniforms.strength.value = 0.7 * k; }
    },
  };
}
