// Dressed-stone wall bays (fidelity spike). Each 8 m bay is built from individual blocks in Blender (scripts kept with the
// spike's notes), with margin-drafted bosses, a cornice, merlons and half-pilasters at the ends that hide the joins.
// Geometry carries two UV sets: UV0 samples one stone of the texture per block, UV1 holds the baked ambient occlusion.
// The stone texture is the slice's own limestone tile (build_masonry.py; CC0 ambientCG luminance), see app/content/credits.md.
import * as THREE from "three";
import { tierName, gradeStone, flag } from "./kit.js";
import { loadTexture, meshLoader, meshGeometry } from "./textures.js";

const ASSETS = new URL("../assets/", import.meta.url).href, BASE = `${ASSETS}walls/`;
const BAY = 8, BODY = 7.57, VARIANTS = 4; // bay length, height of the body up to the cornice's top, number of layouts

export async function loadWalls() {
  const loader = meshLoader();
  // Colour and occlusion arrive as KTX2 where the manifest lists them; `flipY: false` is the glTF-style UV convention.
  const load = (name, srgb, channel = 0) => new Promise((done, fail) => { loadTexture(tierName(`walls/${name}`), { srgb, flipY: false, anisotropy: 8, channel, onLoad: done, onError: fail }); });
  // The bays' stone is the slice's own limestone tile (masonry/wall-surface-*, build_masonry.py), repeating every 2 m; the geometry
  // gives each stone its patch of it, and the vertex colour its tone, its base ageing and (alpha) boss against margin.
  const tiled = (n, srgb) => new Promise((done, fail) => { loadTexture(tierName(`masonry/${n}`), { srgb, flipY: false, wrap: true, anisotropy: 8, onLoad: done, onError: fail }); });
  const [map, normalMap, roughnessMap] = await Promise.all([tiled("wall-surface-color.jpg", true), tiled("wall-surface-normal.jpg", false), tiled("wall-surface-rough.jpg", false)]);
  const bays = await Promise.all(Array.from({ length: VARIANTS }, async (_, i) => {
    const [gltf, aoMap] = await Promise.all([loader.loadAsync(`${BASE}wall_bay_${i + 1}.glb`), load(`wall-ao-${i + 1}.jpg`, false, 1)]);
    const geometry = meshGeometry(gltf);
    const material = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 1, metalness: 0, aoMap, aoMapIntensity: 1, vertexColors: !!geometry.attributes.color });
    material.userData.set = "wall";
    return { geometry, material: flag("grade", true) ? gradeStone(material, { boss: !!geometry.attributes.color, macro: 0.04, streaks: 0.1, blocks: [6.6, 2.2, 6.6], floors: [0, 3.6, 7.2, 11.7] }) : material };
  }));
  return bays;
}

/** How a wall of height h is stood from bays: one bay, or, where one would stretch its courses by half again or more, two
 * stacked, the lower without its merlons so that its cornice runs on as a string course. Each tier's [y offset, height]. */
export function wallTiers(h) {
  const n = Math.max(1, Math.round(h / BODY));
  return Array.from({ length: n }, (_, i) => [(h * i) / n, h / n]);
}

/** A bay's geometry without the merlons above its cornice: the lower tier of a stacked wall. */
export function withoutMerlons(geometry) {
  const p = geometry.attributes.position, src = geometry.index ? geometry.index.array : Array.from({ length: p.count }, (_, i) => i), keep = [];
  for (let i = 0; i < src.length; i += 3) {
    const tri = [src[i], src[i + 1], src[i + 2]];
    if (tri.every((v) => p.getY(v) <= BODY + 0.02)) keep.push(...tri);
  }
  const out = geometry.clone();
  out.setIndex(keep);
  out.computeBoundingSphere();
  return out;
}

/** Stand bays along each run ({ x0, x1, z0, z1, y0, h }), the way temple.js laid its plain walls. */
export function wallInstances(bays, runs, { shadows = true } = {}) {
  const placements = bays.map(() => ({ top: [], lower: [] }));
  runs.forEach((r, k) => {
    const alongX = Math.abs(r.x1 - r.x0) > Math.abs(r.z1 - r.z0);
    const len = alongX ? Math.abs(r.x1 - r.x0) : Math.abs(r.z1 - r.z0);
    const n = Math.max(1, Math.round(len / BAY)), sx = len / (n * BAY), tiers = wallTiers(r.h);
    for (let i = 0; i < n; i += 1) {
      const t = (i + 0.5) / n;
      const x = r.x0 + (r.x1 - r.x0) * t, z = r.z0 + (r.z1 - r.z0) * t;
      tiers.forEach(([dy, th], j) => {
        const v = (k * 7 + i * 3 + (i >> 1) + j * 2) % bays.length; // fixed pattern: the same world for everyone
        const m = new THREE.Matrix4().compose(new THREE.Vector3(x, r.y0 + dy, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), alongX ? 0 : Math.PI / 2), new THREE.Vector3(sx, th / BODY, 1));
        placements[v][j === tiers.length - 1 ? "top" : "lower"].push(m);
      });
    }
  });
  const group = new THREE.Group();
  bays.forEach((bay, v) => {
    for (const tier of ["top", "lower"]) {
      const list = placements[v][tier];
      if (tier === "lower" && !list.length) continue;
      const geometry = tier === "top" ? bay.geometry : (bay.lower ??= withoutMerlons(bay.geometry));
      const mesh = new THREE.InstancedMesh(geometry, bay.material, Math.max(1, list.length));
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.count = list.length;
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  });
  return group;
}
