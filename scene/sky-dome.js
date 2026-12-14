






import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";

const S = Sky.SkyShader;
const TAIL = `gl_FragColor = vec4( retColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>`;
if (!S.fragmentShader.includes(TAIL) || !S.fragmentShader.includes("uniform float mieDirectionalG;")) throw new Error("sky-dome: the vendored Sky shader is not the one this patch was written for (three 0.179.1)");


const OLD = `
vec3 oldDome( vec3 n ) {
  float h = max( n.y, 0.0 );
  vec3 flatSun = normalize( vec3( sunDir.x, 0.0001, sunDir.z ) );
  float toward = pow( max( dot( normalize( vec3( n.x, 0.0, n.z ) ), vec3( flatSun.x, 0.0, flatSun.z ) ), 0.0 ), 3.0 );
  float k = clamp( dawn * 1.2 + ( toward - 0.3 ) * 0.35 * ( 1.0 - dawn ) * step( 0.01, dawn ), 0.0, 1.0 );
  float g = pow( 1.0 - h, 2.4 );

  vec3 night = mix( vec3( 0.038, 0.040, 0.052 ), vec3( 0.17, 0.155, 0.135 ), g );
  vec3 day = mix( vec3( 0.27, 0.52, 0.86 ), vec3( 0.99, 0.9, 0.76 ), g );
  vec3 c = mix( night, day, smoothstep( 0.0, 1.0, k ) );
  float low = 1.0 - smoothstep( 0.05, 0.3, sunDir.y );
  float band = smoothstep( 0.02, 0.4, dawn ) * low;
  c += vec3( 1.0, 0.46, 0.18 ) * band * toward * exp( -h * 7.0 ) * 0.95;
  c += vec3( 0.8, 0.26, 0.44 ) * band * ( 0.3 + 0.7 * toward ) * exp( -h * 3.2 ) * 0.34;
  return c;
}
`;

export function createSkyMaterial() {
  const uniforms = THREE.UniformsUtils.clone(S.uniforms);
  Object.assign(uniforms, {
    dawn: { value: 0 }, envDesat: { value: 0 }, sunDir: { value: new THREE.Vector3(1, 0, 0) },
    moonDir: { value: new THREE.Vector3(0, -1, 0) },
    skyMix: { value: 0 }, skyGain: { value: 0.85 },
  });
  uniforms.turbidity.value = 2.2; // clear air: hard light, not a dusty wash
  uniforms.rayleigh.value = 1.05;
  uniforms.mieCoefficient.value = 0.0022;
  uniforms.mieDirectionalG.value = 0.8;
  const fragmentShader = S.fragmentShader
    .replace("uniform float mieDirectionalG;", "uniform float mieDirectionalG;\n\t\tuniform float dawn; uniform float envDesat; uniform vec3 sunDir; uniform vec3 moonDir; uniform float skyMix; uniform float skyGain;")
    .replace("void main() {", `${OLD}\n\t\tvoid main() {`)
    .replace(TAIL, `

			vec3 skyLin = min( pow( retColor, vec3( 2.2 ) ) * skyGain, vec3( 40.0 ) );

			skyLin = mix( vec3( dot( skyLin, vec3( 0.2126, 0.7152, 0.0722 ) ) ), skyLin * vec3( 1.0, 0.86, 1.0 ), 0.7 );
			vec3 c = mix( oldDome( direction ), skyLin, skyMix );
			c += vec3( 1.0, 0.82, 0.55 ) * pow( max( dot( direction, sunDir ), 0.0 ), 60.0 ) * 0.45 * smoothstep( 0.4, 0.6, dawn ) * ( 1.0 - skyMix );

			float moonUp = smoothstep( -0.04, 0.16, moonDir.y ) * ( 1.0 - smoothstep( 0.05, 0.45, dawn ) );
			c += vec3( 0.92, 0.86, 0.72 ) * pow( max( dot( direction, moonDir ), 0.0 ), 28.0 ) * 0.9 * moonUp;

			c = mix( c, vec3( dot( c, vec3( 0.299, 0.587, 0.114 ) ) ) * vec3( 1.08, 1.0, 0.86 ), envDesat );
			gl_FragColor = vec4( c, 1.0 );`);
  return new THREE.ShaderMaterial({ uniforms, vertexShader: S.vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false });
}

/** Called each frame: the sun's direction (unit), its altitude in degrees, and the moon's direction when it is up. */
export function setSkySun(material, sunDir, sunDeg, dawn, moonDir = null) {
  const u = material.uniforms;
  u.sunDir.value.copy(sunDir);
  u.sunPosition.value.copy(sunDir).multiplyScalar(450000); // Sky's own scale (its sun fade reads the height in these units)
  u.dawn.value = dawn;
  if (moonDir) u.moonDir.value.copy(moonDir);
  const k = Math.min(1, Math.max(0, (sunDeg + 1) / 6)); // -1 degrees: the old dome alone; 5 degrees and up: Sky alone
  u.skyMix.value = k * k * (3 - 2 * k);
}
