import*as a from"three";import{COLUMN_COUNTS as r,SPARK_COUNTS as i,SPARK_PERIOD as y}from"./altar-column.js";import{SPARK_DOT_GLSL as _,SPARK_SIZE_GLSL as M,trackHalfHeight as K}from"./spark-points.js";const S="const float TAU = 6.2831853;";export function createAltarColumn(g,{level:x="all",calm:b=!1}={}){const s={value:0},A={value:.3},k={value:.4},w={value:b?1:0},v={value:r[x]??r.minimal},C={value:1},m={value:i[x]??i.minimal},e=new a.InstancedBufferGeometry,c=new a.PlaneGeometry(1,1);e.index=c.index,e.setAttribute("position",c.getAttribute("position")),e.setAttribute("uv",c.getAttribute("uv"));const d=new Float32Array(r.all);for(let t=0;t<d.length;t+=1)d[t]=t;e.setAttribute("iIndex",new a.InstancedBufferAttribute(d,1)),e.instanceCount=v.value;const l=new a.Mesh(e,new a.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,uniforms:{uClock:s,uWind:A,uDir:k,uCalm:w,uCount:v,uAlpha:C},toneMapped:!1,vertexShader:`${S}
      attribute float iIndex;
      uniform float uClock; uniform float uWind; uniform float uDir; uniform float uCalm; uniform float uCount;
      varying vec2 vUv; varying float vK;
      void main() {
        vUv = uv;
        float k = fract(uClock / 15.0 + iIndex / max(uCount, 1.0));
        vK = k;
        float sway = sin(TAU * uClock / 15.0) * mix(1.0, 0.15, uCalm);
        float mag = (uWind * 2.2 + sway * 0.9) * k * k;
        float ang = iIndex * 2.39996323;
        float puff = 0.55 + 0.45 * (0.5 + 0.5 * sin(TAU * k * 2.0 + iIndex * 1.7));
        float rad = k * k * 13.0 * puff;
        vec3 p = vec3(cos(uDir) * mag + cos(ang) * rad, 1.6 + k * 42.0, sin(uDir) * mag + sin(ang) * rad * 0.7);
        vec4 mvPosition = viewMatrix * modelMatrix * vec4(p, 1.0);
        mvPosition.xy += position.xy * (3.2 + k * 11.0);
        gl_Position = projectionMatrix * mvPosition;
      }`,fragmentShader:`
      varying vec2 vUv; varying float vK; uniform float uAlpha;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float soft = pow((1.0 - smoothstep(0.0, 1.0, r)), 1.8);
        float body = smoothstep(0.0, 0.05, vK) * (1.0 - smoothstep(0.72, 1.0, vK));
        vec3 warm = mix(vec3(0.45, 0.22, 0.08), vec3(0.16, 0.15, 0.14), smoothstep(0.0, 0.28, vK));
        gl_FragColor = vec4(warm, soft * body * 0.2 * uAlpha);
      }`}));l.frustumCulled=!1,l.renderOrder=4,l.name="altar-column",g.add(l);const o=new a.BufferGeometry,p=i.all;o.setAttribute("position",new a.BufferAttribute(new Float32Array(p*3),3));const h=new Float32Array(p);for(let t=0;t<p;t+=1)h[t]=t;o.setAttribute("aIndex",new a.BufferAttribute(h,1)),o.setDrawRange(0,m.value);const U={value:450},n=new a.Points(o,new a.ShaderMaterial({transparent:!0,depthWrite:!1,fog:!1,blending:a.AdditiveBlending,uniforms:{uClock:s,uCount:m,uHalfH:U},vertexShader:`${S}${M}
      attribute float aIndex;
      uniform float uClock; uniform float uCount;
      varying float vA; varying float vU;
      void main() {
        float t = uClock / ${y.toFixed(1)} + aIndex / max(uCount, 1.0);
        float whole = floor(t), k = t - whole;
        float n = mod(whole, ${(60/y).toFixed(1)});
        float on = (k < 0.7 && fract(aIndex * 0.618034 + n * 0.414214) < 0.5) ? 1.0 : 0.0;
        float u = k / 0.7, rise = 1.0 - (1.0 - u) * (1.0 - u);
        float a = aIndex * 2.4 + n * 1.3 + u * 1.2;
        float r = 0.4 + u * 1.3;
        vec3 p = vec3(cos(a) * r, 1.4 + rise * 6.5, sin(a) * r);
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = on * sparkPx(0.045 * (1.0 - 0.45 * u), -mv.z);
        vA = on * min(1.0, u / 0.05) * pow(max(1.0 - u, 0.0), 1.5);
        vU = u;
      }`,fragmentShader:`${_}
      varying float vA; varying float vU; varying float vFade;
      void main() {
        vec3 col = vU < 0.35 ? mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.45, 0.1), vU / 0.35) : mix(vec3(1.0, 0.45, 0.1), vec3(0.6, 0.12, 0.02), min(1.0, (vU - 0.35) / 0.65));
        gl_FragColor = vec4(col, sparkDot() * vA * vFade);
      }`}));return K(n,U),n.frustumCulled=!1,n.renderOrder=5,n.name="altar-sparks",g.add(n),{setLevel(t){const u=r[t]??r.minimal,f=i[t]??i.minimal;v.value=u,e.instanceCount=u,m.value=f,o.setDrawRange(0,f)},update(t,u,f,I,P=!1){s.value=t,A.value=u,k.value=f,w.value=P?1:0,C.value=.55+.2*I},counts:()=>({puffs:e.instanceCount,sparks:o.drawRange.count})}}
