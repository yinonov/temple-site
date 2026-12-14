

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
  model.traverse((o) => { if (/^lamp_\d$/.test(o.name)) lamps.push({ box: new THREE.Box3().setFromObject(o), at: o.getWorldPosition(new THREE.Vector3()) }); });
  if (lamps.length !== temple.lamps.length) throw new Error(`menorah model has ${lamps.length} lamps, the scene ${temple.lamps.length} flames`);
  lamps.sort((a, b) => a.at.x - b.at.x);
  lamps.forEach(({ box, at: p }, i) => {
    const tip = box.max.x - p.x > p.x - box.min.x ? box.max.x - 0.008 : box.min.x + 0.008;
    temple.lamps[i].position.set(tip, box.max.y + 0.06, p.z); // the flame cone's base at the spout
  });
  temple.lampGlow.position.set(at[0], Math.max(...lamps.map((l) => l.box.max.y)) + 0.14, at[2]);
  temple.menorah.visible = false;
  return model;
}
