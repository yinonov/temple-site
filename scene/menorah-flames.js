import*as t from"three";const u=.46;export function menorahFlames(n){const i=new t.PlaneGeometry(1,1),e=new t.InstancedBufferGeometry;e.index=i.index,e.setAttribute("position",i.attributes.position),e.setAttribute("uv",i.attributes.uv);const v=new t.InstancedBufferAttribute(new Float32Array(n.length*3),3),s=new t.InstancedBufferAttribute(new Float32Array(n.length),1);e.setAttribute("at",v),e.setAttribute("on",s),e.instanceCount=n.length;const d={gain:{value:1}},o=new t.Mesh(e,new t.ShaderMaterial({transparent:!0,depthWrite:!1,blending:t.AdditiveBlending,fog:!1,uniforms:d,vertexShader:`attribute vec3 at; attribute float on; varying vec2 vP; varying float vOn;
      void main() {
        vOn = on; vP = position.xy * ${u.toFixed(2)};
        vec4 mv = viewMatrix * vec4( at, 1.0 );
        vec3 up = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz; // a flame stands up, however the head is held
        mv.xyz += vec3( 1.0, 0.0, 0.0 ) * vP.x + normalize( vec3( 0.0, up.y, up.z ) ) * vP.y;
        mv.xyz += normalize( - mv.xyz ) * 0.06; // clear of the lamp's own rim
        gl_Position = on > 0.01 ? projectionMatrix * mv : vec4( 2.0, 2.0, 2.0, 1.0 );
      }`,fragmentShader:`uniform float gain; varying vec2 vP; varying float vOn;
      void main() {
        float h = 0.075 * ( 0.75 + 0.3 * vOn ), y = ( vP.y + 0.012 ) / h, k = clamp( y, 0.0, 1.0 );
        float wide = 0.0165 * 2.6 * pow( k, 0.55 ) * pow( 1.0 - k, 0.9 ) + 1e-5, d = abs( vP.x ) / wide, px = fwidth( vP.x ) / wide;
        float body = ( 1.0 - smoothstep( 1.0 - 0.45 - px, 1.0 + px, d ) ) * step( 0.0, y ) * step( y, 1.0 );
        vec3 c = mix( vec3( 1.0, 0.80, 0.42 ), vec3( 1.0, 0.52, 0.14 ), smoothstep( 0.45, 1.0, k ) ) * body * 2.6;
        float r = length( vP - vec2( 0.0, h * 0.4 ) ) / ${(u/2-.035).toFixed(3)}, halo = pow( max( 1.0 - r, 0.0 ), 3.0 );
        c += vec3( 1.0, 0.56, 0.2 ) * halo * 0.34;
        gl_FragColor = vec4( c * vOn * gain, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));o.name="menorah-flames",o.frustumCulled=!1,o.renderOrder=6;const c={mesh:o,places:n,place(l){l.forEach((a,r)=>{n[r].copy(a),v.setXYZ(r,a.x,a.y,a.z)}),v.needsUpdate=!0},update(l,a=1){l.forEach((r,m)=>{s.array[m]=r}),s.needsUpdate=!0,d.gain.value=1/a}};return c.place(n),c}
