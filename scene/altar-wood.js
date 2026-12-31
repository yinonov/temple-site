import*as u from"three";import{PYRES as at,WOODS as ot,girthAt as rt,jit as B,kindling as it,pyreLogs as ct,sectionAt as nt,splitFaces as st}from"./altar-fire.js";const lt=Object.keys(ot),K=0,ht=1,Z=2,C=Math.PI*2,tt=[.5,.35];let G=null;export function skinPixels(i=256){const t=new Uint8Array(i*i*4),o=(a,c)=>(a%c+c)%c,r=(a,c,w)=>{const f=Math.min(1,Math.max(0,(w-a)/(c-a)));return f*f*(3-2*f)},m=(a,c,w)=>Float32Array.from({length:a*c*2},(f,l)=>B(l,w)),h=(a,c,w)=>{const f=m(a,c,w),l=(k,S)=>f[(o(S,c)*a+o(k,a))*2];return(k,S)=>{const _=k*a,j=S*c,q=Math.floor(_),W=Math.floor(j),F=r(0,1,_-q),z=r(0,1,j-W);return(l(q,W)*(1-F)+l(q+1,W)*F)*(1-z)+(l(q,W+1)*(1-F)+l(q+1,W+1)*F)*z}},d=(a,c,w,f=.8)=>{const l=m(a,c,w);return(k,S)=>{const _=k*a,j=S*c,q=Math.floor(_),W=Math.floor(j);let F=9,z=9;for(let U=W-1;U<=W+1;U+=1)for(let V=q-1;V<=q+1;V+=1){const y=(o(U,c)*a+o(V,a))*2,R=V+.5+(l[y]-.5)*f-_,T=U+.5+(l[y+1]-.5)*f-j,D=R*R+T*T;D<F?(z=F,F=D):D<z&&(z=D)}return Math.sqrt(z)-Math.sqrt(F)}},p=h(8,8,81),A=h(20,20,82),N=h(90,60,83),O=h(10,80,84),$=h(70,9,85),P=h(26,7,86),H=d(4,13,87),J=d(4,7,88,.95),Y=h(24,18,89),Q=d(13,9,90,.6),X=d(3,7,91);for(let a=0,c=0;a<i;a+=1)for(let w=0;w<i;w+=1,c+=4){const f=w/i,l=a/i,k=(p(f,l)-.5)*.09+(A(f,l)-.5)*.04,S=N(f,l);t[c]=255*Math.min(1,Math.max(0,.72+.16*S+.14*P(f,l)-.5*r(.74,.86,$(f,l)))),t[c+1]=255*Math.min(1,r(0,.5,H(f,l+k))*(.62+.22*O(f,l)+.16*S)),t[c+2]=255*Math.min(1,(.3+.7*r(0,.3,J(f+k*1.4,l+k*1.5)))*(.5+.3*Math.round(Y(f+k,l)*3)/3+.2*S)),t[c+3]=255*Math.min(1,r(.01,.17,Q(f+k*.3,l+k*.4))*r(0,.12,X(f,l+k))*(.82+.18*S))}return t}function ft(){return G||(G=new u.DataTexture(skinPixels(),256,256,u.RGBAFormat),G.wrapS=G.wrapT=u.RepeatWrapping,G.magFilter=u.LinearFilter,G.minFilter=u.LinearMipmapLinearFilter,G.generateMipmaps=!0,G.anisotropy=4,G.needsUpdate=!0,G)}function dt(i,t){const o=st(i).map(({a:d,d:p})=>({from:d-Math.acos(p),to:d+Math.acos(p),a:d,d:p})),r=(d,p,A)=>Array.from({length:A+1},(N,O)=>d+(p-d)*O/A);if(!o.length)return[{surface:K,angles:r(0,C,t)}];if(o.length===2){const d=(o[0].a+o[1].a)/2;o[0].to=d,o[1].from=d}const m=o.at(-1),h=o[0].from+C-m.to;return[{surface:K,angles:r(m.to,m.to+h,Math.max(4,Math.round(t*h/C)))},...o.map(d=>({surface:ht,face:d.a,reach:d.d*i.r,angles:r(d.from+1e-4,d.to-1e-4,t>8?4:2)}))]}function ut(i,t,o,{sides:r,rings:m}){const h=t.r<.03,d=h?Math.min(r,r>8?5:4):t.r<.06?Math.min(r,9):r,p=h?r>8?3:1:t.r<.06?Math.min(m,6):m,A=t.along==="x"?t.yaw:Math.PI/2+t.yaw,N=new u.Vector3(Math.cos(A),t.slope,Math.sin(A)).normalize(),O=new u.Vector3().crossVectors(N,new u.Vector3(0,1,0)).normalize(),$=new u.Vector3().crossVectors(O,N),P=at.find(e=>e.id===t.pyre),H=new u.Color(ot[t.wood]).offsetHSL(0,0,(B(o,23)-.5)*.08),J=lt.indexOf(t.wood),Y=h?[]:[0,1,2].map(e=>({u:(B(o,61+e)-.5)*1.7,a:B(o,64+e)*C,h:.08+.14*B(o,67+e)})),Q=(e,n)=>Math.abs(((e-n+Math.PI)%C+C)%C-Math.PI),X=(e,n)=>1+.035*Math.sin(e*5+o)*Math.sin(n*2+o*1.7)+.025*Math.sin(e*11+n*3+o*2.3)+Y.reduce((v,L)=>v+L.h*Math.exp(-(((e-L.u)*t.len/2/(t.r*.8))**2)-(Q(n,L.a)/.5)**2),0),a=new u.Vector3,c=(e,n,v,L,x=0,M=0)=>{const s=Math.sin(v)*n,b=Math.cos(v)*n,g=e*t.len/2+x*(s+b*.6);a.set(t.x,t.y,t.z).addScaledVector(N,g).addScaledVector(O,b+t.bend*(1-e*e)).addScaledVector($,s),i.pos.push(a.x,a.y,a.z),i.log.push(g,s,b),i.col.push(H.r,H.g,H.b);const E=Math.hypot((a.x-P.x)/(P.half[0]*1.05),(a.z-P.z)/(P.half[1]*1.08)),I=1-u.MathUtils.smoothstep(E,.35,1.05);return i.wood.push(L,J+.5*B(o,24),t.char*(.42+.95*I),t.heat*(.35+.65*I)),i.r.push(t.r),i.uv.push(g/tt[0]+B(o,25),M+B(o,26)),i.pos.length/3-1},w=(e,n,v)=>i.idx.push(e,n,v),f=[(B(o,71)-.5)*.5,(B(o,72)-.5)*.5],l=e=>(e<0?f[0]*e*e*e*e*-1:f[1]*e*e*e*e)*(h?0:1),k=dt(t,d),S=[[],[]],_=Math.max(1,Math.round(C*t.r/tt[1]));for(const{surface:e,angles:n,face:v=0,reach:L=0}of k){const x=n.length,M=i.pos.length/3;for(let s=0;s<=p;s+=1){const b=-1+2*s/p;for(const g of n){const E=e===K?g/C*_:Math.tan(g-v)*L/tt[1],I=t.r*rt(t,b)*nt(t,g)*(e===K?X(b,g):1+.4*(X(b,g)-1));c(b,I,g,e,l(b),E),s===0&&S[0].push([I,g]),s===p&&S[1].push([I,g])}}for(let s=0;s<p;s+=1)for(let b=0;b<x-1;b+=1){const g=M+s*x+b,E=g+x;w(g,E,g+1),w(E,E+1,g+1)}if(k.length===1)for(let s=0;s<=p;s+=1)i.weld.push([M+s*x,M+s*x+x-1])}if(S.forEach((e,n)=>{const v=n?1:-1,L=c(v,0,0,Z,l(v)),x=e.map(([M,s])=>c(v,M,s,Z,l(v)));for(let M=0;M<x.length;M+=1){const s=x[(M+1)%x.length];n?w(L,s,x[M]):w(L,x[M],s)}}),h||t.r<.06||r<=8||B(o,73)>.6)return;const{u:j,a:q}=Y[0];if(nt(t,q)<1||Math.abs(j)>.85)return;const W=t.r*rt(t,j),F=t.r*(.26+.14*B(o,74)),z=.05+.08*B(o,75),U=(B(o,76)-.5)*.9,V=i.pos.length/3,y=7,R=(e,n,v,L=0)=>{const x=n===null?0:F*(1-.15*e/z),M=n===null?0:Math.cos(n)*x,s=n===null?0:Math.sin(n)*x,b=W*.85+e;return c(j+2*(M+e*U)/t.len,Math.hypot(b,s),q+Math.atan2(s,b),v,0,L)};for(const e of[0,W*.15+z])for(let n=0;n<=y;n+=1)R(e,n/y*C,K,n/y);for(let e=0;e<y;e+=1){const n=V+e,v=n+y+1;w(n,n+1,v),w(n+1,v+1,v)}const T=W*.15+z,D=R(T,null,Z),et=Array.from({length:y},(e,n)=>R(T,n/y*C,Z));for(let e=0;e<y;e+=1)w(D,et[e],et[(e+1)%y]);i.weld.push([V,V+y],[V+y+1,V+2*y+1])}export function woodGeometry({fine:i=!0}={}){const t={pos:[],log:[],col:[],wood:[],r:[],uv:[],idx:[],weld:[]},o=i?{sides:16,rings:14}:{sides:8,rings:4};[...ct(),...it()].forEach((p,A)=>ut(t,p,A,o));const r=new u.BufferGeometry;r.setAttribute("position",new u.Float32BufferAttribute(t.pos,3)),r.setAttribute("color",new u.Float32BufferAttribute(t.col,3)),r.setAttribute("aLog",new u.Float32BufferAttribute(t.log,3)),r.setAttribute("aWood",new u.Float32BufferAttribute(t.wood,4)),r.setAttribute("aGirth",new u.Float32BufferAttribute(t.r,1)),r.setAttribute("aSkin",new u.Float32BufferAttribute(t.uv,2)),r.setIndex(t.idx),r.computeVertexNormals();const m=r.attributes.normal,h=new u.Vector3,d=new u.Vector3;for(const[p,A]of t.weld)h.fromBufferAttribute(m,p).add(d.fromBufferAttribute(m,A)).normalize(),m.setXYZ(p,h.x,h.y,h.z),m.setXYZ(A,h.x,h.y,h.z);return r.computeBoundingSphere(),r}const mt=`
uniform float uClock; uniform float uGlow; uniform sampler2D uSkin;
varying vec3 vLog; varying vec2 vSkin; varying vec4 vWood; varying float vGirth; varying float vUnder;
float wh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float wn(vec3 p) {
vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
return mix(mix(mix(wh(i), wh(i + vec3(1,0,0)), f.x), mix(wh(i + vec3(0,1,0)), wh(i + vec3(1,1,0)), f.x), f.y),
mix(mix(wh(i + vec3(0,0,1)), wh(i + vec3(1,0,1)), f.x), mix(wh(i + vec3(0,1,1)), wh(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float barkOf(vec4 skin, float kind) { return kind < 1.0 ? skin.r : kind < 2.0 ? skin.g : skin.b; }
float endCrack(vec3 q, float r) { // drying cracks, running in from the rim toward the pith
float a = atan(q.y, q.z);
return (1.0 - smoothstep(0.0, 0.045, abs(wn(vec3(a * 1.9 + 9.0, r * 1.6, vWood.y * 31.0)) - 0.5))) * smoothstep(0.15, 0.6, r);
}
float woodHeight(vec2 at, vec3 q, float burnt) { // metres
float surface = vWood.x, kind = floor(vWood.y) + 0.01;
vec4 skin = texture2D(uSkin, at);
float h = surface < 0.5 ? barkOf(skin, kind) * (kind < 1.0 ? 0.003 : 0.011)
: surface < 1.5 ? 0.004 * wn(q * vec3(3.0, 70.0, 70.0)) + 0.002 * wn(q * vec3(14.0, 160.0, 160.0))
: -0.006 * endCrack(q, length(q.yz) / vGirth);
return mix(h, surface < 1.5 ? 0.010 * skin.a : h, burnt);
}
`,wt=`#include <color_fragment>
vec3 wq = vLog + vec3(fract(vWood.y) * 23.0, 0.0, 0.0);
float wPx = max(length(dFdx(vLog)), length(dFdy(vLog)));
float wNear = 1.0 - smoothstep(0.012, 0.05, wPx);
float wBroad = wn(wq * vec3(5.0, 12.0, 12.0)), wMid = wn(wq * vec3(17.0, 40.0, 40.0) + 5.0);
float wEdge = vWood.z + (wBroad - 0.5) * 0.45 + (wMid - 0.5) * 0.2 + vUnder * 0.12;
float wBurnt = smoothstep(0.5, 0.68, wEdge), wScorch = smoothstep(0.16, 0.55, wEdge);
vec4 wSkin = texture2D(uSkin, vSkin);
float wCrack = vWood.x < 1.5 ? 1.0 - wSkin.a : endCrack(wq, length(vLog.yz) / vGirth);
{
float kind = floor(vWood.y) + 0.01;
vec3 pale = kind < 1.0 ? vec3(0.60, 0.47, 0.29) : kind < 2.0 ? vec3(0.30, 0.175, 0.095) : vec3(0.62, 0.40, 0.19);
vec3 c;
if (vWood.x < 0.5) {
float b = barkOf(wSkin, kind);
c = diffuseColor.rgb * mix(0.28, 1.25, clamp(b, 0.0, 1.0)) * (0.8 + 0.4 * wBroad);
if (kind > 2.0) c = mix(c, c * vec3(1.3, 0.98, 0.8), smoothstep(0.5, 0.8, wMid)); // pine sheds its outer flakes and shows red
} else if (vWood.x < 1.5) {
float g = mix(0.5, wn(wq * vec3(2.0, 90.0, 90.0)), wNear);
c = pale * (0.62 + 0.5 * g) * (0.85 + 0.3 * wBroad);
} else {
float r = length(vLog.yz) / vGirth, wob = (wBroad - 0.5) * 0.12;
float ring = 0.5 + 0.5 * sin((r + wob) * vGirth * 720.0);
c = pale * (0.95 - 0.25 * mix(0.5, ring, wNear)) * mix(0.72, 1.0, smoothstep(0.0, 0.5, r));
c = mix(c, diffuseColor.rgb * 0.5, smoothstep(0.9, 0.96, r)); // the bark's edge round the cut
c *= 1.0 - 0.75 * endCrack(wq, r) * wNear;
}
c = mix(c, c * vec3(0.30, 0.20, 0.14), wScorch);
vec3 coal = mix(vec3(0.030, 0.027, 0.025), vec3(0.006), wCrack);
c = mix(c, coal, wBurnt);
// White ash, a thin broken film on the blocks' tops where the wood has burnt longest.
float ash = wBurnt * smoothstep(0.72, 1.1, vWood.z + 0.25 * vWood.w) * smoothstep(0.42, 0.72, wMid * 0.6 + wn(wq * vec3(60.0, 70.0, 70.0)) * 0.4) * (1.0 - wCrack) * (1.0 - 0.7 * vUnder);
c = mix(c, vec3(0.42, 0.40, 0.375), 0.75 * ash);
diffuseColor.rgb = c;
}`,vt=`#include <normal_fragment_maps>
if (wNear > 0.0) { // the height's slope across the pixel, as three's bump maps take it
vec3 dx = dFdx(vLog), dy = dFdy(vLog), sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
float h0 = woodHeight(vSkin, wq, wBurnt), hx = woodHeight(vSkin + dFdx(vSkin), wq + dx, wBurnt) - h0, hy = woodHeight(vSkin + dFdy(vSkin), wq + dy, wBurnt) - h0;
vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
float det = dot(sx, r1) * faceDirection;
vec3 g = sign(det) * (hx * r1 + hy * r2);
normal = normalize(abs(det) * normal - 1.3 * wNear * g);
}`,pt=`#include <emissivemap_fragment>
{
float pulse = 0.72 + 0.28 * sin(6.2831853 * (23.0 * uClock) / 60.0 + wBroad * 9.0 + vWood.y * 5.0);
float heat = vWood.w * clamp(0.25 + 0.75 * vUnder, 0.0, 1.0) * (0.45 + 0.55 * wBroad) * (0.8 + 0.2 * pulse);
heat = max(heat * (0.55 + 0.45 * wCrack), wBurnt * wCrack * vWood.w * (0.25 + 0.5 * vUnder) * pulse);
vec3 hot = mix(vec3(0.85, 0.1, 0.015), vec3(1.0, 0.5, 0.1), heat);
totalEmissiveRadiance += hot * heat * heat * uGlow;
}`;export function pyreWood(i,{fine:t=!0}={}){const o=new u.MeshStandardMaterial({vertexColors:!0,roughness:.92,metalness:0});o.onBeforeCompile=m=>{Object.assign(m.uniforms,i,{uSkin:{value:ft()}}),m.vertexShader=m.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 aLog; attribute vec4 aWood; attribute float aGirth; attribute vec2 aSkin; varying vec2 vSkin; varying vec3 vLog; varying vec4 vWood; varying float vGirth; varying float vUnder;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vLog = aLog; vSkin = aSkin; vWood = aWood; vGirth = aGirth; vUnder = clamp(0.5 - 0.5 * normal.y, 0.0, 1.0);`),m.fragmentShader=m.fragmentShader.replace("#include <common>",`#include <common>
${mt}`).replace("#include <color_fragment>",wt).replace("#include <emissivemap_fragment>",pt),t&&(m.fragmentShader=m.fragmentShader.replace("#include <normal_fragment_maps>",vt))},o.customProgramCacheKey=()=>`altar-wood-${t?"fine":"plain"}`;const r=new u.Mesh(woodGeometry({fine:t}),o);return r.name="altar-wood",r.castShadow=!0,r.receiveShadow=!0,r}
