



import * as THREE from "three";
import { loadTexture, meshLoader } from "./textures.js";
import { glow } from "./kit.js";

const PROPS = new URL("../assets/props/", import.meta.url).href;


const NEAR = 80, INSIDE = 45;
let sheet = null;
const carved = () => (sheet ??= {
  normalMap: loadTexture("props/vessels/trim-normal.jpg", { flipY: false, wrap: true }),
  map: loadTexture("props/vessels/trim-dark.jpg", { srgb: true, flipY: false, wrap: true }),
});


export const carvedMaterial = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, ...carved(), vertexColors: true, ...extra });






function hallLight(renderer) {
  const room = new THREE.Scene(), made = [];
  const wall = (color, k, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); room.add(m); made.push(m);
  };
  const X = Math.PI / 2;
  wall("#ffe9bd", 1.15, 24, 24, 5, 11, -5); wall("#ffe9bd", 1.25, 24, 24, 5, 11, 7); // north and south
  wall("#c9a25c", 0.5, 24, 12, 5, -1, 1, 0, X); wall("#f3dcae", 0.6, 24, 12, 5, 23, 1, 0, X);
  wall("#2a3f8f", 0.8, 12, 24, -7, 11, 1, X); wall("#ffe9bd", 0.9, 12, 24, 17, 11, 1, X);
  wall("#fff6e6", 8, 5.6, 12, 16.8, 5, 1, X); // the great doorway
  wall("#ffc46a", 14, 1.4, 0.5, 0, 1, 6.6); // the seven lamps
  for (const [x, z] of [[1.5, -4.8], [7, -4.8], [1.5, 6.8], [7, 6.8]]) wall("#fff3d6", 2.6, 0.5, 16, x, 9, z); // a sheen down the plated walls
  const pmrem = new THREE.PMREMGenerator(renderer), target = pmrem.fromScene(room, 0.02, 0.1, 60, { size: 128 });
  pmrem.dispose();
  for (const m of made) { m.geometry.dispose(); m.material.dispose(); }
  return target.texture;
}


function stand(gltf, materials, { shadows, only = null, tint = null }) {
  gltf.scene.updateMatrixWorld(true);
  const places = new Map(), group = new THREE.Group();
  gltf.scene.traverse((o) => { if (o.isMesh && (!only || only.includes(o.geometry.name || o.name))) (places.get(o.geometry) ?? places.set(o.geometry, []).get(o.geometry)).push(o); });
  for (const [geometry, list] of places) {
    const key = Object.keys(materials).find((k) => list[0].name.startsWith(k));
    if (!key) throw new Error(`no material for ${list[0].name}`);
    const mesh = new THREE.InstancedMesh(geometry, materials[key], list.length);
    list.forEach((o, i) => { mesh.setMatrixAt(i, o.matrixWorld); if (tint?.[key]) mesh.setColorAt(i, tint[key](i)); });
    mesh.name = key;
    mesh.castShadow = shadows; mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  return group;
}

const GOLD = { metalness: 1, roughness: 0.3, emissive: "#33220a" };


export function under(sx, sz, dark = 0.6) {
  const g = new THREE.PlaneGeometry(1, 1, 7, 7).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 4);
  const out = [-0.08, 0.05, 0.18, 0.35], full = [1, 0.62, 0.22, 0];
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i), z = p.getZ(i), kx = Math.round((Math.abs(x) * 7 * 2 - 1) / 2), kz = Math.round((Math.abs(z) * 7 * 2 - 1) / 2);
    p.setXYZ(i, Math.sign(x) * (sx / 2 + out[kx]), 0.006, Math.sign(z) * (sz / 2 + out[kz]));
    c[i * 4 + 3] = dark * full[kx] * full[kz];
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#1a0f02", vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.renderOrder = 2;
  return m;
}

export const loadModel = (id) => meshLoader().loadAsync(`${PROPS}${id}/${id}.glb`);

export function part(gltf, name) {
  const o = gltf.scene.getObjectByName(name);
  if (!o?.isMesh) throw new Error(`no ${name} in the model`);
  return o;
}





export function loadVessels(temple, renderer, { shadows = true } = {}) {
  const at = temple.vesselStands, hall = new THREE.Group(), fail = (what) => (e) => console.warn(`${what} model failed`, e);
  hall.name = "hall-vessels";
  temple.g.add(hall);
  const fetchAll = () => {
    const envMap = hallLight(renderer);
    const gold = carvedMaterial("#ffcb68", { ...GOLD, envMap }), porchGold = carvedMaterial("#ffc75f", { ...GOLD, envMapIntensity: 1.4 });
    loadModel("showbread-table").then((gltf) => {
      const crust = loadTexture("props/vessels/bread.jpg", { srgb: true, flipY: false, wrap: true });
      const bread = new THREE.MeshStandardMaterial({ color: "#ffffff", map: crust, bumpMap: crust, bumpScale: 1.6, vertexColors: true, roughness: 0.9, envMap });
      const resin = new THREE.MeshStandardMaterial({ color: "#efe2bd", vertexColors: true, roughness: 0.55, envMap });
      const shade = new THREE.Color();
      const g = stand(gltf, { table: gold, prop: gold, rod: gold, cup: gold, frankincense: resin, loaf: bread }, { shadows,
        tint: { loaf: (i) => shade.setScalar(0.9 + ((i * 7) % 12) / 60) } });
      g.add(under(1.2, 0.72, 0.42));
      g.position.set(...at.table.at);
      hall.add(g);
      at.table.drawn.visible = false;
      const t = part(gltf, "table"), porch = new THREE.Mesh(t.geometry, porchGold); // the porch's golden table is its twin, bare
      porch.scale.copy(t.scale); porch.position.set(...at.porchGold.at); porch.castShadow = shadows; porch.receiveShadow = true;
      const dark = under(1.2, 0.6, 0.3);
      dark.position.copy(porch.position);
      temple.g.add(porch, dark);
      at.porchGold.drawn.visible = false;
    }).catch(fail("table"));
    loadModel("golden-altar").then((gltf) => {
      const coal = new THREE.MeshStandardMaterial({ color: "#3d3430", vertexColors: true, roughness: 1, emissive: "#ff6a18", emissiveIntensity: 0.14, envMap });
      const g = stand(gltf, { "golden-altar": gold, coals: coal }, { shadows });
      const ember = new THREE.Mesh(new THREE.CircleGeometry(0.118, 20).rotateX(-Math.PI / 2), glow("#ff7a2a")); // the fire between the coals
      ember.position.y = 0.9;
      g.add(ember, under(0.54, 0.54));
      g.position.set(...at.altar.at);
      hall.add(g);
      at.altar.drawn.visible = false;
    }).catch(fail("golden altar"));
    loadModel("court-tables").then((gltf) => {
      const marble = carvedMaterial("#f4efe4", { roughness: 0.55 });
      const a = part(gltf, "porch-marble"), m = new THREE.Mesh(a.geometry, marble);
      m.scale.copy(a.scale); m.position.set(...at.porchMarble.at); m.castShadow = shadows; m.receiveShadow = true;
      const dark = under(0.95, 0.24, 0.35);
      dark.position.copy(m.position);
      temple.g.add(m, dark);
      at.porchMarble.drawn.visible = false;
      const b = part(gltf, "slaughter-table"), old = at.slaughter, many = new THREE.InstancedMesh(b.geometry, marble, old.count), m4 = new THREE.Matrix4();
      b.updateMatrix();
      for (let i = 0; i < old.count; i += 1) { old.getMatrixAt(i, m4); many.setMatrixAt(i, m4.multiply(b.matrix)); }
      many.name = old.name; many.castShadow = shadows; many.receiveShadow = true; many.computeBoundingSphere();
      const foot = under(0.24, 0.24, 0.35), feet = new THREE.InstancedMesh(foot.geometry, foot.material, old.count);
      feet.instanceMatrix.copy(old.instanceMatrix); feet.renderOrder = 2; feet.computeBoundingSphere();
      old.parent.add(many, feet);
      old.visible = false;
    }).catch(fail("marble tables"));
  };
  let asked = false;
  const [ax, , az] = at.altar.at;
  return {
    update(eye, light) {
      const far = Math.hypot(eye.x - ax, eye.z - az);
      if (!asked && far < NEAR) { asked = true; fetchAll(); }
      hall.visible = far < INSIDE;
      if (hall.visible) hall.traverse((o) => { if (o.material?.envMap) o.material.envMapIntensity = 0.4 + 0.9 * Math.min(1, light); });
    },
  };
}
