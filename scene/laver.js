



import * as THREE from "three";
import { loadTexture, meshLoader } from "./textures.js";

const DIR = "props/laver/";
const URL_GLB = new URL(`../assets/${DIR}laver.glb`, import.meta.url).href;
const WATER_Y = 0.95, WATER_R = 0.88; // a little inside the rim, so the bronze edge shows

const YAW = -Math.PI / 2;

const maps = (set, metalness) => {
  const orm = loadTexture(`${DIR}${set}-orm.jpg`, { flipY: false });
  return new THREE.MeshStandardMaterial({
    map: loadTexture(`${DIR}${set}-color.jpg`, { srgb: true, flipY: false }),
    normalMap: loadTexture(`${DIR}${set}-normal.jpg`, { flipY: false }),
    roughnessMap: orm, aoMap: orm, roughness: 1, metalness,
  });
};

/**
 * Stand the model on the drawn laver's place. `temple` is what `buildTemple` returned; `at` is the foot of the basin,
 * `shadows` whether it casts them. Hides the drawn stand, moves its water, and gives `temple.wheel` to the model's wheel.
 */
export async function loadLaver(temple, at, { shadows = true } = {}) {
  const gltf = await meshLoader().loadAsync(URL_GLB);
  const model = gltf.scene;
  const bronze = maps("bronze", 0.6), wood = maps("wood", 0);
  bronze.normalScale.set(1.6, 1.6); // the hammering does not read at walking distance otherwise (review, docs/assets/laver.md)
  wood.color.set("#b4aca4");       // cools the cedar's colour map toward old grey wood
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = shadows;
    o.receiveShadow = true;
    o.material = o.name === "basin" ? bronze : wood;
  });
  model.position.set(at[0], at[1], at[2]);
  model.rotation.y = YAW;
  temple.g.add(model);
  const wheel = model.getObjectByName("wheel");
  if (!wheel) throw new Error("laver model has no wheel node");
  temple.laverStand.visible = false;

  temple.laverWater.material = new THREE.MeshStandardMaterial({ color: "#26414f", roughness: 0.1, metalness: 0.2 });
  temple.laverWater.position.y = WATER_Y;
  temple.laverWater.scale.set(WATER_R / temple.laverWater.geometry.parameters.radiusTop, 1, WATER_R / temple.laverWater.geometry.parameters.radiusTop);
  temple.wheel = wheel;
  return model;
}
