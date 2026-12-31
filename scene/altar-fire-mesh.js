import*as t from"three";import{createAltarColumn as I}from"./altar-plume.js";import{pyreWood as q}from"./altar-wood.js";import{halo as N}from"./kit.js";import{SPARK_DOT_GLSL as K,SPARK_SIZE_GLSL as $,trackHalfHeight as j}from"./spark-points.js";import{EMBER_COUNTS as A,FLAME_COUNTS as k,PYRES as C,TAPUACH as g,ashHeight as W,emberAt as Y,fireGlow as Z,flameSheets as J,jit as G,sparkHeat as Q}from"./altar-fire.js";const X=`
float s = fract(SEED * 0.37);
float flick = 0.6
+ (0.2 * sin(TAU * (97.0 * uClock) / 60.0 + s * TAU)
+ 0.12 * sin(TAU * (143.0 * uClock) / 60.0 + s * 12.9)
+ 0.08 * sin(TAU * (211.0 * uClock) / 60.0 + s * 4.1)) * mix(1.0, 0.1, uCalm);
`,E=`
float fhash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pnoise(vec2 p, float per) {
vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
float y0 = mod(i.y, per), y1 = mod(i.y + 1.0, per);
return mix(mix(fhash(vec2(i.x, y0)), fhash(vec2(i.x + 1.0, y0)), f.x), mix(fhash(vec2(i.x, y1)), fhash(vec2(i.x + 1.0, y1)), f.x), f.y);
}
`,_=new t.Color("#c9c4bb"),ee=new t.Color("#8d8780"),te=new t.Color("#1b1612"),oe=new t.Color("#2a211c");function ae(){const i=[],a=[],m=[],o=[],n=[];return{add(e,c,v,l=()=>0){e.attributes.normal||e.computeVertexNormals();const f=e.index?e.toNonIndexed():e,d=f.attributes.position,s=f.attributes.normal,r=new t.Vector3,u=new t.Vector3;for(let p=0;p<d.count;p+=1){r.fromBufferAttribute(d,p),u.fromBufferAttribute(s,p),i.push(r.x,r.y,r.z),a.push(u.x,u.y,u.z);const b=c(r,u);m.push(b.r,b.g,b.b),o.push(v(r,u)),n.push(l(r,u))}},geometry(){const e=new t.BufferGeometry;return e.setAttribute("position",new t.Float32BufferAttribute(i,3)),e.setAttribute("normal",new t.Float32BufferAttribute(a,3)),e.setAttribute("color",new t.Float32BufferAttribute(m,3)),e.setAttribute("aHeat",new t.Float32BufferAttribute(o,1)),e.setAttribute("aCoal",new t.Float32BufferAttribute(n,1)),e.computeBoundingSphere(),e}}}function D(i,a,m,o,n,e,c){const v=[i,c(0,0),a],l=[];for(let s=1;s<=n;s+=1)for(let r=0;r<e;r+=1){const u=r/e*Math.PI*2,p=s/n;v.push(i+Math.cos(u)*m*p,c(p,u),a+Math.sin(u)*o*p)}const f=(s,r)=>s===0?0:1+(s-1)*e+r%e;for(let s=0;s<n;s+=1)for(let r=0;r<e;r+=1)s===0?l.push(0,f(1,r+1),f(1,r)):l.push(f(s,r),f(s+1,r+1),f(s+1,r),f(s,r),f(s,r+1),f(s+1,r+1));const d=new t.BufferGeometry;return d.setAttribute("position",new t.Float32BufferAttribute(v,3)),d.setIndex(l),d.computeVertexNormals(),d}function re(i){const a=g.r*1.12,m=D(g.x,g.z,a,a,12,36,(e,c)=>W(e*a,c)+.006+.012*(1-e)),o=new t.Color,n=e=>{const c=e.x-g.x,v=e.z-g.z,l=Math.hypot(c,v),f=l/g.r;return Math.max(0,c/Math.max(1e-6,l))**2*t.MathUtils.smoothstep(f,.55,.95)};i.add(m,e=>{const c=e.y/g.h,v=.07*(G(Math.floor(e.x*7+200),Math.floor(e.z*7+200))-.5);return o.copy(ee).lerp(_,Math.min(1,.3+c*1.2)).offsetHSL(0,0,v),o.lerp(te,.6*n(e))},e=>.35*n(e))}function L(i,a,m){const o=a.half[0]*1.3,n=a.half[1]*1.3,e=D(a.x,a.z,o,n,7,28,(l,f)=>.014+m*(1-l*l)+(l<1?.03*G(Math.round(f*9),Math.round(l*7))*(1-l):0)),c=l=>1-t.MathUtils.smoothstep(Math.hypot((l.x-a.x)/o,(l.z-a.z)/n),.55,.95),v=new t.Color;i.add(e,l=>v.copy(_).lerp(oe,c(l)),()=>0,l=>c(l))}function ne(){const i=ae();re(i),L(i,C[0],.08),L(i,C[1],.16);const a={uClock:{value:0},uGlow:{value:1}},m=new t.MeshStandardMaterial({vertexColors:!0,roughness:.95,metalness:0});m.onBeforeCompile=n=>{Object.assign(n.uniforms,a),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute float aHeat; attribute float aCoal; varying float vHeat; varying float vCoal; varying vec3 vHearth;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vHeat = aHeat; vCoal = aCoal; vHearth = position;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
uniform float uClock; uniform float uGlow; varying float vHeat; varying float vCoal; varying vec3 vHearth;
${E}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
{
vec2 q = vHearth.xz;
float n = pnoise(q * 3.1, 1000.0) * 0.6 + pnoise(q * 8.3 + 17.0, 1000.0) * 0.4;
float pulse = 0.72 + 0.28 * sin(6.2831853 * (23.0 * uClock) / 60.0 + n * 9.0);
float coal = vCoal * smoothstep(0.42, 0.72, n) * pulse;
float heat = max(vHeat * (0.45 + 0.55 * n) * (0.8 + 0.2 * pulse), coal);
vec3 hot = mix(vec3(0.85, 0.1, 0.015), vec3(1.0, 0.5, 0.1), heat);
totalEmissiveRadiance += hot * heat * heat * uGlow;
diffuseColor.rgb *= 1.0 - 0.5 * coal;
}`)},m.customProgramCacheKey=()=>"altar-hearth";const o=new t.Mesh(i.geometry(),m);return o.name="altar-hearth",o.castShadow=!0,o.receiveShadow=!0,{mesh:o,uniforms:a}}function le(){const i=new t.InstancedBufferGeometry,a=new t.PlaneGeometry(1,1);i.index=a.index,i.setAttribute("position",a.getAttribute("position")),i.setAttribute("uv",a.getAttribute("uv"));const m=J(),o=new Float32Array(m.length*4),n=new Float32Array(m.length);return m.forEach((e,c)=>{o.set([e.x,e.z,e.h,e.w],c*4),n[c]=c}),i.setAttribute("iFlame",new t.InstancedBufferAttribute(o,4)),i.setAttribute("iSeed",new t.InstancedBufferAttribute(n,1)),i.instanceCount=k.all,i}export function createAltarFire({parent:i,at:a,fine:m=!0}){const o=new t.Group;o.position.set(a[0],a[1],a[2]),o.name="altar-fire";const n=ne();o.add(n.mesh,q(n.uniforms,{fine:m}));const e={value:0},c={value:0},v={value:0},l=le(),f=new t.Mesh(l,new t.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1,side:t.DoubleSide,blending:t.CustomBlending,blendEquation:t.AddEquation,blendSrc:t.OneFactor,blendDst:t.OneMinusSrcAlphaFactor,blendSrcAlpha:t.OneFactor,blendDstAlpha:t.OneMinusSrcAlphaFactor,uniforms:{uClock:e,uDay:c,uCalm:v},vertexShader:`
const float TAU = 6.2831853;
attribute vec4 iFlame; attribute float iSeed;
uniform float uClock; uniform float uCalm;
varying vec2 vUv; varying float vSeed; varying float vFlick;
void main() {
vUv = uv; vSeed = iSeed;
${X.replace("SEED","iSeed")}
vFlick = flick;
vec4 mv = modelViewMatrix * vec4(iFlame.x, 0.1, iFlame.y, 1.0);
vec3 upV = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
float L = length(upV.xy);
vec2 up = L > 0.001 ? upV.xy / L : vec2(0.0, 1.0);
vec2 right = vec2(up.y, -up.x);
float h = iFlame.z * (0.86 + 0.28 * flick) * max(L, 0.4);
mv.xy += right * position.x * iFlame.w + up * (position.y + 0.5) * h;
gl_Position = projectionMatrix * mv;
}`,fragmentShader:`
uniform float uClock; uniform float uDay;
varying vec2 vUv; varying float vSeed; varying float vFlick;
${E}
void main() {
float y = vUv.y, sd = vSeed * 1.73;
// 4 and 8 cells/s: 15 and 30 periods of 16 a minute.
float n = pnoise(vec2(vUv.x * 3.0 + sd, y * 4.0 - uClock * 4.0), 16.0) * 0.62
+ pnoise(vec2(vUv.x * 7.0 - sd, y * 9.0 - uClock * 8.0), 16.0) * 0.38;
float x = (vUv.x - 0.5) * 2.0 + (n - 0.5) * 0.95 * y;
float w = pow(max(1.0 - y, 0.0), 0.85) * (0.6 + 0.4 * smoothstep(0.0, 0.3, y));
float d = abs(x) / max(w, 0.001);
float shape = 1.0 - smoothstep(0.45, 1.0, d);
float body = shape * smoothstep(0.0, 0.08, y) * clamp((n * 1.25 + 0.42 - y) * 2.2, 0.0, 1.0);
float core = (1.0 - smoothstep(0.0, 0.6, d)) * (1.0 - smoothstep(0.05, 0.55, y)) * smoothstep(0.0, 0.06, y);
vec3 col = mix(vec3(0.75, 0.13, 0.02), vec3(1.0, 0.5, 0.1), smoothstep(0.05, 0.6, body));
col = mix(col, vec3(1.0, 0.9, 0.62), core);
float bright = mix(2.1, 1.15, uDay) * (0.75 + 0.4 * vFlick);
float cover = mix(0.3, 0.85, uDay);
gl_FragColor = vec4(col * body * bright, body * cover);
}`}));f.frustumCulled=!1,f.renderOrder=3,f.name="altar-flames",o.add(f);const d=new Float32Array(A.all*3),s=new Float32Array(A.all*3),r=new Float32Array(A.all),u=new t.BufferGeometry;u.setAttribute("position",new t.BufferAttribute(d,3)),u.setAttribute("color",new t.BufferAttribute(s,3)),u.setAttribute("aSize",new t.BufferAttribute(r,1)),u.setDrawRange(0,A.all);const p={value:450},b=new t.Points(u,new t.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,blending:t.AdditiveBlending,vertexColors:!0,uniforms:{uHalfH:p},vertexShader:`${$}
attribute float aSize;
varying vec3 vCol;
void main() {
vCol = color; vFade = 0.0;
vec4 mv = modelViewMatrix * vec4(position, 1.0);
gl_Position = projectionMatrix * mv;
gl_PointSize = aSize > 0.0 ? sparkPx(aSize, -mv.z) : 0.0;
}`,fragmentShader:`${K}
varying vec3 vCol; varying float vFade;
void main() { gl_FragColor = vec4(vCol, sparkDot() * vFade); }`}));j(b,p),b.frustumCulled=!1,b.renderOrder=5,b.name="altar-embers",o.add(b);const M=N("#ff9440",1,.9,o);M.position.set(C[0].x,1.4,C[0].z);const F=new t.Group;F.position.set(C[0].x,.6,C[0].z),o.add(F);const B=I(F);i.add(o);let w="all";return{group:o,plume:B,halo:M,setLevel:y=>{w=k[y]?y:"minimal",l.instanceCount=k[w],u.setDrawRange(0,A[w]),B.setLevel(w)},counts:()=>({sheets:l.instanceCount,embers:u.drawRange.count,level:w}),update(y,{day:S=0,embers:H=1,calm:U=!1}={}){e.value=y,c.value=S,v.value=U?1:0;const P=A[w];for(let h=0;h<P;h+=1){const x=Y(y,h);d[h*3]=x.x,d[h*3+1]=x.y,d[h*3+2]=x.z;const[R,T,V]=Q(x.k);s[h*3]=R*x.a,s[h*3+1]=T*x.a,s[h*3+2]=V*x.a,r[h]=x.a>.004?.05*(1-.45*x.k):0}u.attributes.position.needsUpdate=!0,u.attributes.color.needsUpdate=!0,u.attributes.aSize.needsUpdate=!0;const z=Z(y,U),O=.75+.55*Math.min(1,Math.max(0,H));return n.uniforms.uClock.value=y,n.uniforms.uGlow.value=(2.4-1.5*S)*(.85+.15*Math.min(z,1.4))*(.8+.3*H),M.scale.setScalar((16-9*S)*(.92+.08*Math.min(z,1.4))*(.9+.25*H)),M.material.opacity=.55-.3*S,z*O*(9-S)}}}
