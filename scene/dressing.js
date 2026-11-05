// Turns the slice's set dressing (courtyard.js) into meshes: each prop's geometry is loaded once and stood in every place
// it is listed. Geometry carries UV0 for colour and UV1 for the baked occlusion; materials are made here, as for the wall
// bays. Props that fail to load are left out and the court stays whole.
import * as THREE from "three";
import { gradeStone, flag, contactGeometry, contactMaterial } from "./kit.js";
import { loadTexture, meshLoader, meshGeometry } from "./textures.js";
import { addSwayWeights } from "./life.js";

const BASE = new URL("../assets/props/dressing/", import.meta.url).href;
const METAL = { "ash-pan": { metalness: 0.65, roughness: 0.5 }, "lamp-stand": { metalness: 0.7, roughness: 0.45 }, bench: { metalness: 0, roughness: 0.9 } };
// How wide a prop's patch of dark is at the floor, in metres: its footprint and a little air around it. The court's baked
// map is too soft to hold the foot of a bench, so each prop carries its own.
const FOOT = { banner: 0.7, "lamp-stand": 0.75, basket: 1, "water-vessel": 1.1, "ash-pan": 1.15, bench: 2.1, "wood-stack": 2.2 };

/** `life` (life.js), when given, makes the banners' cloth sway. */
export async function loadDressing(slice, { F, shadows = true, life = null } = {}) {
  const group = new THREE.Group();
  group.name = "dressing";
  const kit = await (await fetch(`${BASE}dressing.json`)).json();
  const loader = meshLoader();
  const map = (rel, srgb, channel = 0) => loadTexture(`props/dressing/${rel}`, { srgb, flipY: false, channel });
  const wanted = [...new Set(slice.dressing.map((d) => d.prop))].filter((id) => kit.props.some((p) => p.id === id));
  const parts = new Map();
  await Promise.all(wanted.map(async (id) => {
    try {
      const entry = kit.props.find((p) => p.id === id), dir = `${BASE}${id}/`;
      const gltf = await loader.loadAsync(BASE + entry.glb);
      const geometry = meshGeometry(gltf);
      const aoMap = map(`${id}/${id}-ao.jpg`, false, 1);
      const material = new THREE.MeshStandardMaterial({ map: map(`${id}/${id}-color.jpg`, true), aoMap, aoMapIntensity: 1, roughness: 0.85, metalness: 0, ...METAL[id] });
      const graded = flag("grade", true) ? gradeStone(material) : material;
      if (id === "banner" && life) { addSwayWeights(geometry); graded.side = THREE.DoubleSide; life.sway(graded); }
      parts.set(id, { geometry, material: graded, foot: FOOT[id] ?? 1.2 });
    } catch (e) { console.warn(`dressing prop ${id} failed`, e); }
  }));
  const feet = [];
  for (const d of slice.dressing) {
    const p = parts.get(d.prop);
    if (!p?.geometry) continue;
    feet.push([d.at[0], d.at[1], p.foot * (d.scale ?? 1)]);
    const mesh = new THREE.Mesh(p.geometry, p.material);
    mesh.position.set(d.at[0], F, d.at[1]);
    mesh.rotation.y = d.yaw ?? 0;
    mesh.scale.setScalar(d.scale ?? 1);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.name = d.id;
    group.add(mesh);
  }
  // Every prop's patch of dark, in one instanced mesh: it multiplies what is under it, so it holds at every hour.
  const patchMesh = new THREE.InstancedMesh(contactGeometry(), contactMaterial(), Math.max(1, feet.length));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), at = new THREE.Vector3();
  feet.forEach(([x, z, size], i) => patchMesh.setMatrixAt(i, m.compose(at.set(x, F + 0.02, z), q, s.set(size, 1, size))));
  patchMesh.count = feet.length;
  patchMesh.renderOrder = 2;
  patchMesh.name = "dressing-feet";
  group.add(patchMesh);
  return group;
}
