import*as t from"three";import{EMITTERS as K,contextOf as ye}from"../world/emitters.js";import{lifeClock as ke,lifeAmounts as ue,flameFlicker as Se,swayAmount as Me,birdLoop as Be,amplitude as Ue,WRAP as Oe,LIFE_LEVELS as Pe,MOTE_VOLUMES as Te}from"./life-clock.js";const M="const float TAU = 6.2831853;",g=K.filter(r=>r.kind==="flame"),Q=K.filter(r=>r.kind==="smoke"),Y=K.find(r=>r.kind==="dust"),z=K.find(r=>r.kind==="bird"),B=5,$=7,fe=320,ce=Pe.all.motes,Fe=[18,7,18];function de(r){let n=r>>>0;return()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}export function addSwayWeights(r){const n=r.getAttribute("position"),d=n.count;let l=-1/0,y=1/0;for(let o=0;o<d;o+=1)l=Math.max(l,n.getY(o)),y=Math.min(y,n.getY(o));let A=-1/0,a=1/0,u=-1/0;for(let o=0;o<d;o+=1)n.getY(o)>l-.06&&(A=Math.max(A,n.getZ(o)));for(let o=0;o<d;o+=1)n.getY(o)<l*.8&&Math.abs(n.getX(o))>.2&&(a=Math.min(a,n.getZ(o)));for(let o=0;o<d;o+=1)Math.abs(n.getX(o))>.6&&(u=Math.max(u,n.getY(o)));const f=(A+a)/2,m=u-.05,U=new Float32Array(d);let k=1/0;for(let o=0;o<d;o+=1)n.getZ(o)>f&&n.getY(o)<m&&(k=Math.min(k,n.getY(o)));for(let o=0;o<d;o+=1){if(n.getZ(o)<=f||n.getY(o)>=m)continue;const O=Math.min(1,Math.max(0,(m-n.getY(o))/Math.max(.1,m-k)));U[o]=O*O}return r.setAttribute("sway",new t.BufferAttribute(U,1)),r}export function createLife({scene:r,calm:n=!1,level:d="all"}){const l={value:0},y={value:n?1:0},A={value:.3};let a=ue(d,n);const u=new t.Group;u.name="life",r.add(u);const f=new t.InstancedBufferGeometry,m=new t.PlaneGeometry(1,1,1,3);m.translate(0,.5,0),f.index=m.index,f.setAttribute("position",m.getAttribute("position")),f.setAttribute("uv",m.getAttribute("uv"));const U=new Float32Array(g.length*3),k=new Float32Array(g.length),o=new Float32Array(g.length);g.forEach((e,i)=>{U.set(e.at,i*3),k[i]=e.seed%1e3/1e3}),f.setAttribute("iPos",new t.InstancedBufferAttribute(U,3)),f.setAttribute("iSeed",new t.InstancedBufferAttribute(k,1));const O=new t.InstancedBufferAttribute(o,1);f.setAttribute("iOn",O),f.instanceCount=g.length;const L=new t.Mesh(f,new t.ShaderMaterial({transparent:!0,depthWrite:!1,blending:t.AdditiveBlending,fog:!1,toneMapped:!1,uniforms:{uClock:l,uCalm:y},vertexShader:`${M}
      attribute vec3 iPos; attribute float iSeed; attribute float iOn;
      uniform float uClock; uniform float uCalm;
      varying vec2 vUv; varying float vF;
      // The same three sines as flameFlicker() in life-clock.js (whole cycles per minute).
      float flicker(float c, float s) { return 0.6 + (0.2 * sin(TAU * 97.0 * c / 60.0 + s * TAU) + 0.12 * sin(TAU * 143.0 * c / 60.0 + s * 12.9) + 0.08 * sin(TAU * 211.0 * c / 60.0 + s * 4.1)) * mix(1.0, 0.1, uCalm); }
      void main() {
        vUv = uv;
        float f = flicker(uClock, iSeed);
        vF = f;
        vec4 mv = viewMatrix * vec4(iPos, 1.0);
        float h = 0.30 * (0.7 + 0.5 * f) * iOn, w = 0.13 * (0.9 + 0.2 * f) * iOn;
        float lean = sin(TAU * 41.0 * uClock / 60.0 + iSeed * 20.0 + position.y * 2.0) * 0.035 * mix(1.0, 0.1, uCalm) * position.y;
        mv.xy += vec2((position.x * w) + lean, position.y * h);
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`varying vec2 vUv; varying float vF;
      void main() {
        float y = vUv.y;
        float width = 1.6 * sqrt(clamp(y, 0.0, 1.0)) * pow(clamp(1.0 - y, 0.0, 1.0), 1.3) / 0.55; // a teardrop: narrow at the wick, full a quarter up, pointed at the tip
        float d = abs(vUv.x - 0.5) * 2.0 / max(width, 0.001);
        float body = (1.0 - smoothstep(0.25, 1.0, d)) * (1.0 - smoothstep(0.8, 1.0, y));
        vec3 col = mix(vec3(1.0, 0.93, 0.62), vec3(1.0, 0.42, 0.1), smoothstep(0.0, 0.9, y));
        gl_FragColor = vec4(col * (0.8 + 0.8 * vF), body * 0.9);
      }`}));L.frustumCulled=!1,L.renderOrder=6,u.add(L);let p=null;a.lampLight&&(p=new t.PointLight("#ffa04a",0,18,1.6),r.add(p));const I=Q.length*B,w=new t.InstancedBufferGeometry,D=new t.PlaneGeometry(1,1);w.index=D.index,w.setAttribute("position",D.getAttribute("position")),w.setAttribute("uv",D.getAttribute("uv"));const ee=new Float32Array(I*3),q=new Float32Array(I*2),R=new Float32Array(I);Q.forEach((e,i)=>{for(let s=0;s<B;s+=1){const h=i*B+s;ee.set(e.at,h*3),q[h*2]=s/B+e.seed%100/100*.1,q[h*2+1]=e.seed%997/997}}),w.setAttribute("iPos",new t.InstancedBufferAttribute(ee,3)),w.setAttribute("iSeed",new t.InstancedBufferAttribute(q,2));const te=new t.InstancedBufferAttribute(R,1);w.setAttribute("iOn",te),w.instanceCount=I;const P=new t.Mesh(w,new t.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,uniforms:{uClock:l,uWind:A,uCalm:y,uTint:{value:new t.Color("#8a8580")}},vertexShader:`${M}
      attribute vec3 iPos; attribute vec2 iSeed; attribute float iOn;
      uniform float uClock; uniform float uWind; uniform float uCalm;
      varying vec2 vUv; varying float vK; varying float vOn;
      void main() {
        vUv = uv;
        float k = fract(uClock / 12.0 + iSeed.x); // a plume loops every 12 s: five times a minute
        vK = k; vOn = iOn;
        vec3 p = iPos;
        p.y += 0.12 + k * 2.4;
        p.x += (0.25 + 1.1 * uWind) * k * k + sin(TAU * k + iSeed.y * 30.0) * 0.08 * k * mix(1.0, 0.2, uCalm);
        p.z += (0.1 + 0.4 * uWind) * k * 0.4 + cos(TAU * k + iSeed.y * 17.0) * 0.06 * k * mix(1.0, 0.2, uCalm);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float s = (0.05 + 0.55 * k) * iOn;
        mv.xy += position.xy * s;
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`uniform vec3 uTint; varying vec2 vUv; varying float vK; varying float vOn;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float a = (1.0 - smoothstep(0.0, 1.0, r)) * sin(3.14159 * vK) * (1.0 - vK) * 0.34 * vOn;
        vec3 warm = mix(vec3(1.0, 0.62, 0.3), uTint, smoothstep(0.0, 0.25, vK));
        gl_FragColor = vec4(warm, a);
      }`}));P.frustumCulled=!1,P.renderOrder=5,u.add(P);const E=new t.BufferGeometry,V=new Float32Array(fe*4),me=de(Y?.seed??1);for(let e=0;e<V.length;e+=1)V[e]=me();E.setAttribute("position",new t.BufferAttribute(new Float32Array(fe*3),3)),E.setAttribute("aSeed",new t.BufferAttribute(V,4));const X={value:new t.Vector3},Z={value:new t.Vector3(0,1,0)},W={value:0},H={value:1},T=new t.Points(E,new t.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,blending:t.AdditiveBlending,uniforms:{uClock:l,uCam:X,uSun:Z,uLit:W,uBox:{value:new t.Vector3(...Fe)},uPx:H,uColor:{value:new t.Color("#fff1d0")}},vertexShader:`${M}
      attribute vec4 aSeed;
      uniform float uClock; uniform vec3 uCam; uniform vec3 uSun; uniform float uLit; uniform vec3 uBox; uniform float uPx;
      varying float vA;
      void main() {
        // One box a minute along each axis, so the wrap of the clock is a whole number of boxes: no jump.
        vec3 drift = uBox / 60.0 * vec3(1.0, 1.0, -1.0);
        vec3 wander = vec3(sin(TAU * 11.0 * uClock / 60.0 + aSeed.w * 40.0), 0.5 * sin(TAU * 7.0 * uClock / 60.0 + aSeed.w * 71.0), cos(TAU * 13.0 * uClock / 60.0 + aSeed.w * 23.0)) * 0.35;
        vec3 q = aSeed.xyz * uBox + drift * uClock + wander;
        vec3 world = uCam + mod(q - uCam, uBox) - 0.5 * uBox;
        vec3 e = abs((world - uCam) / (0.5 * uBox));
        float edge = 1.0 - smoothstep(0.7, 1.0, max(e.x, max(e.y, e.z)));
        vec4 mv = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (0.7 + aSeed.w) * 2.2 / max(-mv.z, 0.5), 1.0, 7.0);
        vec3 view = normalize(world - uCam);
        float scatter = 0.3 + 0.9 * pow(max(dot(view, uSun), 0.0), 3.0); // brighter looking toward the sun
        float twinkle = 0.75 + 0.25 * sin(TAU * (30.0 + floor(aSeed.w * 40.0)) * uClock / 60.0 + aSeed.x * 50.0);
        vA = uLit * scatter * edge * twinkle * smoothstep(0.6, 2.5, -mv.z) * (0.25 + 0.5 * aSeed.w);
      }`,fragmentShader:`uniform vec3 uColor; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.1, 1.0, r)) * vA);
      }`}));T.frustumCulled=!1,T.renderOrder=7,u.add(T);const G=new t.BufferGeometry,J=new Float32Array(ce*4),ve=de((Y?.seed??1)^20973);for(let e=0;e<J.length;e+=1)J[e]=ve();G.setAttribute("position",new t.BufferAttribute(new Float32Array(ce*3),3)),G.setAttribute("aSeed",new t.BufferAttribute(J,4));const pe=[16,7,16],we=Te.map(e=>`inside = max(inside, inBox(world, vec3(${e.min.join(",")}), vec3(${e.max.join(",")})));`).join(`
        `),S=new t.Points(G,new t.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,blending:t.AdditiveBlending,uniforms:{uClock:l,uCam:X,uSun:Z,uLit:W,uBox:{value:new t.Vector3(...pe)},uPx:H,uColor:{value:new t.Color("#fff4d8")}},vertexShader:`${M}
      attribute vec4 aSeed;
      uniform float uClock; uniform vec3 uCam; uniform vec3 uSun; uniform float uLit; uniform vec3 uBox; uniform float uPx;
      varying float vA;
      float inBox(vec3 p, vec3 a, vec3 b) { vec3 c = step(a, p) * step(p, b); return c.x * c.y * c.z; }
      void main() {
        vec3 drift = uBox / 60.0 * vec3(0.4, 1.0, -0.3);
        vec3 wander = vec3(sin(TAU * 5.0 * uClock / 60.0 + aSeed.w * 30.0), sin(TAU * 7.0 * uClock / 60.0 + aSeed.w * 11.0), cos(TAU * 5.0 * uClock / 60.0 + aSeed.w * 19.0)) * 0.22;
        vec3 q = aSeed.xyz * uBox + drift * uClock + wander;
        vec3 world = uCam + mod(q - uCam, uBox) - 0.5 * uBox;
        float inside = 0.0;
        ${we}
        vec3 e = abs((world - uCam) / (0.5 * uBox));
        float edge = 1.0 - smoothstep(0.62, 1.0, max(e.x, max(e.y, e.z)));
        float overhead = smoothstep(16.0, 42.0, uCam.y - world.y);
        vec4 mv = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (0.6 + aSeed.w) * 2.6 / max(-mv.z, 0.5), 1.0, 6.5);
        vec3 view = normalize(world - uCam);
        float scatter = 0.2 + 0.9 * pow(max(dot(view, uSun), 0.0), 3.0);
        vA = uLit * inside * scatter * edge * (1.0 - overhead) * (0.32 + 0.5 * aSeed.w) * smoothstep(0.4, 2.0, -mv.z);
      }`,fragmentShader:`uniform vec3 uColor; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.05, 1.0, r)) * vA);
      }`}));S.frustumCulled=!1,S.renderOrder=7,S.name="colonnade-motes",u.add(S);const v=new t.InstancedBufferGeometry,he=new Float32Array([0,0,.2,0,0,-.14,-.16,0,.02,-.44,0,-.1,.16,0,.02,.44,0,-.1]);v.setAttribute("position",new t.BufferAttribute(he,3)),v.setIndex([0,1,2,2,1,3,0,4,1,4,5,1]);const ge=z?.seed??1,Ae=Array.from({length:$},(e,i)=>Be(i,ge)),oe=new Float32Array($*4),ne=new Float32Array($*4);Ae.forEach((e,i)=>{oe.set([e.laps,e.phase,e.r,e.rz],i*4),ne.set([e.dy,e.risePhase,i*.37%1,0],i*4)}),v.setAttribute("iA",new t.InstancedBufferAttribute(oe,4)),v.setAttribute("iB",new t.InstancedBufferAttribute(ne,4)),v.instanceCount=0;const xe={value:new t.Vector3(...z?.at??[0,30,0])},F=new t.Mesh(v,new t.ShaderMaterial({side:t.DoubleSide,transparent:!0,depthWrite:!1,fog:!1,uniforms:{uClock:l,uCenter:xe,uColor:{value:new t.Color("#1d1a18")},uOpacity:{value:.85}},vertexShader:`${M}
      attribute vec4 iA; attribute vec4 iB; uniform float uClock; uniform vec3 uCenter;
      void main() {
        float a = TAU * (iA.x * uClock / 60.0 + iA.y);
        float rise = TAU * (3.0 * uClock / 60.0 + iB.y);
        vec3 c = uCenter + vec3(cos(a) * iA.z, iB.x + sin(rise) * 1.5, sin(a) * iA.w);
        float heading = atan(cos(a) * iA.w, -sin(a) * iA.z);
        float flap = sin(TAU * (330.0 + floor(iB.z * 60.0)) * uClock / 60.0 + iB.z * 20.0) * 0.55;
        vec3 p = position * 1.7; // a wingspan near a metre
        p.y += abs(position.x) * flap * 1.7;
        float cs = cos(heading), sn = sin(heading);
        vec3 w = vec3(p.x * cs + p.z * sn, p.y, -p.x * sn + p.z * cs);
        gl_Position = projectionMatrix * viewMatrix * vec4(c + w, 1.0);
      }`,fragmentShader:"uniform vec3 uColor; uniform float uOpacity; void main() { gl_FragColor = vec4(uColor, uOpacity); }"}));F.frustumCulled=!1,F.renderOrder=4,u.add(F);function ie(e){a=ue(e,n),E.setDrawRange(0,a.dust),T.visible=a.dust>0,G.setDrawRange(0,a.motes??0),S.visible=(a.motes??0)>0,P.visible=a.smokePerLamp>0,!a.lampLight&&p&&(p.intensity=0)}return ie(d),{group:u,sway(e){const i=e.onBeforeCompile;return e.onBeforeCompile=(s,h)=>{i?.call(e,s,h),Object.assign(s.uniforms,{uClock:l,uWind:A,uCalm:y}),s.vertexShader=s.vertexShader.replace("void main() {",`${M}
attribute float sway;
uniform float uClock; uniform float uWind; uniform float uCalm;
void main() {`).replace("#include <begin_vertex>",`#include <begin_vertex>
            {
              vec3 origin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
              float ph = origin.x * 0.7 + origin.z * 1.3;
              float amp = (0.1 + 0.4 * clamp(uWind, 0.0, 1.0)) * mix(1.0, 0.1, uCalm);
              float billow = sin(TAU * 31.0 * uClock / 60.0 + ph + position.x * 2.5) * 0.35 + sin(TAU * 47.0 * uClock / 60.0 + ph * 1.7 + position.y * 3.0) * 0.18 + sin(TAU * 5.0 * uClock / 60.0 + ph) * 0.5;
              transformed.z += sway * amp * (0.5 + billow);
              transformed.x += sway * amp * 0.12 * sin(TAU * 37.0 * uClock / 60.0 + ph + position.y * 2.0);
              transformed.y -= sway * amp * 0.05 * abs(billow);
            }`)},e.customProgramCacheKey=(s=>()=>`${s?.()??""}-sway`)(e.customProgramCacheKey?.bind(e)),e},update(e,i,s,h){const ae=ke(e.t),x=ye(e,i.y),re=h?.seen??1/0,Ce=h?.mid??1/0,N=(c,_)=>Math.hypot(c[0]-i.x,c[2]-i.z)>_;l.value=ae,A.value=x.wind,X.value.set(i.x,i.y,i.z),Z.value.copy(s),H.value=1,W.value=Y?Y.activeWhen(x):0;let C=null,se=1/0,le=!1;g.forEach((c,_)=>{const j=N(c.at,re)?0:c.activeWhen(x);o[_]=j;const b=Math.hypot(c.at[0]-i.x,c.at[2]-i.z);j>.05&&(le=!0,b<se&&(C=c,se=b))}),O.needsUpdate=!0,L.visible=le,Q.forEach((c,_)=>{const j=N(c.at,Ce)?0:c.activeWhen(x);for(let b=0;b<B;b+=1)R[_*B+b]=b<a.smokePerLamp?j:0}),te.needsUpdate=!0,p&&(a.lampLight&&C?(p.position.set(C.at[0],C.at[1]+.35,C.at[2]),p.intensity=3.4*Se(ae,C.seed,n)*o[g.indexOf(C)]*(1-Math.min(1,x.dawn*1.2))):p.intensity=0);const be=z&&!N(z.at,re)?z.activeWhen(x):0;v.instanceCount=Math.min($,Math.round(a.birds*be)),F.visible=v.instanceCount>0,F.material.uniforms.uColor.value.set(x.dawn<.15?"#0c0b0e":"#1d1a18")},litFlames:()=>g.filter((e,i)=>o[i]>.3).map(e=>e.at),amounts:()=>({...a}),shown:()=>({flames:o.filter(e=>e>.3).length,birds:v.instanceCount,dust:T.visible?Math.round(a.dust*W.value):0,smoke:P.visible?Math.round(R.reduce((e,i)=>e+(i>.3?1:0),0)):0,motes:S.visible?a.motes:0}),swayAmount:e=>Me(e,n),amplitude:()=>Ue(n),setLevel:ie,wrap:Oe}}
