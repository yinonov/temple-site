import*as r from"three";import{FullScreenQuad as C}from"three/addons/postprocessing/Pass.js";const y=5,S="varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }",p=(t,o,i={})=>new r.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(t).map(([g,s])=>[g,{value:s}])),vertexShader:S,fragmentShader:`varying vec2 vUv;
${o}`,depthTest:!1,depthWrite:!1,toneMapped:!1,...i});export function installGrade(){const t="vec3 CustomToneMapping( vec3 color ) { return color; }",o=r.ShaderChunk;if(!o.tonemapping_pars_fragment.includes(t))throw new Error("glow: three's tone-mapping hook is not the one this was written for (0.179.1)");o.tonemapping_pars_fragment=o.tonemapping_pars_fragment.replace(t,`vec3 CustomToneMapping( vec3 color ) {
    vec3 s = sqrt( ACESFilmicToneMapping( color ) );
    s = mix( s, s * s * ( 3.0 - 2.0 * s ), 0.22 );
    float l = dot( s, vec3( 0.2126, 0.7152, 0.0722 ) );
    s = mix( vec3( l ), s, 1.06 ) * mix( vec3( 0.985, 0.995, 1.02 ), vec3( 1.012, 1.0, 0.98 ), smoothstep( 0.1, 0.75, l ) );
    s = clamp( s, 0.0, 1.0 );
    return s * s;
  }`),o.color_fragment=o.color_fragment.replace(/\*= vColor;/g,"*= clamp( vColor, 0.0, 1.0 );"),o.opaque_fragment=`outgoingLight = min( max( outgoingLight, vec3( 0.0 ) ), vec3( 64.0 ) );
${o.opaque_fragment}`}export function createGlow(t,o,i){const g={type:r.HalfFloatType,depthBuffer:!1},s=new r.WebGLRenderTarget(1,1,{type:r.HalfFloatType,samples:4}),a=Array.from({length:y},()=>new r.WebGLRenderTarget(1,1,g)),d=new r.WebGLRenderTarget(1,1,g),b=p({tex:s.texture,px:new r.Vector2,threshold:1},`
    uniform sampler2D tex; uniform vec2 px; uniform float threshold;
    vec4 tap( vec2 d ) {
      vec3 c = min( max( texture2D( tex, vUv + d * px ).rgb, vec3( 0.0 ) ), vec3( 40.0 ) );
      float l = max( c.r, max( c.g, c.b ) );
      return vec4( c * max( l - threshold, 0.0 ) / max( l, 1e-4 ), 1.0 ) / ( 1.0 + l );
    }
    void main() { vec4 s = tap( vec2( -1.0 ) ) + tap( vec2( 1.0, -1.0 ) ) + tap( vec2( -1.0, 1.0 ) ) + tap( vec2( 1.0 ) ); gl_FragColor = vec4( s.rgb / s.a, 1.0 ); }`),w=p({tex:null,px:new r.Vector2},`
    uniform sampler2D tex; uniform vec2 px;
    void main() {
      vec3 c = texture2D( tex, vUv ).rgb * 4.0;
      c += texture2D( tex, vUv - px ).rgb + texture2D( tex, vUv + px ).rgb + texture2D( tex, vUv + vec2( px.x, -px.y ) ).rgb + texture2D( tex, vUv - vec2( px.x, -px.y ) ).rgb;
      gl_FragColor = vec4( c / 8.0, 1.0 );
    }`),D=p({tex:null,px:new r.Vector2},`
    uniform sampler2D tex; uniform vec2 px;
    void main() {
      vec2 h = px * 0.5;
      vec3 c = texture2D( tex, vUv + vec2( -px.x, 0.0 ) ).rgb + texture2D( tex, vUv + vec2( px.x, 0.0 ) ).rgb + texture2D( tex, vUv + vec2( 0.0, px.y ) ).rgb + texture2D( tex, vUv + vec2( 0.0, -px.y ) ).rgb;
      c += 2.0 * ( texture2D( tex, vUv + h ).rgb + texture2D( tex, vUv - h ).rgb + texture2D( tex, vUv + vec2( h.x, -h.y ) ).rgb + texture2D( tex, vUv - vec2( h.x, -h.y ) ).rgb );
      gl_FragColor = vec4( c / 12.0, 1.0 );
    }`,{blending:r.CustomBlending,blendSrc:r.OneFactor,blendDst:r.OneFactor}),U=p({tex:a[1].texture,sun:new r.Vector2,aspect:1},`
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
    }`),f=p({tex:s.texture,glow:a[0].texture,beams:d.texture,strength:0,beam:0},`
    uniform sampler2D tex; uniform sampler2D glow; uniform sampler2D beams; uniform float strength; uniform float beam;
    void main() {
      vec3 c = texture2D( tex, vUv ).rgb;
      if ( strength > 0.0 ) c += texture2D( glow, vUv ).rgb * strength;
      if ( beam > 0.0 ) c += texture2D( beams, vUv ).rgb * vec3( 1.0, 0.86, 0.64 ) * beam;
      gl_FragColor = vec4( c, 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,{toneMapped:!0}),M=new C,v=new r.Vector3,u=(c,n)=>{M.material=c,t.setRenderTarget(n),M.render(t)};let x=1,m=1;return{target:s,setSize(c,n){const l=t.getPixelRatio();x=Math.max(1,Math.floor(c*l)),m=Math.max(1,Math.floor(n*l)),s.setSize(x,m),a.forEach((e,h)=>e.setSize(Math.max(1,x>>h+2),Math.max(1,m>>h+2))),d.setSize(a[0].width,a[0].height)},aim({threshold:c,strength:n,beam:l,sunDir:e}){b.uniforms.threshold.value=c,f.uniforms.strength.value=n,i.updateMatrixWorld(),v.copy(e).transformDirection(i.matrixWorldInverse);const h=v.z<-.01;v.multiplyScalar(50).applyMatrix4(i.projectionMatrix);const _=Math.max(Math.abs(v.x),Math.abs(v.y));f.uniforms.beam.value=h?l*Math.min(1,Math.max(0,(1.5-_)*2)):0,U.uniforms.sun.value.set(v.x*.5+.5,v.y*.5+.5),U.uniforms.aspect.value=x/m},render(){t.info.autoReset=!1,t.info.reset(),t.setRenderTarget(s),t.render(o,i);const{strength:c,beam:n}=f.uniforms;if(c.value>0||n.value>0){b.uniforms.px.value.set(1/x,1/m),u(b,a[0]);const l=t.autoClear;for(let e=1;e<y;e+=1)w.uniforms.tex.value=a[e-1].texture,w.uniforms.px.value.set(.5/a[e].width,.5/a[e].height),u(w,a[e]);n.value>0&&u(U,d),t.autoClear=!1;for(let e=y-1;e>0;e-=1)D.uniforms.tex.value=a[e].texture,D.uniforms.px.value.set(1/a[e].width,1/a[e].height),u(D,a[e-1]);t.autoClear=l}u(f,null),t.info.autoReset=!0}}}
