import*as s from"three";import{ShaderPass as f}from"three/addons/postprocessing/ShaderPass.js";const p={uniforms:{tDiffuse:{value:null},tDepth:{value:null},sunUV:{value:new s.Vector2(.5,.5)},strength:{value:0},tint:{value:new s.Color("#ffd9a0")}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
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
    }`};export function createSunShafts(){const t=new f(p);t.enabled=!1;const e=new s.Vector3,l=t.render.bind(t);return t.render=(n,a,r,...o)=>{t.uniforms.tDepth.value=r.depthTexture,l(n,a,r,...o)},{pass:t,update(n,a,r=1){n.updateMatrixWorld(),e.copy(a).transformDirection(n.matrixWorldInverse);const o=e.z<-.01;e.multiplyScalar(50).applyMatrix4(n.projectionMatrix);const v=Math.abs(e.x)<2.2&&Math.abs(e.y)<2.2,u=Math.min(1,Math.max(0,(.7-a.y)/.6)),c=Math.min(1,Math.max(0,a.y*12)),i=r*u*c;t.enabled=o&&v&&i>.01,t.enabled&&(t.uniforms.sunUV.value.set(e.x*.5+.5,e.y*.5+.5),t.uniforms.strength.value=.7*i)}}}
