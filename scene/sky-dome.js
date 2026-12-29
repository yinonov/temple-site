import*as a from"three";import{Sky as m}from"three/addons/objects/Sky.js";const t=m.SkyShader,l=`gl_FragColor = vec4( retColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>`;if(!t.fragmentShader.includes(l)||!t.fragmentShader.includes("uniform float mieDirectionalG;"))throw new Error("sky-dome: the vendored Sky shader is not the one this patch was written for (three 0.179.1)");const d=`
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
`;export function createSkyMaterial(){const e=a.UniformsUtils.clone(t.uniforms);Object.assign(e,{dawn:{value:0},envDesat:{value:0},sunDir:{value:new a.Vector3(1,0,0)},moonDir:{value:new a.Vector3(0,-1,0)},skyMix:{value:0},skyGain:{value:.85}}),e.turbidity.value=2.2,e.rayleigh.value=1.05,e.mieCoefficient.value=.0022,e.mieDirectionalG.value=.8;const n=t.fragmentShader.replace("uniform float mieDirectionalG;",`uniform float mieDirectionalG;
		uniform float dawn; uniform float envDesat; uniform vec3 sunDir; uniform vec3 moonDir; uniform float skyMix; uniform float skyGain;`).replace("void main() {",`${d}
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
			// Only when baking the light the world receives: less blue, as the sun-warmed stone bounces light into the shade
			c = mix( c, vec3( dot( c, vec3( 0.299, 0.587, 0.114 ) ) ) * vec3( 1.08, 1.0, 0.86 ), envDesat );
			gl_FragColor = vec4( c, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>`);return new a.ShaderMaterial({uniforms:e,vertexShader:t.vertexShader,fragmentShader:n,side:a.BackSide,depthWrite:!1,fog:!1})}export function setSkySun(e,n,c,s,r=null){const o=e.uniforms;o.sunDir.value.copy(n),o.sunPosition.value.copy(n).multiplyScalar(45e4),o.dawn.value=s,r&&o.moonDir.value.copy(r);const i=Math.min(1,Math.max(0,(c+1)/6));o.skyMix.value=i*i*(3-2*i)}
