import*as e from"three";import{createAltarColumn as I}from"./altar-plume.js";import{halo as q}from"./kit.js";import{SPARK_DOT_GLSL as N,SPARK_SIZE_GLSL as K,trackHalfHeight as $}from"./spark-points.js";import{EMBER_COUNTS as A,FLAME_COUNTS as U,PYRES as S,TAPUACH as w,WOODS as j,ashHeight as Y,emberAt as W,fireGlow as Z,flameSheets as J,jit as g,pyreLogs as Q,sparkHeat as X}from"./altar-fire.js";const ee=`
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
`,L=new e.Color("#c9c4bb"),te=new e.Color("#8d8780"),B=new e.Color("#1b1612"),oe=new e.Color("#2a211c"),ae=new e.Color("#b08f66");function re(){const s=[],o=[],r=[],l=[],i=[];return{add(t,c,m,n=()=>0){t.attributes.normal||t.computeVertexNormals();const f=t.index?t.toNonIndexed():t,v=f.attributes.position,u=f.attributes.normal,a=new e.Vector3,d=new e.Vector3;for(let h=0;h<v.count;h+=1){a.fromBufferAttribute(v,h),d.fromBufferAttribute(u,h),s.push(a.x,a.y,a.z),o.push(d.x,d.y,d.z);const y=c(a,d);r.push(y.r,y.g,y.b),l.push(m(a,d)),i.push(n(a,d))}},geometry(){const t=new e.BufferGeometry;return t.setAttribute("position",new e.Float32BufferAttribute(s,3)),t.setAttribute("normal",new e.Float32BufferAttribute(o,3)),t.setAttribute("color",new e.Float32BufferAttribute(r,3)),t.setAttribute("aHeat",new e.Float32BufferAttribute(l,1)),t.setAttribute("aCoal",new e.Float32BufferAttribute(i,1)),t.computeBoundingSphere(),t}}}function P(s,o,r,l,i,t,c){const m=[s,c(0,0),o],n=[];for(let u=1;u<=i;u+=1)for(let a=0;a<t;a+=1){const d=a/t*Math.PI*2,h=u/i;m.push(s+Math.cos(d)*r*h,c(h,d),o+Math.sin(d)*l*h)}const f=(u,a)=>u===0?0:1+(u-1)*t+a%t;for(let u=0;u<i;u+=1)for(let a=0;a<t;a+=1)u===0?n.push(0,f(1,a+1),f(1,a)):n.push(f(u,a),f(u+1,a+1),f(u+1,a),f(u,a),f(u,a+1),f(u+1,a+1));const v=new e.BufferGeometry;return v.setAttribute("position",new e.Float32BufferAttribute(m,3)),v.setIndex(n),v.computeVertexNormals(),v}function ne(s){const o=w.r*1.12,r=P(w.x,w.z,o,o,12,36,(t,c)=>Y(t*o,c)+.006+.012*(1-t)),l=new e.Color,i=t=>{const c=t.x-w.x,m=t.z-w.z,n=Math.hypot(c,m),f=n/w.r;return Math.max(0,c/Math.max(1e-6,n))**2*e.MathUtils.smoothstep(f,.55,.95)};s.add(r,t=>{const c=t.y/w.h,m=.07*(g(Math.floor(t.x*7+200),Math.floor(t.z*7+200))-.5);return l.copy(te).lerp(L,Math.min(1,.3+c*1.2)).offsetHSL(0,0,m),l.lerp(B,.6*i(t))},t=>.35*i(t))}function _(s,o,r){const l=o.half[0]*1.3,i=o.half[1]*1.3,t=P(o.x,o.z,l,i,7,28,(n,f)=>.014+r*(1-n*n)+(n<1?.03*g(Math.round(f*9),Math.round(n*7))*(1-n):0)),c=n=>1-e.MathUtils.smoothstep(Math.hypot((n.x-o.x)/l,(n.z-o.z)/i),.55,.95),m=new e.Color;s.add(t,n=>m.copy(L).lerp(oe,c(n)),()=>0,n=>c(n))}function le(s,o,r){const l=new e.CylinderGeometry(o.r,o.r*(.9+.15*g(r,21)),o.len,7,1,!1);l.rotateY(g(r,22)*Math.PI),l.rotateZ(Math.PI/2),o.along==="z"&&l.rotateY(Math.PI/2),l.rotateY(o.yaw),l.translate(o.x,o.y,o.z);const i=new e.Color(j[o.wood]).offsetHSL(0,0,(g(r,23)-.5)*.06),t=new e.Color,c=new e.Vector3(o.along==="z"?0:1,0,o.along==="z"?1:0).applyAxisAngle(new e.Vector3(0,1,0),o.yaw);s.add(l,(m,n)=>{const f=Math.abs(n.dot(c))>.9,v=e.MathUtils.clamp(.5-n.y*.5,0,1),u=Math.min(1,o.char*(.55+.6*v));return f?t.copy(ae).lerp(B,Math.min(1,o.char*.9+.1)):t.copy(i).lerp(B,u)},(m,n)=>o.heat*e.MathUtils.clamp(.25-n.y*.75,0,1)*(.7+.3*g(r,24)))}function ie(){const s=re();ne(s),_(s,S[0],.08),_(s,S[1],.16),Q().forEach((i,t)=>le(s,i,t));const o={uClock:{value:0},uGlow:{value:1}},r=new e.MeshStandardMaterial({vertexColors:!0,roughness:.95,metalness:0});r.onBeforeCompile=i=>{Object.assign(i.uniforms,o),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
attribute float aHeat; attribute float aCoal; varying float vHeat; varying float vCoal; varying vec3 vHearth;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vHeat = aHeat; vCoal = aCoal; vHearth = position;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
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
}`)},r.customProgramCacheKey=()=>"altar-hearth";const l=new e.Mesh(s.geometry(),r);return l.name="altar-hearth",l.castShadow=!0,l.receiveShadow=!0,{mesh:l,uniforms:o}}function se(){const s=new e.InstancedBufferGeometry,o=new e.PlaneGeometry(1,1);s.index=o.index,s.setAttribute("position",o.getAttribute("position")),s.setAttribute("uv",o.getAttribute("uv"));const r=J(),l=new Float32Array(r.length*4),i=new Float32Array(r.length);return r.forEach((t,c)=>{l.set([t.x,t.z,t.h,t.w],c*4),i[c]=c}),s.setAttribute("iFlame",new e.InstancedBufferAttribute(l,4)),s.setAttribute("iSeed",new e.InstancedBufferAttribute(i,1)),s.instanceCount=U.all,s}export function createAltarFire({parent:s,at:o}){const r=new e.Group;r.position.set(o[0],o[1],o[2]),r.name="altar-fire";const l=ie();r.add(l.mesh);const i={value:0},t={value:0},c={value:0},m=se(),n=new e.Mesh(m,new e.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1,side:e.DoubleSide,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor,blendSrcAlpha:e.OneFactor,blendDstAlpha:e.OneMinusSrcAlphaFactor,uniforms:{uClock:i,uDay:t,uCalm:c},vertexShader:`
const float TAU = 6.2831853;
attribute vec4 iFlame; attribute float iSeed;
uniform float uClock; uniform float uCalm;
varying vec2 vUv; varying float vSeed; varying float vFlick;
void main() {
vUv = uv; vSeed = iSeed;
${ee.replace("SEED","iSeed")}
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
}`}));n.frustumCulled=!1,n.renderOrder=3,n.name="altar-flames",r.add(n);const f=new Float32Array(A.all*3),v=new Float32Array(A.all*3),u=new Float32Array(A.all),a=new e.BufferGeometry;a.setAttribute("position",new e.BufferAttribute(f,3)),a.setAttribute("color",new e.BufferAttribute(v,3)),a.setAttribute("aSize",new e.BufferAttribute(u,1)),a.setDrawRange(0,A.all);const d={value:450},h=new e.Points(a,new e.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,blending:e.AdditiveBlending,vertexColors:!0,uniforms:{uHalfH:d},vertexShader:`${K}
attribute float aSize;
varying vec3 vCol;
void main() {
vCol = color; vFade = 0.0;
vec4 mv = modelViewMatrix * vec4(position, 1.0);
gl_Position = projectionMatrix * mv;
gl_PointSize = aSize > 0.0 ? sparkPx(aSize, -mv.z) : 0.0;
}`,fragmentShader:`${N}
varying vec3 vCol; varying float vFade;
void main() { gl_FragColor = vec4(vCol, sparkDot() * vFade); }`}));$(h,d),h.frustumCulled=!1,h.renderOrder=5,h.name="altar-embers",r.add(h);const y=q("#ff9440",1,.9,r);y.position.set(S[0].x,1.4,S[0].z);const F=new e.Group;F.position.set(S[0].x,.6,S[0].z),r.add(F);const k=I(F);s.add(r);let C="all";return{group:r,plume:k,halo:y,setLevel:x=>{C=U[x]?x:"minimal",m.instanceCount=U[C],a.setDrawRange(0,A[C]),k.setLevel(C)},counts:()=>({sheets:m.instanceCount,embers:a.drawRange.count,level:C}),update(x,{day:M=0,embers:z=1,calm:G=!1}={}){i.value=x,t.value=M,c.value=G?1:0;const D=A[C];for(let p=0;p<D;p+=1){const b=W(x,p);f[p*3]=b.x,f[p*3+1]=b.y,f[p*3+2]=b.z;const[T,R,V]=X(b.k);v[p*3]=T*b.a,v[p*3+1]=R*b.a,v[p*3+2]=V*b.a,u[p]=b.a>.004?.05*(1-.45*b.k):0}a.attributes.position.needsUpdate=!0,a.attributes.color.needsUpdate=!0,a.attributes.aSize.needsUpdate=!0;const H=Z(x,G),O=.75+.55*Math.min(1,Math.max(0,z));return l.uniforms.uClock.value=x,l.uniforms.uGlow.value=(2.4-1.5*M)*(.85+.15*Math.min(H,1.4))*(.8+.3*z),y.scale.setScalar((16-9*M)*(.92+.08*Math.min(H,1.4))*(.9+.25*z)),y.material.opacity=.55-.3*M,H*O*(9-M)}}}
