



import * as THREE from "three";
import { meshLoader } from "./textures.js";

const URL_GLB = new URL("../assets/props/menorah/menorah.glb", import.meta.url).href;

/**
 * Stand the model at the drawn menorah's place, warm its gold, and put the flames on its seven lamps.
 * `temple` is what `buildTemple` returned; `at` is the foot of the stand, `shadows` whether it casts them.
 */
export async function loadMenorah(temple, at, { shadows = true } = {}) {
  const gltf = await meshLoader().loadAsync(URL_GLB);
  const model = gltf.scene;
  model.position.set(at[0], at[1], at[2]);


  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = shadows;
    o.receiveShadow = true;
    o.material.emissive = new THREE.Color("#3a2806");
    o.material.color = new THREE.Color("#ffd98a");
    o.material.metalness = 0.7;
  });
  temple.g.add(model);
  model.updateMatrixWorld(true);
  const lamps = [];
  model.traverse((o) => { if (/^lamp_\d$/.test(o.name)) lamps.push(new THREE.Box3().setFromObject(o)); });
  if (lamps.length !== temple.lamps.length) throw new Error(`menorah model has ${lamps.length} lamps, the scene ${temple.lamps.length} flames`);
  lamps.sort((a, b) => a.min.x - b.min.x);
  const c = new THREE.Vector3();
  lamps.forEach((box, i) => { box.getCenter(c); temple.lamps[i].position.set(c.x, box.max.y + 0.05, c.z); });
  temple.lampGlow.position.set(at[0], Math.max(...lamps.map((b) => b.max.y)) + 0.14, at[2]);
  temple.menorah.visible = false;
  return model;
}
