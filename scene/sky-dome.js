import*as t from"three";import{Sky as m}from"three/addons/objects/Sky.js";const a=m.SkyShader,l=`gl_FragColor = vec4( retColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>`;if(!a.fragmentShader.includes(l)||!a.fragmentShader.includes("uniform float mieDirectionalG;"))throw new Error("sky-dome: the vendored Sky shader is not the one this patch was written for (three 0.179.1)");const v=`
vec3 oldDome( vec3 n ) {
  float h = max( n.y, 0.0 );
  vec3 flatSun = normalize( vec3( sunDir.x, 0.0001, sunDir.z ) );
  float toward = pow( max( dot( normalize( vec3( n.x, 0.0, n.z ) ), vec3( flatSun.x, 0.0, flatSun.z ) ), 0.0 ), 3.0 );
  float k = clamp( dawn * 1.2 + ( toward - 0.3 ) * 0.35 * ( 1.0 - dawn ) * step( 0.01, dawn ), 0.0, 1.0 );
  float g = pow( 1.0 - h, 2.4 );
  // Moonlight: a dim warm grey, lighter at the horizon, never the old blue-black.
  vec3 night = mix( vec3( 0.038, 0.040, 0.052 ), vec3( 0.17, 0.155, 0.135 ), g );
  vec3 day = mix( vec3( 0.27, 0.52, 0.86 ), vec3( 0.99, 0.9, 0.76 ), g );
  vec3 c = mix( night, day, smoothstep( 0.0, 1.0, k ) );
  float low = 1.0 - smoothstep( 0.05, 0.3, sunDir.y );
  float band = smoothstep( 0.02, 0.4, dawn ) * low;
  c += vec3( 1.0, 0.46, 0.18 ) * band * toward * exp( -h * 7.0 ) * 0.95;
  c += vec3( 0.8, 0.26, 0.44 ) * band * ( 0.3 + 0.7 * toward ) * exp( -h * 3.2 ) * 0.34;
  return c;
}
`,d=`
uniform vec3 cloud;
float ch( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float cn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( ch( i ), ch( i + vec2( 1.0, 0.0 ) ), f.x ), mix( ch( i + vec2( 0.0, 1.0 ) ), ch( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
const mat2 CT = mat2( 1.6, 1.2, -1.2, 1.6 );
float cf3( vec2 p ) { float v = 0.5 * cn( p ); p = CT * p + 3.1; v += 0.25 * cn( p ); p = CT * p + 3.1; return v + 0.125 * cn( p ); }
float cf6( vec2 p ) { float v = cf3( p ); p = CT * ( CT * ( CT * p + 3.1 ) + 3.1 ) + 3.1; return v + 0.125 * cf3( p ); }
vec3 clouded( vec3 c, vec3 n ) {
  float up = smoothstep( 0.02, 0.14, n.y ) * smoothstep( -0.05, 0.04, sunDir.y );
  if ( cloud.z <= 0.0 || up <= 0.0 ) return c;
  vec2 q = n.xz / ( n.y + 0.16 ) * 1.15 + cloud.xy;
  vec2 w = q + vec2( cf3( q * 1.3 ), cf3( q * 1.3 + 5.0 ) ) * 0.55;
  float d = cf6( w ), edge = 0.64 - 0.14 * cloud.z, cover = smoothstep( edge, edge + 0.17, d ) * up;
  if ( cover <= 0.0 ) return c;
  float lit = clamp( 0.74 + ( cf3( w ) - cf3( w + normalize( sunDir.xz + 1e-4 ) * 0.16 ) ) * 2.6 - smoothstep( edge + 0.08, edge + 0.34, d ) * 0.32, 0.3, 1.1 );
  float high = smoothstep( 0.02, 0.32, sunDir.y );
  vec3 col = mix( mix( vec3( 0.30, 0.27, 0.34 ), vec3( 0.42, 0.48, 0.58 ), high ), mix( vec3( 1.05, 0.60, 0.38 ), vec3( 1.15, 1.1, 1.02 ), high ), lit );
  return mix( c, col * mix( 0.35, 1.0, smoothstep( -0.04, 0.12, sunDir.y ) ), cover * 0.92 );
}
`;export const cloudsAt=(o,e)=>[9+40*o+e*.16,9+40*(o*7.31%1)+e*.03,.55+.45*(o*3.17%1)];export function createSkyMaterial({clouds:o=!1}={}){const e=t.UniformsUtils.clone(a.uniforms);Object.assign(e,{dawn:{value:0},envDesat:{value:0},sunDir:{value:new t.Vector3(1,0,0)},moonDir:{value:new t.Vector3(0,-1,0)},cloud:{value:new t.Vector3},skyMix:{value:0},skyGain:{value:.85}}),e.turbidity.value=2.2,e.rayleigh.value=1.05,e.mieCoefficient.value=.0022,e.mieDirectionalG.value=.8;const c=a.fragmentShader.replace("uniform float mieDirectionalG;",`uniform float mieDirectionalG;
		uniform float dawn; uniform float envDesat; uniform vec3 sunDir; uniform vec3 moonDir; uniform float skyMix; uniform float skyGain;`).replace("void main() {",`${v}${o?d:""}
		void main() {`).replace(l,`
			// Sky's colour is display-referred (it applies its own gamma): back to linear, the disc held below a glare the bloom can spread.
			vec3 skyLin = min( pow( retColor, vec3( 2.2 ) ) * skyGain, vec3( 40.0 ) );
			// The Preetham day sky comes out cyan on a screen (too much green in the blue); it is pulled toward a deeper, calmer blue.
			skyLin = mix( vec3( dot( skyLin, vec3( 0.2126, 0.7152, 0.0722 ) ) ), skyLin * vec3( 1.0, 0.86, 1.0 ), 0.7 );
			vec3 c = mix( oldDome( direction ), skyLin, skyMix );
			c += vec3( 1.0, 0.82, 0.55 ) * pow( max( dot( direction, sunDir ), 0.0 ), 60.0 ) * 0.45 * smoothstep( 0.4, 0.6, dawn ) * ( 1.0 - skyMix );
			// A warm moon glow. Tight, so the night sky stays dark and the hills still read against it.
			float moonUp = smoothstep( -0.04, 0.16, moonDir.y ) * ( 1.0 - smoothstep( 0.05, 0.45, dawn ) );
			c += vec3( 0.92, 0.86, 0.72 ) * pow( max( dot( direction, moonDir ), 0.0 ), 28.0 ) * 0.9 * moonUp;
${o?"			if ( envDesat <= 0.0 ) c = clouded( c, direction );":""}
			// Only when baking the light the world receives: less blue, as the sun-warmed stone bounces light into the shade
			c = mix( c, vec3( dot( c, vec3( 0.299, 0.587, 0.114 ) ) ) * vec3( 1.08, 1.0, 0.86 ), envDesat );
			gl_FragColor = vec4( c, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>`);return new t.ShaderMaterial({uniforms:e,vertexShader:a.vertexShader,fragmentShader:c,side:t.BackSide,depthWrite:!1,fog:!1})}export function setSkySun(o,e,c,s,r=null){const n=o.uniforms;n.sunDir.value.copy(e),n.sunPosition.value.copy(e).multiplyScalar(45e4),n.dawn.value=s,r&&n.moonDir.value.copy(r);const i=Math.min(1,Math.max(0,(c+1)/6));n.skyMix.value=i*i*(3-2*i)}
