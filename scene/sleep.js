





import * as THREE from "three";
import { BEDS, KEY_SLAB, garmentsOf, inHall, restHeight } from "../world/beit-hamoked.js";

/** Whether a person is drawn lying down: asleep and not walking. */
export const lying = (actor) => actor.pose === "sleep" && !actor.moving;
const BACK = 0.13; // the figure's origin is at the soles; laid back, the body reaches this far below it
/** How far above a lying person's floor the figure's origin goes: the depth of the back, and the bench or step under him. */
export const lieLift = (x, z) => BACK + (inHall(x, z) ? restHeight(x, z) : 0);


const WOOL = ["#b7a587", "#8a7558", "#6f6656", "#9c8f7a", "#7e5a48", "#a39a86"].map((c) => new THREE.Color(c));
const hashOf = (id) => { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const LINEN = new THREE.Color("#ece6d8"), MAT = new THREE.Color("#8d7a5c");

/** A blanket: half a flattened cylinder along +z from just past the soles to the shoulders. */
function blanketGeometry() {
  const len = 1.5, g = new THREE.CylinderGeometry(0.29, 0.29, len, 12, 1, false, Math.PI / 2, Math.PI);
  g.rotateX(Math.PI / 2); // the cylinder's axis along z, its curved half upward
  g.scale(1, 1.2, 1);
  g.translate(0, 0, len / 2 - 0.12);
  return g;
}

/** The blankets and the folded garments; `update(people)` each frame with the world's people. Returns { group, update, count }. */
export function createSleepers(scene, capacity = 40) {
  const group = new THREE.Group();
  group.name = "sleepers";
  const cover = new THREE.InstancedMesh(blanketGeometry(), new THREE.MeshStandardMaterial({ roughness: 1 }), capacity);


  const folded = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.9 }), capacity * 2);
  for (const m of [cover, folded]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false;
    group.add(m);
  }
  scene.add(group);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), size = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const near = (a, b) => Math.abs(a[0] - b[0]) < 0.25 && Math.abs(a[1] - b[1]) < 0.25;
  let drawn = 0;
  return {
    group,
    get count() { return drawn; },
    /** `drawn`: the people drawn this frame, [{ id, actor: { pos, heading, pose, moving, visible } }]. */
    update(drawnPeople) {
      let n = 0, g = 0;
      for (const { id, actor: a } of drawnPeople) {
        if (!a.visible || !lying(a) || n >= capacity) continue;
        const [x, y, z] = a.pos, rest = inHall(x, z) ? restHeight(x, z) : 0, h = a.heading ?? 0;
        q.setFromAxisAngle(up, h + Math.PI); // along the body, from the soles toward the crown
        cover.setMatrixAt(n, m4.compose(p.set(x, y + rest, z), q, one));
        cover.setColorAt(n, WOOL[hashOf(id) % WOOL.length]);
        n += 1;
        const bed = BEDS.find((b) => near(b.feet, [x, z]));
        if (!bed) continue;

        const gm = garmentsOf(bed);
        q.setFromAxisAngle(up, h);
        folded.setMatrixAt(g, m4.compose(p.set(gm.at[0], y + gm.y + 0.04, gm.at[1]), q, size.set(0.34, 0.08, 0.26)));
        folded.setColorAt(g, LINEN);
        g += 1;

        const under = bed.role === "young" ? [0.66, 0.035, 1.9, MAT, 0.85] : bed.role === "locker" ? [0.64, 0.012, 0.64, WOOL[hashOf(id) % WOOL.length], 0] : null;
        if (under) {
          const [w, t, l, colour, along] = under, at = bed.role === "locker" ? KEY_SLAB.at : [x - bed.dir[0] * along, z - bed.dir[1] * along];
          folded.setMatrixAt(g, m4.compose(p.set(at[0], y + t / 2, at[1]), q, size.set(w, t, l)));
          folded.setColorAt(g, colour);
          g += 1;
        }
      }
      cover.count = n; folded.count = g; drawn = n;
      for (const m of [cover, folded]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      group.visible = n > 0;
    },
  };
}
