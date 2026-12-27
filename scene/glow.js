









import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const LEVELS = 5, VERT = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }";
const pass = (uniforms, body, extra = {}) => new THREE.ShaderMaterial({
  uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])),
  vertexShader: VERT, fragmentShader: `varying vec2 vUv;\n${body}`, depthTest: false, depthWrite: false, toneMapped: false, ...extra,
});







export function installGrade() {
  const hook = "vec3 CustomToneMapping( vec3 color ) { return color; }", chunk = THREE.ShaderChunk;
  if (!chunk.tonemapping_pars_fragment.includes(hook)) throw new Error("glow: three's tone-mapping hook is not the one this was written for (0.179.1)");
  chunk.tonemapping_pars_fragment = chunk.tonemapping_pars_fragment.replace(hook, `vec3 CustomToneMapping( vec3 color ) {
    vec3 s = sqrt( ACESFilmicToneMapping( color ) );
    s = mix( s, s * s * ( 3.0 - 2.0 * s ), 0.22 );
    float l = dot( s, vec3( 0.2126, 0.7152, 0.0722 ) );
    s = mix( vec3( l ), s, 1.06 ) * mix( vec3( 0.985, 0.995, 1.02 ), vec3( 1.012, 1.0, 0.98 ), smoothstep( 0.1, 0.75, l ) );
    s = clamp( s, 0.0, 1.0 );
    return s * s;
  }`);



  chunk.color_fragment = chunk.color_fragment.replace(/\*= vColor;/g, "*= clamp( vColor, 0.0, 1.0 );");
  chunk.opaque_fragment = `outgoingLight = min( max( outgoingLight, vec3( 0.0 ) ), vec3( 64.0 ) );\n${chunk.opaque_fragment}`;
}

export function createGlow(renderer, scene, camera) {
  const half = { type: THREE.HalfFloatType, depthBuffer: false };
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const mips = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, half)), rays = new THREE.WebGLRenderTarget(1, 1, half);


  const bright = pass({ tex: target.texture, px: new THREE.Vector2(), threshold: 1 }, `
    uniform sampler2D tex; uniform vec2 px; uniform float threshold;
    vec4 tap( vec2 d ) {
      vec3 c = min( max( texture2D( tex, vUv + d * px ).rgb, vec3( 0.0 ) ), vec3( 40.0 ) );
      float l = max( c.r, max( c.g, c.b ) );
      return vec4( c * max( l - threshold, 0.0 ) / max( l, 1e-4 ), 1.0 ) / ( 1.0 + l );
    }
    void main() { vec4 s = tap( vec2( -1.0 ) ) + tap( vec2( 1.0, -1.0 ) ) + tap( vec2( -1.0, 1.0 ) ) + tap( vec2( 1.0 ) ); gl_FragColor = vec4( s.rgb / s.a, 1.0 ); }`);
  const down = pass({ tex: null, px: new THREE.Vector2() }, `
    uniform sampler2D tex; uniform vec2 px;
    void main() {
      vec3 c = texture2D( tex, vUv ).rgb * 4.0;
      c += texture2D( tex, vUv - px ).rgb + texture2D( tex, vUv + px ).rgb + texture2D( tex, vUv + vec2( px.x, -px.y ) ).rgb + texture2D( tex, vUv - vec2( px.x, -px.y ) ).rgb;
      gl_FragColor = vec4( c / 8.0, 1.0 );
    }`);
  const up = pass({ tex: null, px: new THREE.Vector2() }, `
    uniform sampler2D tex; uniform vec2 px;
    void main() {
      vec2 h = px * 0.5;
      vec3 c = texture2D( tex, vUv + vec2( -px.x, 0.0 ) ).rgb + texture2D( tex, vUv + vec2( px.x, 0.0 ) ).rgb + texture2D( tex, vUv + vec2( 0.0, px.y ) ).rgb + texture2D( tex, vUv + vec2( 0.0, -px.y ) ).rgb;
      c += 2.0 * ( texture2D( tex, vUv + h ).rgb + texture2D( tex, vUv - h ).rgb + texture2D( tex, vUv + vec2( h.x, -h.y ) ).rgb + texture2D( tex, vUv - vec2( h.x, -h.y ) ).rgb );
      gl_FragColor = vec4( c / 12.0, 1.0 );
    }`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); // over the level already there
  const shaft = pass({ tex: mips[1].texture, sun: new THREE.Vector2(), aspect: 1 }, `
    uniform sampler2D tex; uniform vec2 sun; uniform float aspect;
    void main() {
      vec2 d = ( sun - vUv ) / 24.0, p = vUv;
      vec3 a = vec3( 0.0 ); float w = 1.0;
      for ( int i = 0; i < 24; i ++ ) {
        vec2 q = ( p - sun ) * vec2( aspect, 1.0 );
        a += min( texture2D( tex, p ).rgb, vec3( 4.0 ) ) * exp( - dot( q, q ) * 22.0 ) * w * step( abs( p.x - 0.5 ), 0.5 ) * step( abs( p.y - 0.5 ), 0.5 );
        w *= 0.95; p += d;
      }
      vec2 e = ( vUv - sun ) * vec2( aspect, 1.0 );
      gl_FragColor = vec4( a / 24.0 / ( 1.0 + 6.0 * dot( e, e ) ), 1.0 );
    }`);
  const last = pass({ tex: target.texture, glow: mips[0].texture, beams: rays.texture, strength: 0, beam: 0 }, `
    uniform sampler2D tex; uniform sampler2D glow; uniform sampler2D beams; uniform float strength; uniform float beam;
    void main() {
      vec3 c = texture2D( tex, vUv ).rgb;
      if ( strength > 0.0 ) c += texture2D( glow, vUv ).rgb * strength;
      if ( beam > 0.0 ) c += texture2D( beams, vUv ).rgb * vec3( 1.0, 0.86, 0.64 ) * beam;
      gl_FragColor = vec4( c, 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { toneMapped: true });
  const quad = new FullScreenQuad(), v = new THREE.Vector3();
  const draw = (material, to) => { quad.material = material; renderer.setRenderTarget(to); quad.render(renderer); };
  let w = 1, h = 1;
  return {
    target,
    setSize(cssW, cssH) {
      const k = renderer.getPixelRatio();
      w = Math.max(1, Math.floor(cssW * k)); h = Math.max(1, Math.floor(cssH * k));
      target.setSize(w, h);
      mips.forEach((m, i) => m.setSize(Math.max(1, w >> (i + 2)), Math.max(1, h >> (i + 2))));
      rays.setSize(mips[0].width, mips[0].height);
    },

    aim({ threshold, strength, beam, sunDir }) {
      bright.uniforms.threshold.value = threshold;
      last.uniforms.strength.value = strength;
      camera.updateMatrixWorld();
      v.copy(sunDir).transformDirection(camera.matrixWorldInverse);
      const ahead = v.z < -0.01;
      v.multiplyScalar(50).applyMatrix4(camera.projectionMatrix);
      const off = Math.max(Math.abs(v.x), Math.abs(v.y));
      last.uniforms.beam.value = ahead ? beam * Math.min(1, Math.max(0, (1.5 - off) * 2)) : 0; // gone smoothly as the sun leaves the picture
      shaft.uniforms.sun.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
      shaft.uniforms.aspect.value = w / h;
    },
    render() {
      renderer.info.autoReset = false; renderer.info.reset(); // the frame's counts are the whole frame's
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      const { strength, beam } = last.uniforms;
      if (strength.value > 0 || beam.value > 0) {
        bright.uniforms.px.value.set(1 / w, 1 / h);
        draw(bright, mips[0]);
        const auto = renderer.autoClear;
        for (let i = 1; i < LEVELS; i += 1) { down.uniforms.tex.value = mips[i - 1].texture; down.uniforms.px.value.set(0.5 / mips[i].width, 0.5 / mips[i].height); draw(down, mips[i]); }
        if (beam.value > 0) draw(shaft, rays); // from the second level, already soft, so that 24 taps leave no bands
        renderer.autoClear = false;
        for (let i = LEVELS - 1; i > 0; i -= 1) { up.uniforms.tex.value = mips[i].texture; up.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); draw(up, mips[i - 1]); }
        renderer.autoClear = auto;
      }
      draw(last, null);
      renderer.info.autoReset = true; // a frame drawn without this, once the tier has dropped, counts itself
    },
  };
}
