const t=e=>Number(e).toFixed(3);let p=!1;export const setRelief=e=>{p=!!e},reliefOn=()=>p;const o=(e,a)=>`
  float slabH( vec2 p ) {
    float r = floor( p.y / ${t(e)} ), L = ${a?"1.4 + 1.0":"0.9 + 0.9"} * h21( vec2( r, 3.0 ) ), sx = p.x / L + h21( vec2( r, 7.0 ) );
    vec2 id = vec2( floor( sx ), r ), f = vec2( fract( sx ) * L, fract( p.y / ${t(e)} ) * ${t(e)} );
    vec2 e = min( f, vec2( L, ${t(e)} ) - f )${a?"":" + ( vn( p * 9.0 ) - 0.5 ) * 0.022"};
    vec2 tilt = vec2( h21( id + 1.7 ), h21( id + 8.3 ) ) - 0.5;
    return dot( f, tilt ) * ${a?"0.007":"0.018"} - ${a?"0.007":"0.018"} * exp( - max( min( e.x, e.y ), 0.0 ) * ${a?"70.0":"45.0"} )
      + ${a?"0.0012":"0.005"} * vn( p * 2.1 )${a?"":" + 0.0014 * vn( p * 11.0 )"};
  }`,f=e=>`
  float wallL( float r ) { return ${t(e*2.1)} * ( 0.65 + 0.7 * h21( vec2( r, 3.0 ) ) ); }
  vec4 wallB( vec2 p ) { float r = floor( p.y / ${t(e)} ), L = wallL( r ), sx = p.x / L + h21( vec2( r, 7.0 ) ); return vec4( fract( sx ) * L, fract( p.y / ${t(e)} ) * ${t(e)}, floor( sx ), r ); }
  float wallH( vec2 p ) {
    vec4 b = wallB( p );
    vec2 e = min( b.xy, vec2( wallL( b.w ), ${t(e)} ) - b.xy ) + ( vn( p * 7.0 ) - 0.5 ) * 0.010, tilt = vec2( h21( b.zw + 1.7 ), h21( b.zw + 8.3 ) ) - 0.5;
    float d = max( min( e.x, e.y ), 0.0 );
    return dot( b.xy, tilt ) * 0.024 - 0.022 * exp( - d * 38.0 ) + 0.006 * smoothstep( 0.04, 0.10, d ) + 0.010 * vn( p * 2.3 ) + 0.003 * vn( p * 9.0 );
  }`;export function carve(e,{slabs:a=0,marble:l=!1,courses:v=0}){let n=e.fragmentShader;a>0&&(n=n.replace("float segDist(",`${o(a,l)}
          float segDist(`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        {
          float fr = max( fwidth( vWp.x ), fwidth( vWp.z ) ), k = ( 1.0 - smoothstep( 0.05, 0.35, fr ) ) * step( 0.7, vWn.y );
          if ( k > 0.0 ) {
            float eps = max( 0.006, fr * 0.8 ), h0 = slabH( vWp.xz );
            vec2 g = vec2( slabH( vWp.xz + vec2( eps, 0.0 ) ), slabH( vWp.xz + vec2( 0.0, eps ) ) ) - h0;
            normal = normalize( normal + ( viewMatrix * vec4( - g.x, 0.0, - g.y, 0.0 ) ).xyz * ( k * 1.5 / eps ) );
          }
        }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        {
          float rub = vn( vWp.xz * 0.9 ) * 0.6 + vn( vWp.xz * 4.0 ) * 0.4, stain = vn( vWp.xz * 0.35 + 40.0 ) * 0.6 + vn( vWp.xz * 1.7 ) * 0.4;
          roughnessFactor *= mix( ${l?"0.78, 0.96":"0.8, 1.05"}, smoothstep( 0.25, 0.75, rub ) );
          diffuseColor.rgb *= ${l?"0.95 + 0.08":"0.86 + 0.24"} * smoothstep( 0.2, 0.8, stain );
        }`)),v>0&&(n=n.replace("float segDist(",`${f(v)}
          float segDist(`).replace("#include <map_fragment>",`#include <map_fragment>
        if ( abs( vWn.y ) < 0.3 ) {
          vec2 p = vec2( abs( vWn.x ) > abs( vWn.z ) ? vWp.z : vWp.x, vWp.y ), fw = fwidth( p );
          vec4 b = wallB( p );
          float L = wallL( b.w );
          vec2 e = min( b.xy, vec2( L, ${t(v)} ) - b.xy ), seen = 1.0 - smoothstep( vec2( 0.12, 0.10 ), vec2( 0.55, 0.42 ) , fw / vec2( L, ${t(v)} ) );
          vec2 line = ( 1.0 - smoothstep( vec2( 0.008 ), 0.014 + fw, e ) ) * seen * mix( vec2( 1.0 ), vec2( 0.55 ), smoothstep( 0.03, 0.25, fw ) );
          float th = mix( h21( vec2( b.w, 21.0 ) ), h21( b.zw + 21.0 ), seen.x );
          vec3 tone = mix( vec3( 0.91, 0.875, 0.79 ), vec3( 1.0, 0.975, 0.925 ), mix( 0.6, th, seen.y ) );
          tone *= 0.88 + 0.18 * smoothstep( 0.22, 0.75, vn( p * 0.33 ) * 0.6 + vn( p * 1.6 + 9.0 ) * 0.4 );
          tone *= 1.0 - 0.07 * vn( p * 13.0 ) * ( 1.0 - smoothstep( 0.03, 0.12, max( fw.x, fw.y ) ) );
          diffuseColor.rgb = diffuse * tone * ( 1.0 - 0.30 * max( line.x, line.y ) );
        }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        if ( abs( vWn.y ) < 0.3 ) {
          bool side = abs( vWn.x ) > abs( vWn.z );
          vec2 p = vec2( side ? vWp.z : vWp.x, vWp.y ), fw = fwidth( p );
          float k = 1.0 - smoothstep( 0.08, 0.4, max( fw.x, fw.y ) );
          normal = nonPerturbedNormal;
          if ( k > 0.0 ) {
            float eps = max( 0.008, max( fw.x, fw.y ) * 0.7 ), h0 = wallH( p );
            vec2 g = vec2( wallH( p + vec2( eps, 0.0 ) ), wallH( p + vec2( 0.0, eps ) ) ) - h0;
            normal = normalize( normal + ( viewMatrix * vec4( side ? vec3( 0.0, - g.y, - g.x ) : vec3( - g.x, - g.y, 0.0 ), 0.0 ) ).xyz * ( k * 1.4 / eps ) );
          }
        }`)),e.fragmentShader=n}
