// The hero objects, in one place (T050): the lampstand, the laver, the altar and the column capital as Blender made them
// (`docs/assets/<id>.md`), standing over the drawn stand-ins in `temple.js`. Every stand-in stays in the build: it is what
// shows if a model fails to load, and the object `measurement.test.js` measures; the model hides it only once it has loaded,
// so no double geometry is ever drawn. Each model has its own flag (`?menorah=0`, `?laver=0`, `?capital=0`) that keeps the
// drawn one. The lampstand and the laver keep their own loaders (`menorah.js`, `laver.js`); this is the one entry point.
// The gates are built in code in temple.js (T051) and are not loaded here.
import * as THREE from "three";
import { flag, gradeStone } from "./kit.js";
import { loadTexture, meshLoader } from "./textures.js";
import { loadMenorah } from "./menorah.js";
import { loadLaver } from "./laver.js";
import { priestsFloor, porchFloor } from "../world/court-levels.js";

/** The registry elements this module places a model over; `evidence.test.js` checks each still has its entry in the registry. */
export const HERO_ELEMENTS = ["menorah", "laver", "colonnades", "altar"];

const CAPITAL_URL = new URL("../assets/props/capital/capital.glb", import.meta.url).href;
// The capital is 1.1 m high and stands on the shaft top, so the shaft shortens by 1.1 m, from the top, and the roofline does
// not move (docs/assets/capital.md, integration): 7.75 m centred F + 3.875 becomes 6.65 m centred F + 3.325.
const SHAFT_FULL = 7.75, SHAFT_CAPPED = 6.65;

const ALTAR_DIR = "props/altar/";
const ALTAR_URL = new URL(`../assets/${ALTAR_DIR}altar.glb`, import.meta.url).href;

/**
 * The altar and its ramp, lime-washed stone, and the thin red band round its middle (Middot 3:1). A 3 m tiling stone set on
 * the first UV set, and a mask on the second (R occlusion, G wear, B soot and stain), so no 19 m texture is needed. The drawn
 * altar stays as the fallback and is hidden only once this has loaded. The red band is the model's own `band` node.
 */
async function loadAltar(temple, at, { shadows }) {
  const gltf = await meshLoader().loadAsync(ALTAR_URL);
  const model = gltf.scene;
  if (!model.getObjectByName("altar") || !model.getObjectByName("ramp")) throw new Error("altar model has no altar or ramp node");
  const set = { wrap: true, flipY: false, anisotropy: 16 };
  const map = loadTexture(`${ALTAR_DIR}stone-color.jpg`, { srgb: true, ...set });
  const normalMap = loadTexture(`${ALTAR_DIR}stone-normal.jpg`, set);
  const mask = loadTexture(`${ALTAR_DIR}mask.jpg`, { flipY: false, channel: 1 });
  const stone = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap: loadTexture(`${ALTAR_DIR}stone-rough.jpg`, set), aoMap: mask, roughness: 1, metalness: 0 });
  stone.userData.set = "altar";
  gradeStone(stone, { contact: 0.5 });
  // The wear and the soot are two lines on the same material, read from the mask's green and blue after the stone's colour.
  const graded = stone.onBeforeCompile;
  stone.onBeforeCompile = (shader, renderer) => {
    graded(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      vec3 altarMask = texture2D( aoMap, vAoMapUv ).rgb;
      diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.74, 0.69, 0.60 ), altarMask.g );
      diffuseColor.rgb *= mix( 1.0, 0.22, altarMask.b );`);
  };
  stone.customProgramCacheKey = () => "altar-wear";
  // Dull red ochre over the stone's own relief, so it reads as paint on stone (sikra); imagined shade, no gloss.
  const band = new THREE.MeshStandardMaterial({ color: "#8a3a2a", map, normalMap, roughness: 0.95, metalness: 0 });
  band.userData.set = "altar";
  gradeStone(band);
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = shadows;
    o.receiveShadow = true;
    o.material = o.name === "band" ? band : stone;
  });
  model.position.set(at[0], at[1], at[2]);
  temple.g.add(model);
  if (temple.altarDrawn) temple.altarDrawn.visible = false;
  return model;
}

/** One capital on every shaft of the two colonnades, as a single instanced mesh. */
async function loadCapital(temple, { shadows, reconstruction }) {
  // The procedural order already has a capital on a fluted shaft. Swapping the shaft for a smooth cylinder would undo it.
  if (temple.order && temple.order !== "off") return null;
  const gltf = await meshLoader().loadAsync(CAPITAL_URL);
  const node = gltf.scene.getObjectByName("capital");
  if (!node?.geometry) throw new Error("capital model has no capital mesh");
  const orm = loadTexture("props/capital/stone-orm.jpg", { flipY: false });
  const material = new THREE.MeshStandardMaterial({
    map: loadTexture("props/capital/stone-color.jpg", { srgb: true, flipY: false }),
    normalMap: loadTexture("props/capital/stone-normal.jpg", { flipY: false }),
    roughnessMap: orm, aoMap: orm, roughness: 1, metalness: 0, color: "#fffdf8",
  });
  material.userData.set = "front";
  const mesh = new THREE.InstancedMesh(node.geometry, material, temple.columns.length);
  const m4 = new THREE.Matrix4();
  const shaft = temple.columnMesh, drop = (SHAFT_FULL - SHAFT_CAPPED) / 2;
  temple.columns.forEach(([x, y, z], i) => {
    mesh.setMatrixAt(i, m4.makeTranslation(x, y + SHAFT_CAPPED - SHAFT_FULL / 2, z)); // the shortened shaft's top, F + 6.65
    shaft.setMatrixAt(i, m4.makeTranslation(x, y - drop, z));
  });
  mesh.instanceMatrix.needsUpdate = shaft.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  shaft.geometry.dispose();
  shaft.geometry = new THREE.CylinderGeometry(0.625, 0.725, SHAFT_CAPPED, 10);
  shaft.computeBoundingSphere();
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  temple.g.add(mesh);
  reconstruction.register("colonnades", mesh); // the capitals are ours, like the shafts they stand on
  return mesh;
}

/** Load every hero model over its stand-in. Failures are logged and leave the drawn object. */
export function loadHeroObjects(temple, places, { F, shadows, reconstruction }) {
  const fail = (what) => (e) => console.warn(`${what} model failed`, e);
  if (flag("menorah", true)) {
    const [mx, mz] = temple.menorahAt;
    loadMenorah(temple, [mx, porchFloor(F), mz], { shadows }).catch(fail("menorah"));
  }
  if (flag("laver", true)) loadLaver(temple, places.LAVER, { shadows }).catch(fail("laver"));
  if (flag("altar", true)) loadAltar(temple, [places.ALTAR[0], priestsFloor(F), places.ALTAR[2]], { shadows }).catch(fail("altar"));
  if (flag("capital", true)) loadCapital(temple, { shadows, reconstruction }).catch(fail("capital"));
}
