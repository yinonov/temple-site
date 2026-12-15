



import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { meshLoader } from "./textures.js";
import { personSeed } from "../world/rotation.js";
import { bodyScale } from "../world/figure-seed.js";
import { clipFor } from "./figures.js";
import { stepFar, newFarState, instanceNumbers } from "./far-clip.js";
import { contactGeometry, contactMaterial } from "./kit.js";
import { lying, lieLift } from "./sleep.js";
import { FAMILY_DIR, DRESS_DIRS, DRESS_FAR } from "./figure-family.js";

const dirUrl = (dir) => new URL(`../assets/${dir}/`, import.meta.url).href;

/** The bone texture: `count` poses over each clip of `rows`, 4 texels a bone; and the bones' names in order. */
export function boneRows(family, rows) {
  const root = cloneSkinned(family.mid);
  let host = null;
  root.traverse((o) => { if (o.isSkinnedMesh && !host) host = o; });
  const skeleton = host.skeleton, n = skeleton.bones.length;
  const frames = Object.values(rows).reduce((a, r) => Math.max(a, r.row + r.count), 0);
  const data = new Float32Array(frames * n * 16);
  const mixer = new THREE.AnimationMixer(root), m = new THREE.Matrix4(), bone = new THREE.Matrix4();
  for (const clip of family.clips) {
    const r = rows[clip.name];
    if (!r) continue;
    mixer.stopAllAction();
    const action = mixer.clipAction(clip);
    action.reset(); action.play(); action.weight = 1; action.timeScale = 0;
    for (let k = 0; k < r.count; k += 1) {
      action.time = (k / r.count) * clip.duration;
      mixer.update(0);
      root.updateMatrixWorld(true);
      skeleton.update();

      for (let j = 0; j < n; j += 1) {
        bone.fromArray(skeleton.boneMatrices, j * 16);
        m.copy(host.matrixWorld).multiply(host.bindMatrixInverse).multiply(bone).multiply(host.bindMatrix);
        m.toArray(data, ((r.row + k) * n + j) * 16);
      }
    }
  }
  mixer.stopAllAction(); mixer.uncacheRoot(root);
  const texture = new THREE.DataTexture(data, n * 4, frames, THREE.RGBAFormat, THREE.FloatType);
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return { texture, names: skeleton.bones.map((b) => b.name), frames };
}

/** A far figure's geometry: position, normal, colour, and for each vertex two bones (as rows of the texture's order) and their weights. */
function farGeometry(gltf, names) {
  gltf.scene.updateMatrixWorld(true);
  let mesh = null;
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  if (!mesh) throw new Error("a far figure has no skinned mesh");
  const src = mesh.geometry, geometry = new THREE.BufferGeometry(), count = src.attributes.position.count;
  const copy = (a, size) => { const out = new Float32Array(count * size); for (let i = 0; i < count; i += 1) for (let k = 0; k < size; k += 1) out[i * size + k] = [a.getX, a.getY, a.getZ, a.getW][k].call(a, i); return new THREE.BufferAttribute(out, size); };
  geometry.setAttribute("position", copy(src.attributes.position, 3));
  geometry.setAttribute("normal", copy(src.attributes.normal, 3));
  geometry.setAttribute("color", copy(src.attributes.color, 3));
  const index = new Map(names.map((nm, i) => [nm, i])), own = mesh.skeleton.bones.map((b) => index.get(b.name));
  if (own.some((v) => v === undefined)) throw new Error("a far figure is on a bone the family does not have");
  const si = src.attributes.skinIndex, sw = src.attributes.skinWeight, bones = new Float32Array(count * 2), weights = new Float32Array(count * 2);
  for (let i = 0; i < count; i += 1) {
    const all = [[sw.getX(i), si.getX(i)], [sw.getY(i), si.getY(i)], [sw.getZ(i), si.getZ(i)], [sw.getW(i), si.getW(i)]].sort((a, b) => b[0] - a[0]);
    const total = all[0][0] + all[1][0] || 1;
    bones[i * 2] = own[all[0][1]]; bones[i * 2 + 1] = own[all[1][1]];
    weights[i * 2] = all[0][0] / total; weights[i * 2 + 1] = all[1][0] / total;
  }
  geometry.setAttribute("fBone", new THREE.BufferAttribute(bones, 2));
  geometry.setAttribute("fWeight", new THREE.BufferAttribute(weights, 2));
  geometry.setIndex(src.index);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Loads the far figures and the table of rows, and fills the bone texture from `family`'s clips. */
export async function loadFar(family) {
  const loader = meshLoader(), base = dirUrl(FAMILY_DIR);
  const [gltf, info, ...dressed] = await Promise.all([
    loader.loadAsync(`${base}figure-far.glb`),
    fetch(`${base}figure-far.json`).then((r) => r.json()),
    ...DRESS_FAR.map((name) => Promise.all([loader.loadAsync(`${dirUrl(DRESS_DIRS[name])}dress-far.glb`), fetch(`${dirUrl(DRESS_DIRS[name])}dress-far.json`).then((r) => r.json())]).catch(() => null)),
  ]);
  const bones = boneRows(family, info.rows);
  if (bones.frames !== info.frames) throw new Error("the far figure's rows do not match its description");

  const classes = { "": { geometry: farGeometry(gltf, bones.names), info, tints: info.tints ?? {} } };
  DRESS_FAR.forEach((name, i) => { if (dressed[i]) classes[name] = { geometry: farGeometry(dressed[i][0], bones.names), info: dressed[i][1], tints: { body: info.tints?.body } }; });
  return { classes, bones, info };
}





const VERT_HEAD = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iT1; attribute vec4 iT2; attribute vec4 iT3; attribute vec4 iT4;
attribute vec2 fBone; attribute vec2 fWeight;
uniform highp sampler2D uBones;
varying vec3 vSkin; varying vec3 vRobe; varying vec3 vHead; varying vec3 vSash; varying vec3 vHair; varying float vFade;
mat4 boneAt(float row, float bone) {
  int x = int(bone) * 4, y = int(row);
  return mat4(texelFetch(uBones, ivec2(x, y), 0), texelFetch(uBones, ivec2(x + 1, y), 0), texelFetch(uBones, ivec2(x + 2, y), 0), texelFetch(uBones, ivec2(x + 3, y), 0));
}

mat4 boneClip(vec3 c, float bone) {
  float f = c.z * c.y, a = floor(f), t = f - a;
  return boneAt(c.x + a, bone) * (1.0 - t) + boneAt(c.x + mod(a + 1.0, c.y), bone) * t;
}
mat4 boneNow(float bone) {
  mat4 m = boneClip(iA.xyz, bone);
  if (iB.w > 0.002) m = m * (1.0 - iB.w) + boneClip(iB.xyz, bone) * iB.w; // the clip before, while the blend lasts
  return m;
}`;
const FRAG_HEAD = "varying vec3 vSkin; varying vec3 vRobe; varying vec3 vHead; varying vec3 vSash; varying vec3 vHair; varying float vFade;\nuniform vec3 uSkinK; uniform vec3 uRobeK; uniform vec3 uHeadK; uniform vec3 uSashK;";

function farMaterial(far, tints) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, alphaHash: true, transparent: false });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBones = { value: far.bones.texture };


    const v3 = (a, d) => new THREE.Vector3(...(a ?? d));
    shader.uniforms.uSkinK = { value: v3(tints.body, [0.84, 0.66, 0.52]) };
    shader.uniforms.uRobeK = { value: v3(tints["garment.robe"], [1, 1, 1]) };
    shader.uniforms.uHeadK = { value: v3(tints["garment.headwear"], [1, 1, 1]) };
    shader.uniforms.uSashK = { value: v3(tints["garment.sash"], [1, 1, 1]) };
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", `${VERT_HEAD}\nvoid main() {`)
      .replace("#include <beginnormal_vertex>", `mat4 farPose = boneNow(fBone.x) * fWeight.x + boneNow(fBone.y) * fWeight.y;
        #include <beginnormal_vertex>
        objectNormal = mat3(farPose) * objectNormal;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        {
          transformed = (farPose * vec4(transformed, 1.0)).xyz;
          vSkin = iT1.rgb; vRobe = iT2.rgb; vHead = iT3.rgb; vSash = iT4.rgb; vHair = vec3(iT1.a, iT2.a, iT3.a); vFade = iT4.a;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `${FRAG_HEAD}\nvoid main() {`)
      .replace("#include <color_fragment>", `
        {
          vec3 k = vColor.rgb; // which part this is: skin, robe, headwear, sash or hair (build_far.py)
          float wSkin = k.r * (1.0 - k.g) * (1.0 - k.b), wRobe = (1.0 - k.r) * k.g * (1.0 - k.b), wHead = (1.0 - k.r) * (1.0 - k.g) * k.b, wSash = k.r * k.g * (1.0 - k.b), wHair = (1.0 - k.r) * k.g * k.b;
          diffuseColor.rgb *= wSkin * vSkin * uSkinK + wRobe * vRobe * uRobeK + wHead * vHead * uHeadK + wSash * vSash * uSashK + wHair * vHair * 0.55;
          diffuseColor.a *= vFade;
        }`);
  };
  m.customProgramCacheKey = () => "far-crowd-skinned";
  return m;
}

/** Which far figure draws a person: their dress's, if it has one; otherwise the family's own. */
export const farClass = (seed, classes) => (seed.dress && classes[seed.dress] ? seed.dress : "");

/** `capacity` instances of each class. `place(list, ctx)` each frame, nearest first: `{ id, look, actor, d, dayKey, fade }`, `fade`
 * the far level's share (1 when no rig has them); `ctx`: { seconds, dt, meta, cap }. */
export function createFarCrowd(scene, far, { capacity = 200, shadows = false } = {}) {
  const sets = {};
  for (const [name, cls] of Object.entries(far.classes)) {
    const mesh = new THREE.InstancedMesh(cls.geometry, farMaterial(far, cls.tints), capacity), attrs = {};
    for (const key of ["iA", "iB", "iT1", "iT2", "iT3", "iT4"]) {
      attrs[key] = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
      attrs[key].setUsage(THREE.DynamicDrawUsage);
      mesh.geometry.setAttribute(key, attrs[key]);
    }
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = false; // far shadows are too small to see
    mesh.receiveShadow = shadows;
    mesh.count = 0;
    mesh.name = name ? `far-crowd-${name}` : "far-crowd";
    scene.add(mesh);
    sets[name] = { mesh, attrs, n: 0 };
  }
  const mesh = sets[""].mesh;


  const feet = new THREE.InstancedMesh(contactGeometry(), contactMaterial(), capacity);
  feet.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  feet.frustumCulled = false;
  feet.renderOrder = 2;
  feet.name = "far-crowd-feet";
  feet.count = 0;
  scene.add(feet);
  const people = new Map(); // id -> { st, seed, cls, rgb, yaw }
  const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scale = new THREE.Vector3(), sFeet = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Color(), euler = new THREE.Euler();
  let drawn = 0, cost = 0;






  const K = far.info.tints ?? {}, asIs = (hex, k) => { tmp.set(hex); return k ? [tmp.r / Math.max(k[0], 0.004), tmp.g / Math.max(k[1], 0.004), tmp.b / Math.max(k[2], 0.004)] : [tmp.r, tmp.g, tmp.b]; };
  const plain = (hex) => { tmp.set(hex); return [tmp.r, tmp.g, tmp.b]; };
  const tints = (seed, cls) => {
    const g = seed.garments;
    if (cls) return [...plain(seed.body.skinTone), ...plain(g.robe), ...plain(seed.hair), ...plain(seed.wears === "bare" ? g.robe : g.mantle ?? g.sash), ...plain(seed.hair)];
    return [...plain(seed.body.skinTone), ...(g.farRobe ? asIs(g.farRobe, K["garment.robe"]) : plain(g.robe)), ...(g.farHeadwear ? asIs(g.farHeadwear, K["garment.headwear"]) : plain(g.headwear)), ...(g.farSash ? asIs(g.farSash, K["garment.sash"]) : plain(g.sash)), ...plain(seed.hair)];
  };
  const person = (c) => { const seed = personSeed(c.id, c.dayKey, c.look), cls = farClass(seed, far.classes); return { seed, cls, dayKey: c.dayKey, rgb: tints(seed, cls) }; };

  return {
    mesh,
    /** The far walk phase of a person (seconds into the walk cycle), for a rig to carry on from. */
    walkTOf: (id) => people.get(id)?.st.walkT,
    /** Update everyone's state and draw those the far level is showing. Returns the set of ids drawn. */
    place(list, ctx) {
      const { seconds, dt, meta, cap } = ctx, rows = far.info.rows;
      const t0 = performance.now(); // what re-posing the far crowd costs a frame (FR-009 at FR-007's cost; measuring only)
      const seen = new Set(), out = new Set();
      let n = 0;
      for (const s of Object.values(sets)) s.n = 0;
      for (const c of list) {
        seen.add(c.id);
        let p = people.get(c.id);
        const want = clipFor(c.actor);
        if (!p) {
          p = person(c);
          p.st = newFarState(want, Number.isFinite(c.walkT) ? c.walkT : p.seed.motionVariant.phase * 2); p.yaw = c.actor.heading ?? 0;
          people.set(c.id, p);
        } else if (p.dayKey !== c.dayKey) Object.assign(p, person(c)); // the solar day turned while they were in view
        if (Number.isFinite(c.walkT)) p.st.walkT = c.walkT; // a rig has them: its walk phase leads
        stepFar(p.st, { want, moving: c.actor.moving, build: bodyScale(p.seed.body)[2], meta, dt });
        if (c.fade <= 0.001 || n >= cap || n >= capacity) continue;
        let d = (c.actor.heading ?? p.yaw) - p.yaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        p.yaw += d * (dt ? Math.min(1, dt * 8) : 1);
        const b = p.seed.body, v = p.seed.motionVariant, set = sets[p.cls], k = set.n, attrs = set.attrs;
        const lies = lying(c.actor); // asleep (sleep.js): on the back, face up, crown away from the heading
        pos.set(c.actor.pos[0], c.actor.pos[1] + (lies ? lieLift(c.actor.pos[0], c.actor.pos[2]) : 0), c.actor.pos[2]);
        if (lies) quat.setFromEuler(euler.set(-Math.PI / 2, p.yaw, 0, "YXZ"));
        else quat.setFromAxisAngle(up, p.yaw);
        scale.set(...bodyScale(b));
        set.mesh.setMatrixAt(k, m4.compose(pos, quat, scale));
        const f = c.fade > 0.6 && !lies ? 0.95 * scale.z : 0;
        feet.setMatrixAt(n, m4.compose(pos.setY(pos.y + 0.02), quat, sFeet.set(f, 1, f)));
        const num = instanceNumbers(p.st, { seconds, variant: v, meta, rows, since: c.actor.since });
        attrs.iA.setXYZW(k, num.a[0], num.a[1], num.a[2], 0);
        attrs.iB.setXYZW(k, num.b[0], num.b[1], num.b[2], num.w);
        const t = p.rgb; // skin, robe, headwear, sash, hair: worked out once
        attrs.iT1.setXYZW(k, t[0], t[1], t[2], t[12]);
        attrs.iT2.setXYZW(k, t[3], t[4], t[5], t[13]);

        if (lies) attrs.iT3.setXYZW(k, t[12], t[13], t[14], t[14]); else attrs.iT3.setXYZW(k, t[6], t[7], t[8], t[14]);
        if (lies) attrs.iT4.setXYZW(k, t[3], t[4], t[5], c.fade); else attrs.iT4.setXYZW(k, t[9], t[10], t[11], c.fade);
        out.add(c.id);
        set.n += 1;
        n += 1;
      }
      for (const id of people.keys()) if (!seen.has(id)) people.delete(id); // out of sight: their state restarts from the seed
      for (const s of Object.values(sets)) {
        s.mesh.count = s.n;
        s.mesh.instanceMatrix.needsUpdate = true;
        for (const a of Object.values(s.attrs)) a.needsUpdate = true;
      }
      feet.count = n; drawn = n;
      feet.instanceMatrix.needsUpdate = true;
      cost += (performance.now() - t0 - cost) * 0.05; // smoothed, like the rigs' own cost figures
      return out;
    },
    /** `costMs` is what the last few frames' re-posing of the far crowd took (`posed` instances a frame); `classes`: how many of each far figure are drawn. */
    info: () => ({ drawn, posed: drawn, costMs: +cost.toFixed(3), capacity, triangles: far.info.triangles, vertices: far.info.vertices, frames: far.info.frames, classes: Object.fromEntries(Object.entries(sets).map(([name, s]) => [name || "family", s.n])) }),
  };
}
