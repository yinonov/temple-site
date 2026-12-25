



import * as THREE from "three";
import { loadTexture, meshLoader } from "./textures.js";
import { carvedMaterial, loadModel, part, under } from "./vessels.js";

const DIR = "props/laver/";
const URL_GLB = new URL(`../assets/${DIR}laver.glb`, import.meta.url).href;
const WATER_Y = 0.95, WATER_R = 0.955; // it meets the basin's inner wall

const YAW = -Math.PI / 2;

const maps = (set) => {
  const orm = loadTexture(`${DIR}${set}-orm.jpg`, { flipY: false });
  return new THREE.MeshStandardMaterial({
    map: loadTexture(`${DIR}${set}-color.jpg`, { srgb: true, flipY: false }),
    normalMap: loadTexture(`${DIR}${set}-normal.jpg`, { flipY: false }),
    roughnessMap: orm, aoMap: orm, roughness: 1, metalness: 0,
  });
};





export async function loadLaver(temple, at, { shadows = true } = {}) {
  const [gltf, vessel] = await Promise.all([meshLoader().loadAsync(URL_GLB), loadModel("laver-basin")]);
  const model = gltf.scene;
  model.add(part(vessel, "basin"), under(1, 1, 0.45));
  const bronze = carvedMaterial("#b98350", { metalness: 1, roughness: 0.38 }), wood = maps("wood");
  wood.color.set("#b4aca4");       // cools the cedar's colour map toward old grey wood
  model.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return; // not the dark under the foot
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
