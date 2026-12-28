import*as t from"three";import{GLTFLoader as p}from"three/addons/loaders/GLTFLoader.js";const c=new URL("../assets/props/backdrop-olives/",import.meta.url).href,f=3e4,g=7e3,S="varying vec2 vUv; varying vec3 d; void main(){ vUv = uv; d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",y=`
  uniform sampler2D tColor; uniform sampler2D tData; uniform vec3 uSunDir, uHemi, uSun, uFog; uniform float uHaze;
  varying vec2 vUv; varying vec3 d;
  void main(){
    vec4 c = texture2D(tColor, vUv); vec4 q = texture2D(tData, vUv);
    if (c.a < 0.01) discard;
    vec3 n = vec3(q.g * 2.0 - 1.0, 0.0, q.b * 2.0 - 1.0);
    n.y = sqrt(max(0.0, 1.0 - dot(n, n)));
    float dist = q.r * ${f.toFixed(1)};
    vec3 lit = c.rgb * (uHemi + uSun * max(dot(n, uSunDir), 0.0)) * 0.3183;
    float amt = (1.0 - exp(-dist / ${g.toFixed(1)})) * uHaze;
    vec3 col = mix(lit, uFog, amt);
    gl_FragColor = vec4(col, c.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;export function buildBackdrop({raise:v=0}={}){const n=new t.Group,u=new t.ShaderMaterial({side:t.FrontSide,transparent:!0,depthWrite:!1,fog:!1,vertexShader:S,fragmentShader:y,uniforms:{tColor:{value:null},tData:{value:null},uSunDir:{value:new t.Vector3(1,0,0)},uHemi:{value:new t.Vector3},uSun:{value:new t.Vector3},uFog:{value:new t.Vector3},uHaze:{value:1}}}),d=new t.TextureLoader,m=new p,i=(e,a)=>d.loadAsync(c+e).then(o=>(o.flipY=!1,a&&(o.colorSpace=t.SRGBColorSpace),o.anisotropy=4,o));return Promise.all([m.loadAsync(c+"backdrop-olives.glb"),i("color.webp",!0),i("data.webp",!1)]).then(([e,a,o])=>{let r=null;e.scene.traverse(s=>{s.isMesh&&!r&&(r=s.geometry)});const l=new t.Mesh(r,u);l.renderOrder=-1,l.frustumCulled=!1,l.position.y=v,n.add(l),u.uniforms.tColor.value=a,u.uniforms.tData.value=o,n.userData.ready=!0}).catch(e=>console.warn("backdrop failed",e)),n.userData.update=(e,a,o)=>{const r=u.uniforms;r.uSunDir.value.copy(a),r.uHemi.value.set(...e.hemi.color).multiplyScalar(e.hemi.intensity),r.uSun.value.set(...e.sun.color).multiplyScalar(e.sun.intensity),r.uFog.value.set(o.r,o.g,o.b)},n}
