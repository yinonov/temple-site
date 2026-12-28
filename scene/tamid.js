




import * as THREE from "three";
import { F as FLOOR, ALTAR, floorY } from "../world/places.js";
import { priestsFloor } from "../world/court-levels.js";
import { LAID, FIRE, PYRE, HORN, FAT_TABLES } from "../world/routines/tamid.js";
import { tamidAt } from "../world/tamid.js";
import { carvedMaterial, loadModel, part, under } from "./vessels.js";
import { flame, halo } from "./kit.js";
import { loadLamb } from "./lamb.js";

const NEAR = 75, MIN = 60000;

const LOADS = {
  "head-leg": { R: ["head"], L: ["leg"] }, arms: { R: ["arm"], L: ["arm"] }, "rump-leg": { R: ["rump"], L: ["leg"] }, "breast-neck": { R: ["breast"], L: ["neck"] }, flanks: { R: ["flank"], L: ["flank"] },
  inwards: { both: ["inwards"] }, flour: { both: ["flour"] }, cakes: { both: ["cakes"] }, wine: { both: ["jug"] }, cup: { both: ["cup"] }, salt: { L: ["salt"] }, trumpet: { mouth: ["trumpet"] },
};

const SLOPE = Math.atan2(ALTAR.top - priestsFloor(FLOOR), 19.2);

export function createTamid(scene, { shadows = true, shells = 0 } = {}) {
  const group = new THREE.Group();
  group.name = "tamid";
  scene.add(group);
  const linen = new THREE.MeshStandardMaterial({ color: "#f1ead9", roughness: 0.9, side: THREE.DoubleSide }), wood = new THREE.MeshStandardMaterial({ color: "#6e4526", roughness: 0.9 });
  const mats = { matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), gold: null, silver: null };
  const charred = new THREE.MeshStandardMaterial({ color: "#4a372b", vertexColors: true, roughness: 1, emissive: "#ff5a14", emissiveIntensity: 0.18 });

  const lit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, emissive: "#c8602a", emissiveIntensity: 0.3 });
  let model = null, asked = false, lamb = null, lambAsked = false;


  function thing(name, only = null) {
    const g = new THREE.Group();
    model.scene.traverse((o) => {
      if (!o.isMesh) return;
      const [n, m] = (o.userData.name ?? o.name).split("/");
      if (n !== name || (only && m !== only)) return;
      const c = new THREE.Mesh(o.geometry, mats[m]);
      c.scale.copy(o.scale); c.castShadow = shadows; c.receiveShadow = true;
      g.add(c);
    });
    return g;
  }
  function torch() {
    const g = new THREE.Group(), head = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.16, 8).translate(0, 0.42, 0), wood);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.95, 7).translate(0, 0.02, 0), wood), head);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 7).translate(0, 0.17, 0), flame("#ffb24a", 0.9)), core = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 6).translate(0, 0.1, 0), flame("#fff0b8", 0.9)), h = halo("#ff9c3c", 1.5, 0.5, g);
    f.position.y = core.position.y = 0.48; h.position.y = 0.6;
    g.add(f, core);
    g.userData.alive = (s) => { f.scale.set(1 + 0.1 * Math.sin(s * 13), 1 + 0.16 * Math.sin(s * 9.1) + 0.08 * Math.sin(s * 23), 1); f.rotation.z = 0.08 * Math.sin(s * 5.3); h.material.opacity = 0.42 + 0.07 * Math.sin(s * 11); };
    return g;
  }
  function cloth(k) {
    const geo = new THREE.PlaneGeometry(0.34, 0.46, 5, 6).translate(0, -0.21, 0), p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * (0.55 - y * 1.1), y, 0.035 * Math.sin(x * 28 + k) * (0.4 - y)); }
    geo.computeVertexNormals();
    const g = new THREE.Group(), m = new THREE.Mesh(geo, linen);
    m.castShadow = shadows; g.add(m);
    g.userData.alive = (s, pose) => { const a = pose === "wave" ? 1.1 : 0.08; m.rotation.z = a * Math.sin(s * 3.4 + 0.5 + k * 0.3); m.rotation.x = a * 0.4 * Math.sin(s * 6.8 + k); };
    return g;
  }

  const lib = {
    make(item) {
      if (item === "torch") return { R: torch() };
      if (item === "cloths") return { R: cloth(0), L: cloth(2) };
      if (!LOADS[item] || !model) return null;
      return Object.fromEntries(Object.entries(LOADS[item]).map(([hand, [name]]) => [hand, thing(name)]));
    },
    ready: () => Boolean(model),
  };


  const laid = [], flying = [];
  let bowls = null, stream = null;
  function lay(n) {
    const load = LOADS[LAID[n].item], [x, z] = LAID[n].at, g = new THREE.Group(), y = floorY(x, z);
    g.position.set(x, y, z);
    if (load.both) { const o = thing(load.both[0]); o.position.y = load.both[0] === "jug" ? 0.125 : 0.022; if (load.both[0] !== "jug") o.rotation.x = SLOPE * 0.9; o.rotation.y = 0.4 * n; g.add(o); }
    else {
      const flat = new THREE.Group();
      flat.rotation.x = SLOPE; g.add(flat);
      for (const [hand, k] of [["R", -1], ["L", 1]]) {
        const o = thing(load[hand][0]), up = load[hand][0] === "head";
        o.position.set(k * 0.17, up ? 0.02 : 0.045, up ? 0 : -0.14); o.rotation.set(up ? 0 : -Math.PI / 2, 0, up ? 0 : k * 0.12 + 0.1 * Math.sin(n * 2.1));
        flat.add(o);
      }
    }
    const salt = thing("grains");
    salt.rotation.x = SLOPE; salt.position.y = 0.006; salt.scale.setScalar(1.3); salt.visible = false;
    const top = thing("grains");
    top.rotation.x = SLOPE; top.position.y = load.both ? 0.11 : 0.085; top.scale.set(0.9, 1, 0.75); top.visible = false;
    if (LAID[n].item !== "wine") g.add(salt, top);
    g.userData.salt = [salt, top];
    g.visible = false;
    group.add(g);
    return g;
  }
  function fly(n) {
    const load = LOADS[LAID[n].item], g = new THREE.Group();
    if (load.both) g.add(thing(load.both[0], "matte")); else for (const [hand, k] of [["R", -1], ["L", 1]]) { const o = thing(load[hand][0]); o.position.set(k * 0.14, 0.1, 0); g.add(o); }
    g.visible = false;
    group.add(g);
    return g;
  }
  function arrange() {
    LAID.forEach((_, n) => { laid.push(lay(n)); if (n < 8) flying.push(fly(n)); });
    bowls = new THREE.Group();
    [[-0.16, 2.4], [0.16, 0.9]].forEach(([dx, turn]) => { const b = thing("libation"); b.position.set(HORN[0] + dx, ALTAR.top + 0.2, HORN[1]); b.rotation.y = turn; bowls.add(b); });
    stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.007, 1, 6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: "#6b2a3c", roughness: 0.15 }));
    stream.visible = false;
    group.add(bowls, stream);
    loadModel("court-tables").then((gltf) => {
      const t = part(gltf, "slaughter-table"), y = priestsFloor(FLOOR);
      FAT_TABLES.forEach(([x, z], i) => {
        const m = new THREE.Mesh(t.geometry, i ? mats.silver : carvedMaterial("#f4efe4", { roughness: 0.55 })), dark = under(0.3, 0.3, 0.4);
        m.scale.copy(t.scale); m.scale.multiplyScalar(1.08); m.rotation.y = Math.PI / 2; m.position.set(x, y, z); m.castShadow = shadows; m.receiveShadow = true;
        dark.position.set(x, y, z);
        group.add(m, dark);

        if (i) [["flour", "silver"], ["inwards", "gold"], ["cup", null]].forEach(([n, k], j) => { const v = thing(n, k); v.position.set(x + (j === 2 ? 0.2 : -0.06), y + 0.975, z + (j - 1) * 0.3); v.scale.setScalar(0.85); group.add(v); });
      });
    }).catch((e) => console.warn("tamid tables failed", e));
  }
  const load = () => loadModel("tamid").then((gltf) => {
    mats.gold = carvedMaterial("#ffc75f", { metalness: 1, roughness: 0.3, emissive: "#33220a", envMapIntensity: 1.4 });
    mats.silver = carvedMaterial("#eef0f2", { metalness: 1, roughness: 0.32, emissive: "#16181a", envMapIntensity: 1.3 });
    model = gltf;
    arrange();
  }).catch((e) => console.warn("tamid model failed", e));


  const RINGS = 9, SIDES = 5, rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#a98a5c", roughness: 1 }));
  {
    const index = [];
    for (let i = 0; i < RINGS - 1; i += 1) for (let j = 0; j < SIDES; j += 1) { const a = i * SIDES + j, b = i * SIDES + ((j + 1) % SIDES); index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
    rope.geometry.setIndex(index);
    rope.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3)); rope.geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3));
    rope.frustumCulled = false; rope.visible = false;
    group.add(rope);
  }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3();
  function layRope() {
    const p = rope.geometry.attributes.position, n = rope.geometry.attributes.normal, slack = Math.max(0.02, 0.32 - 0.16 * a.distanceTo(b));
    side.copy(b).sub(a).cross(up).normalize();
    for (let i = 0; i < RINGS; i += 1) {
      const k = i / (RINGS - 1);
      c.copy(a).lerp(b, k).addScaledVector(up, -4 * slack * k * (1 - k));
      for (let j = 0; j < SIDES; j += 1) { const t = (j / SIDES) * Math.PI * 2; d.copy(side).multiplyScalar(Math.cos(t)).addScaledVector(up, Math.sin(t)); n.setXYZ(i * SIDES + j, d.x, d.y, d.z); d.multiplyScalar(0.008).add(c); p.setXYZ(i * SIDES + j, d.x, d.y, d.z); }
    }
    p.needsUpdate = n.needsUpdate = true;
  }

  return {
    lib,

    update(world, eye, rigs, dt, seenLamb = true) {
      const far = Math.hypot(eye.x - ALTAR.x, eye.z - ALTAR.z), actor = world.people.lamb, s = world.t / 1000;
      if (!asked && far < NEAR) { asked = true; load(); }
      const early = world.t > world.sun.sunrise - 45 * MIN && world.t < world.sun.sunrise - 4 * MIN;
      if (!lambAsked && early && far < NEAR) { lambAsked = true; loadLamb({ shells, shadows }).then((l) => { lamb = l; scene.add(l.group); }).catch((e) => console.warn("lamb model failed", e)); }
      group.visible = far < NEAR * 1.6;
      rope.visible = false;
      if (lamb) {
        const shown = Boolean(actor?.visible) && seenLamb;
        lamb.group.visible = shown;
        if (shown) {
          lamb.update(actor, s, dt, Math.hypot(actor.pos[0] - eye.x, actor.pos[2] - eye.z));
          if (!actor.fade && rigs?.handAt("t9", "R", b) && world.people.t9.item === "rope") { lamb.group.updateMatrixWorld(true); lamb.neck(a); rope.visible = true; layRope(); }
        }
      }
      if (!model) return;
      const now = tamidAt(world.t);
      laid.forEach((g) => { g.visible = false; }); flying.forEach((g) => { g.visible = false; });
      stream.visible = false;
      if (!now) return;
      for (const { n, salted } of now.laid) { laid[n].visible = true; for (const g of laid[n].userData.salt) g.visible = salted > 0.3; }
      for (const { n, k, burn } of now.air) {
        const g = flying[n], x = FIRE[0] + (PYRE[0] - FIRE[0]) * k + (k * ((n % 4) - 1.5)) * 0.34, z = FIRE[1] - 0.35 + (PYRE[1] - FIRE[1] + 0.35) * k + k * ((n % 3) - 1) * 0.3;
        g.visible = true;
        g.position.set(x, ALTAR.top + 1.25 + 1.5 * k * (1 - k) - 0.25 * k - 0.2 * burn, z);
        g.rotation.set(-1.5 * k, 0.8 * n * k, 0.5 * k);
        g.scale.setScalar(1 - 0.75 * burn ** 1.6);
        const m = burn > 0.25 ? charred : lit;
        g.traverse((o) => { if (o.isMesh) o.material = m; });
      }
      if (now.pour > 0.02 && rigs) {
        const who = world.people.hp?.visible && world.people.hp.item === "wine" ? "hp" : "t8";
        if (rigs.itemPoint(who, a.set(0, 0.131, 0.058))) {
          b.set(HORN[0] + 0.16, ALTAR.top + 0.28, HORN[1]);
          stream.position.copy(a); stream.scale.set(now.pour, a.distanceTo(b), now.pour);
          stream.quaternion.setFromUnitVectors(d.set(0, -1, 0), b.sub(a).normalize());
          stream.visible = true;
        }
      }
    },
    info: () => ({ model: Boolean(model), lamb: Boolean(lamb), lambVisible: Boolean(lamb?.group.visible), laid: laid.filter((g) => g.visible).length, flying: flying.filter((g) => g.visible).length, rope: rope.visible, pouring: Boolean(stream?.visible) }),
  };
}
