




import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { meshLoader, loadTexture } from "./textures.js";
import { personSeed } from "../world/rotation.js";
import { bodyScale } from "../world/figure-seed.js";
import { personAt } from "../world/schedule.js";
import { zoneOf } from "../world/places.js";
import { FAMILY_DIR, MOTIONS_DIR, DRESS_DIRS } from "./figure-family.js";
import { stepWalk } from "./walk-phase.js";
import { chooseLevel, LOD, FIGURE_HEIGHT, rigDuty } from "./lod.js";
import { contactPatch } from "./kit.js";
import { lying, lieLift, FLAT } from "./sleep.js";
import { bodyIntent, BONES, GRIPS } from "./body-intent.js";
import { applyBody, inGrip } from "./body-language.js";

export { chooseLevel, LOD, rigDuty } from "./lod.js";

const MOTIONS = new URL(`../assets/${MOTIONS_DIR}/`, import.meta.url).href;
const FACE_MORPH = 0.8; // how far a seeded face weight of 1 pushes a shape key (the keys are at the extreme of each MPFB target)
const FAMILY = new URL(`../assets/${FAMILY_DIR}/`, import.meta.url).href;
const DBG = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("dbg"); // measuring only
const BEARD = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("beard"); // stills only: every bearded man wears this beard (full, short, stub)
const LODLOG = typeof location !== "undefined" && new URLSearchParams(location.search).has("lodlog"); // review only, like `?at=`
const FADE = 0.25; // seconds to blend between clips
const FADE_RIG = 0.3; // seconds for the far figure to hand a person over (the rig is drawn whole immediately)



const CLIP_OF = { stand: "idle", ask: "idle", point: "idle", reach: "idle", hold: "idle", listen: "idle", peek: "idle", sleep: "idle", chat: "idle", wash: "idle", rake: "work-a", push: "work-a", crank: "work-a", trim: "work-b", bow: "bow", raise: "pray" };



const laden = (actor) => (actor.item ? actor.item === "wood" && (actor.moving || actor.pose === "stand") : actor.pose === "carry");
export const clipFor = (actor) => (laden(actor) || (actor.pose === "play" && !actor.moving) ? "carry" : actor.moving ? "walk" : CLIP_OF[actor.pose] ?? "idle");
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const LIE_S = 1.2; // seconds to lie down or get up


export async function loadFigureFamily() {
  const loader = meshLoader();
  const [near, mid, motions, meta, parts] = await Promise.all([
    loader.loadAsync(`${FAMILY}figure-near.glb`), loader.loadAsync(`${FAMILY}figure-mid.glb`), loader.loadAsync(`${MOTIONS}motions.glb`),
    fetch(`${MOTIONS}motions.json`).then((r) => r.json()), fetch(`${FAMILY}figure-parts.json`).then((r) => r.json()),
  ]);

  const textures = {};
  for (const file of parts.textures) {
    const colour = /-color\./.test(file);
    textures[file] = loadTexture(`${FAMILY_DIR}/${file}`, { srgb: colour, flipY: false, wrap: /hair/.test(file), anisotropy: 4 });
  }
  return { near: near.scene, mid: mid.scene, clips: motions.animations, meta, parts: parts.parts, textures };
}

const dresses = new Map();


export function loadDress(name, family = null) {
  if (!dresses.has(name)) {
    let loading;
    try {
      const dir = DRESS_DIRS[name], base = new URL(`../assets/${dir}/`, import.meta.url).href, loader = meshLoader();
      loading = Promise.all([loader.loadAsync(`${base}dress-near.glb`), loader.loadAsync(`${base}dress-mid.glb`), fetch(`${base}dress-parts.json`).then((r) => r.json())]).then(async ([near, mid, info]) => {
        const textures = {};
        for (const file of info.textures) textures[file] = loadTexture(`${dir}/${file}`, { srgb: /-color\./.test(file), flipY: false, anisotropy: 4 });
        for (const file of info.shared ?? []) textures[file] = family?.textures[file] ?? loadTexture(`${FAMILY_DIR}/${file}`, { srgb: /-color\./.test(file), flipY: false, wrap: /hair/.test(file), anisotropy: 4 });
        const parts = { ...info.parts, ...(info.held?.parts ?? {}) }, held = {};
        if (info.held) (await loader.loadAsync(`${base}${info.held.file}`)).scene.traverse((o) => { if (o.isMesh && info.held.parts[partName(o)]) held[partName(o).replace(/^held\./, "")] = o; });
        return { near: near.scene, mid: mid.scene, parts, hides: info.hides ?? [], held, textures };
      }).catch(() => null);
    } catch { loading = Promise.resolve(null); }
    dresses.set(name, loading);
  }
  return dresses.get(name);
}

const partName = (o) => o.userData?.name ?? o.name;


function dressLevel(level, template, dress, materials) {
  const host = Object.values(level.parts)[0], skeleton = host.skeleton, index = new Map(skeleton.bones.map((b, i) => [b.name, i]));
  const out = {};
  template.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const name = partName(o);
    if (!dress.parts[name]) return;
    const map = o.skeleton.bones.map((b) => index.get(b.name));
    if (map.some((v) => v === undefined)) return; // a bone the family does not have: not this family's dress
    if (!o.userData.onFamily) {
      let geometry = o.geometry;
      if (map.some((v, i) => v !== i)) {
        geometry = o.geometry.clone();
        const a = geometry.attributes.skinIndex;
        for (let i = 0; i < a.count; i += 1) a.setXYZW(i, map[a.getX(i)], map[a.getY(i)], map[a.getZ(i)], map[a.getW(i)]);
      }
      o.userData.onFamily = geometry;
    }
    const m = new THREE.SkinnedMesh(o.userData.onFamily, materials[name]);
    m.name = name;
    m.frustumCulled = false;
    m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale);
    host.parent.add(m);
    m.bind(skeleton, o.bindMatrix);
    out[name] = m;
  });
  return out;
}

const STANCE = ["hips", "thighL", "thighR", "shinL", "shinR", "footL", "footR"];
const LEGS = ["thighL", "thighR", "shinL", "shinR"]; // what the foot pin turns
function makeLevel(template, family, materials) {
  const PART_NAMES = Object.keys(family.parts);
  const root = cloneSkinned(template), parts = {};
  root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    const name = partName(o);
    if (!PART_NAMES.includes(name)) return;
    o.material = materials[name];
    o.frustumCulled = false; // skinned bounds follow the rest pose; people are small and few
    parts[name] = o;
  });

  const meshes = Object.values(parts), shared = meshes[0]?.skeleton;
  if (shared) for (const m of meshes) if (m.skeleton !== shared) m.bind(shared, m.bindMatrix);
  const mixer = new THREE.AnimationMixer(root), actions = {};
  for (const clip of family.clips) { const a = mixer.clipAction(clip); a.play(); a.timeScale = 0; a.weight = 0; actions[clip.name] = a; }
  root.visible = false;

  const stance = STANCE.map((n) => root.getObjectByName(n)).filter(Boolean).map((bone) => ({ bone, q: bone.quaternion.clone(), p: bone.position.clone() }));
  return { root, parts, mixer, actions, stance };
}



const SKIN_LIT = typeof location === "undefined" || new URLSearchParams(location.search).get("skin") !== "0";
function skinLight(m) {
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_pars_fragment>", THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      "reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",

      `float up = clamp( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz == vec3( 0.0 ) ? 0.0 : dot( geometryNormal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ), -1.0, 1.0 );
\tfloat sky = 0.5 + 0.5 * up;
\tvec3 shade = mix( vec3( 0.42, 0.34, 0.29 ), vec3( 1.15, 1.12, 1.10 ), sky );
\treflectedLight.indirectDiffuse += irradiance * shade * BRDF_Lambert( material.diffuseColor );` ).replace(
      "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",

      `float wrapNL = clamp( ( dot( geometryNormal, directLight.direction ) + 0.25 ) / 1.25, 0.0, 1.0 );
\tfloat band = smoothstep( 0.0, 0.16, wrapNL ) * ( 1.0 - smoothstep( 0.16, 0.36, wrapNL ) );
\tvec3 scatter = mix( vec3( 1.0 ), vec3( 1.12, 0.74, 0.62 ), band );
\treflectedLight.directDiffuse += directLight.color * wrapNL * scatter * BRDF_Lambert( material.diffuseColor );`));

    shader.fragmentShader = shader.fragmentShader.replace("#include <aomap_fragment>", THREE.ShaderChunk.aomap_fragment.replace(
      "float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;",
      "float ambientOcclusion = max( 0.0, ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0 );"));
  };
  m.customProgramCacheKey = () => "skin-lit-2";
}


function partMaterial(family, name) {
  const cfg = family.parts[name], t = cfg.textures ?? {};
  const skin = name === "body" || name.startsWith("body."); // the family's skin, and the skin a dress brings (body.limbs, body.woman, body.child)
  const eyes = name === "eyes" || name.startsWith("eyes."); // the family's eyes, and those of a dress that brings its own head
  const m = new THREE.MeshStandardMaterial({
    vertexColors: !skin && !eyes, // the parts that carry COLOR_0 (fold shading, edge alpha)
    map: t.map ? family.textures[t.map] : null, normalMap: t.normalMap ? family.textures[t.normalMap] : null, aoMap: t.aoMap ? family.textures[t.aoMap] : null,
    roughness: cfg.roughness ?? 0.8, metalness: cfg.metalness ?? 0, side: cfg.doubleSided ? THREE.DoubleSide : THREE.FrontSide,

    alphaTest: cfg.alphaTest ?? 0, alphaHash: cfg.alpha === "hash",
    transparent: false,
  });
  if (eyes) m.envMapIntensity = 0.3; // the cornea would mirror the whole sky otherwise
  if (skin && SKIN_LIT) { skinLight(m); m.aoMapIntensity = 1.4; } // the baked occlusion, pushed a little: the creases of the eyes, nose and lips are shaded from the ambient light (at 2.6, the old family's value, the toes of the whole foot went black)
  if (m.normalMap) m.normalScale.set(0.9, 0.9);
  return m;
}



export function createFigureRigs(scene, family, { size, shadows = true }) {
  const rigs = [];
  for (let i = 0; i < size; i += 1) {
    const names = Object.keys(family.parts);
    const mats = Object.fromEntries(names.map((n) => [n, partMaterial(family, n)]));
    const matsMid = Object.fromEntries(names.map((n) => [n, partMaterial(family, n)]));
    const group = new THREE.Group();
    const near = makeLevel(family.near, family, mats), mid = makeLevel(family.mid, family, matsMid);
    group.add(near.root, mid.root);

    group.add(contactPatch(0.95, 0.008)); // low: the toes of a bare foot are under 2 cm high, and a patch above them darkened them

    const wood = new THREE.MeshStandardMaterial({ color: "#7a5532", roughness: 0.9 }), logs = new THREE.MeshStandardMaterial({ color: "#a47a4c", roughness: 0.95 });
    const rake = new THREE.Group();
    rake.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1, 6).translate(0, 0.5, 0), wood));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.05), wood); head.position.y = 0.02; rake.add(head);
    for (let k = -3; k <= 3; k += 1) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, 0.018), wood); tooth.position.set(k * 0.065, -0.04, 0); rake.add(tooth); }
    const bundle = new THREE.Group();
    for (const [x, y] of [[-0.1, 0], [0.1, 0], [0, 0.17], [-0.2, 0.17], [0.2, 0.17]]) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 7).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), logs); log.position.set(x, y, 0); bundle.add(log); }

    const wicker = new THREE.MeshStandardMaterial({ color: "#a8834f", roughness: 0.95, side: THREE.DoubleSide }), basket = new THREE.Group();
    basket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.24, 12, 1, true).translate(0, 0.12, 0), wicker), new THREE.Mesh(new THREE.CircleGeometry(0.17, 12).rotateX(-Math.PI / 2).translate(0, 0.005, 0), wicker), new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 4, 14).rotateX(Math.PI / 2).translate(0, 0.24, 0), wicker));
    rake.visible = bundle.visible = basket.visible = false;
    rake.matrixWorldAutoUpdate = bundle.matrixWorldAutoUpdate = basket.matrixWorldAutoUpdate = false;
    group.add(rake, bundle, basket);
    group.visible = false;
    group.matrixWorldAutoUpdate = false; // a rig that is not drawn is not walked over by the scene's matrix update either
    scene.add(group);
    rigs.push({ group, near, mid, rake, bundle, basket, item: null, things: null, mats, matsMid, id: null, seed: null, level: 0, since: LOD.cooldown, coverage: 0, appear: 0, leaving: false, weights: Object.fromEntries(family.clips.map((c) => [c.name, 0])), clip: "idle", walkT: 0, last: null, speed: 0, turn: 0, frame: i });
  }
  const byId = new Map();

  const talkers = new Map();
  const focusOf = (a) => { const p = a.chat && !a.chat.talk ? talkers.get(a.chat.g) : null; return p ? [p[0], p[1] + 1.55, p[2]] : null; };
  const switchLog = []; // `?lodlog=1` only: every level change, with the numbers it was decided on (review, tests)
  const cost = { speed: 0, mixer: 0, ik: 0, props: 0 }, acc = { speed: 0, mixer: 0, ik: 0, props: 0 }; // milliseconds a frame (smoothed), for measuring only
  const clipDuration = Object.fromEntries(family.clips.map((c) => [c.name, c.duration]));
  let shadowsOn = shadows, limit = size, items = null; // `items`: what makes the things of the daily offering (scene/tamid.js)
  const stubSkin = new THREE.Color(), greyed = new THREE.Color(), SILVER = new THREE.Color("#d8d3cb");

  const greyHair = (s) => greyed.set(s.hair).lerp(SILVER, s.hairFacets?.grey ?? 0);
  const TINT = { skin: (s) => s.body.skinTone, hair: greyHair, robe: (s) => s.garments.robe, mantle: (s) => s.garments.mantle ?? s.garments.robe, headwear: (s) => s.garments.headwear, sash: (s) => s.garments.sash };
  const tint = (rig, seed) => {
    for (const set of [rig.mats, rig.matsMid]) for (const [name, m] of Object.entries(set)) { const k = family.parts[name].tint; m.color.set(k ? TINT[k](seed) : "#ffffff"); }
    rig.group.scale.set(...bodyScale(seed.body));
    rig.depth = rig.group.scale.z; // its own depth, before sleep presses it flat
    const style = BEARD && seed.beardStyle !== "none" ? BEARD : seed.beardStyle;
    for (const lv of [rig.near, rig.mid]) {
      if (lv.parts.beard) lv.parts.beard.visible = style === "full" || (!lv.parts["beard.short"] && seed.beard);
      if (lv.parts["beard.short"]) lv.parts["beard.short"].visible = style === "short";
      if (lv.parts["beard.stub"]) lv.parts["beard.stub"].visible = style === "stub";
    }
    greyHair(seed);
    for (const set of [rig.mats, rig.matsMid]) for (const [name, m] of Object.entries(set)) if (family.parts[name].tint === "hair") m.color.copy(greyed);

    for (const set of [rig.mats, rig.matsMid]) set["beard.stub"]?.color.copy(greyed).lerp(stubSkin.set(seed.body.skinTone), 0.45);

    for (const lv of [rig.near, rig.mid]) lv.root.getObjectByName("head")?.scale.setScalar(seed.ageBand === "child" && seed.dress !== "child" ? 1.3 : 1);

    if (seed.face) for (const lv of [rig.near, rig.mid]) for (const part of Object.values(lv.parts)) {
      const morphs = part.morphTargetInfluences;
      if (morphs) for (let i = 0; i < morphs.length; i += 1) morphs[i] = (seed.face[i] ?? 0) * FACE_MORPH;
    }
    wear(rig, seed.dress ?? null);
  };


  function unclad(rig, on) {
    rig.unclad = on;
    if (rig.dress) return;
    for (const lv of [rig.near, rig.mid]) for (const n of ["garment.headwear", "garment.sash"]) if (lv.parts[n]) lv.parts[n].visible = !on;
  }
  const setCast = (rig, on) => {

    for (const lv of [rig.near, rig.mid]) for (const m of [...Object.values(lv.parts), ...Object.values(lv.dress ?? {})]) { m.castShadow = on && lv === rig.near; m.receiveShadow = true; }
    if (rig.instrument) rig.instrument.castShadow = on;
  };


  function wear(rig, name = null) {
    if (rig.dress !== name) {
      if (rig.instrument) { rig.instrument.removeFromParent(); rig.instrument = null; }
      for (const lv of [rig.near, rig.mid]) {
        for (const m of Object.values(lv.dress ?? {})) m.removeFromParent();
        lv.dress = null;
        for (const n of rig.hidden ?? []) if (lv.parts[n]) lv.parts[n].visible = true;
      }
      rig.hidden = null; rig.outside = null;
      rig.dress = name;
    }
    if (!name) return;
    loadDress(name, family).then((dress) => {
      if (!dress || rig.dress !== name) return; // it could not be loaded, or the rig has gone to someone in other clothes
      rig.dressMats ??= {};
      const mats = rig.dressMats[name] ??= [0, 1].map(() => Object.fromEntries(Object.keys(dress.parts).map((n) => [n, partMaterial(dress, n)])));
      if (!rig.near.dress) {
        rig.near.dress = dressLevel(rig.near, dress.near, dress, mats[0]);
        rig.mid.dress = dressLevel(rig.mid, dress.mid, dress, mats[1]);
        rig.hidden = dress.hides;
        for (const lv of [rig.near, rig.mid]) for (const n of dress.hides) if (lv.parts[n]) lv.parts[n].visible = false;
        rig.outside = Object.keys(dress.parts).filter((n) => dress.parts[n].where === "outside-court"); // sandals: not worn in the court
      }
      const seed = rig.seed;

      for (const lv of [rig.near, rig.mid]) for (const [n, part] of Object.entries(lv.dress)) { const how = dress.parts[n].wear; if (how) part.visible = how === (seed?.wears ?? "mantle"); }
      for (const set of mats) for (const [n, m] of Object.entries(set)) { const k = dress.parts[n].tint; m.color.set(k && seed ? TINT[k](seed) : "#ffffff"); }
      if (seed?.face) for (const lv of [rig.near, rig.mid]) for (const part of Object.values(lv.dress)) {
        const morphs = part.morphTargetInfluences;
        if (morphs) for (let i = 0; i < morphs.length; i += 1) morphs[i] = (seed.face[i] ?? 0) * FACE_MORPH;
      }

      if (rig.instrument) { rig.instrument.removeFromParent(); rig.instrument = null; }
      const held = seed?.holds && dress.held?.[seed.holds];
      if (held) {
        rig.instrument = new THREE.Mesh(held.geometry, mats[0][`held.${seed.holds}`]);
        rig.instrument.visible = false; rig.instrument.matrixWorldAutoUpdate = false; rig.instrument.frustumCulled = false;
        rig.instrument.receiveShadow = true;
        rig.group.add(rig.instrument);
      }
      setCast(rig, rig.cast ?? shadowsOn);
    });
  }
  setShadowsAll();
  function setShadowsAll() { for (const r of rigs) setCast(r, shadowsOn); }

  function pose(rig, actor, world, dt, switchedTo = null, alive = "near") {
    const want = clipFor(actor), seed = rig.seed, v = seed.motionVariant;

    rig.last = [actor.pos[0], actor.pos[2]];
    const tS = performance.now();
    const t = world.seconds * 1000, a = actor.speed === undefined ? personAt(rig.id, t - 250) : null, b = a ? personAt(rig.id, t + 250) : null;
    const target = actor.speed ?? (a.visible && b.visible ? Math.hypot(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) / 0.5 : 0); // `actor.speed` is for tests
    rig.speed += (target - rig.speed) * Math.min(1, dt * 10);
    acc.speed += performance.now() - tS;

    for (const name of Object.keys(rig.weights)) {
      const target = name === want ? 1 : 0, w = rig.weights[name];
      rig.weights[name] = w + clamp(target - w, -dt / FADE, dt / FADE);
    }
    rig.clip = want;
    rig.playing = actor.pose === "play" && !actor.moving;
    if (rig.outside?.length) { // what is worn only outside the court (sandals): off in the court and in the Sanctuary
      const z = zoneOf(actor.pos[0], actor.pos[2]), shod = z !== "court" && z !== "heichal";
      for (const lv of [rig.near, rig.mid]) for (const n of rig.outside) if (lv.dress?.[n]) lv.dress[n].visible = shod;
    }
    const locomotion = want === "walk" || want === "carry";
    rig.holding = want === "carry" && !actor.moving;
    const meta = family.meta[want];
    rig.walkT = stepWalk(rig.walkT, { want, moving: actor.moving, speed: rig.speed, build: bodyScale(seed.body)[2], meta, dt });

    rig.group.position.set(actor.pos[0], actor.pos[1], actor.pos[2]);

    const kneelTo = actor.pose === "kneel" ? 1 : 0, kneel0 = rig.kneel ?? 0;
    rig.kneel = dt ? kneel0 + clamp(kneelTo - kneel0, -dt / 1.1, dt / 1.1) : kneelTo;
    if (rig.kneel || kneel0) { const k = 0.44 * rig.kneel * rig.kneel * (3 - 2 * rig.kneel); rig.group.position.y -= k; rig.group.children[2].position.y = 0.008 + k; }
    rig.want = actor.item ?? null;
    rig.seconds = world.seconds;
    if (actor.heading !== null && actor.heading !== undefined) {
      let d = actor.heading - rig.group.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      rig.group.rotation.y += d * (dt ? Math.min(1, dt * 8) : 1);
    }

    const lieTo = lying(actor) ? 1 : 0, lie0 = rig.lie ?? 0;
    rig.lie = dt ? lie0 + clamp(lieTo - lie0, -dt / LIE_S, dt / LIE_S) : lieTo;
    const lieMoved = rig.lie !== lie0 || rig.lieFresh;
    rig.lieFresh = false;
    if (rig.lie > 0 || lie0 > 0 || lieMoved) {
      rig.group.rotation.order = "YXZ";
      rig.group.rotation.x = -Math.PI / 2 * rig.lie;
      rig.group.scale.z = (rig.depth ?? 1) * (1 - (1 - FLAT) * rig.lie); // flat under the blanket
      rig.group.position.y += lieLift(actor.pos[0], actor.pos[2]) * rig.lie;
      rig.group.children[2].visible = rig.lie < 0.5; // the patch at the feet
    }
    if ((rig.lie > 0.5) !== Boolean(rig.unclad)) unclad(rig, rig.lie > 0.5);

    const it = bodyIntent(actor, world.seconds, seed.motionVariant.phase * 37, focusOf(actor), rig.group.rotation.y), bs = rig.bls ??= { yaw: 0, pitch: 0, lean: 0, wR: 0, wL: 0, R: [0, -0.5, 0.1], L: [0, -0.5, 0.1] };
    const ke = dt ? Math.min(1, dt * 4) : 1, kh = dt ? Math.min(1, dt * 14) : 1;
    for (const k of ["yaw", "pitch", "lean", "wR", "wL"]) bs[k] += (it[k] - bs[k]) * ke;
    for (const s of ["R", "L"]) { const g = it[`g${s}`]; if (g) bs[`g${s}`] = g; bs[`h${s}`] = (bs[`h${s}`] ?? 0) + ((g ? 1 : 0) - (bs[`h${s}`] ?? 0)) * kh; }
    for (const s of ["R", "L"]) if (it[s]) for (let i = 0; i < 3; i += 1) bs[s][i] += (it[s][i] - bs[s][i]) * (bs[`w${s}`] < 0.05 ? 1 : kh);
    rig.pose = actor.pose;
    const duty = rigDuty({ alive, frame: world.frame, slot: rig.frame, dt, locomotion, justSwitched: Boolean(switchedTo) });

    if (!duty.pose) {
      if (lieMoved) rig.group.updateMatrixWorld(true); // lying down or getting up moves the whole body, posed or not

      rig.group.matrixWorldAutoUpdate = false;
      rig.near.root.matrixWorldAutoUpdate = false;
      rig.mid.root.matrixWorldAutoUpdate = false;
      return;
    }
    rig.group.updateMatrixWorld(true);
    const levels = [rig.near, rig.mid].filter((lv) => lv.root.visible);
    const evaluate = (lv, ticked, ik) => {
      if (!ticked) return;
      if (!ik) lv.pins = null; // a mid rig must not keep a foot pin from when it was near
      for (const [name, a] of Object.entries(lv.actions)) {
        const w = rig.weights[name];
        a.enabled = w > 0.001;
        if (!a.enabled) continue;
        a.weight = w;
        const dur = clipDuration[name];
        const t = name === "walk" || name === "carry" ? rig.walkT / (family.meta[name].duration || dur) : rig.lie > 0.5 ? v.phase : world.seconds * v.rate / dur + v.phase; // a sleeper does not sway
        a.time = name === "bow" && actor.since !== null && actor.since !== undefined ? clamp(world.seconds - actor.since, 0, dur - 1e-3) : (((t % 1) + 1) % 1) * dur; // a bow with the others is once, from its start
      }
      const t1 = performance.now();

      lv.bl ??= Object.fromEntries(BONES.map((n) => [n, lv.root.getObjectByName(n)]));
      const bl = Object.values(lv.bl);
      if (lv.blQ && lv.blDirty) bl.forEach((b, i) => b.quaternion.copy(lv.blQ[i]));
      lv.mixer.update(0);
      lv.blQ ??= bl.map((b) => b.quaternion.clone());
      bl.forEach((b, i) => lv.blQ[i].copy(b.quaternion));
      const wb = clamp(rig.weights.idle + rig.weights.walk);
      lv.blDirty = wb > 0.01 && bl.every(Boolean);
      if (lv.blDirty) applyBody(lv, lv.bl, rig.group, bs, wb);
      if (rig.playing) { // standing with an instrument: the arms are the carry clip's, the legs stand
        const k = clamp(rig.weights.carry);
        for (const s of lv.stance) { s.bone.quaternion.slerp(s.q, k); if (s.bone.name === "hips") s.bone.position.lerp(s.p, k); }
      }
      const t2 = performance.now();
      if (ik) {

        const key = `${rig.id}|${rig.walkT}|${world.seconds}|${want}`;
        lv.legs ??= LEGS.map((n) => lv.root.getObjectByName(n)).filter(Boolean);
        if (dt === 0 && lv.legKey === key) lv.legs.forEach((b, i) => b.quaternion.copy(lv.legQ[i]));
        else { lv.legQ = lv.legs.map((b) => b.quaternion.clone()); lv.legKey = key; }
        pinFeet(rig, lv, locomotion ? want : rig.clip);
      }
      const t3 = performance.now();
      if (lv.root.visible && (lv === rig.near || !rig.near.root.visible)) holdProps(rig, lv);
      acc.mixer += t2 - t1; acc.ik += t3 - t2; acc.props += performance.now() - t3;
    };

    for (const lv of levels) evaluate(lv, duty.pose, duty.ik && lv === rig.near && rig.lie === 0); // no feet to pin on the ground when lying
  }

  const hr = new THREE.Vector3(), hl = new THREE.Vector3(), axis = new THREE.Vector3(), mid = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  function holdProps(rig, lv) {
    const carrying = rig.weights.carry > 0.5, play = carrying && rig.playing && Boolean(rig.instrument);

    if (rig.item !== rig.want && (!rig.want || rig.want === "wood" || items?.ready())) dress(rig);
    const held = rig.want && rig.want !== "wood";
    const rake = rig.weights["work-a"] > 0.5 && rig.pose === "rake", load = carrying && !rig.playing && !held, basket = load && rig.look === "villager";
    rig.rake.visible = rake; rig.bundle.visible = load && !basket; rig.basket.visible = basket;
    rig.rake.matrixWorldAutoUpdate = rake; rig.bundle.matrixWorldAutoUpdate = load && !basket; rig.basket.matrixWorldAutoUpdate = basket; // held things only cost when held
    if (rig.instrument) rig.instrument.visible = rig.instrument.matrixWorldAutoUpdate = play;
    if (!rake && !load && !play && !rig.things) return;
    const L = lv.root.getObjectByName("handL"), R = lv.root.getObjectByName("handR");
    if (!L || !R) return;
    lv.root.updateMatrixWorld(true);
    L.getWorldPosition(hl); R.getWorldPosition(hr);
    mid.copy(hl).add(hr).multiplyScalar(0.5);
    if (rig.things) holdThings(rig, lv);
    if (rake) {

      axis.copy(hr).sub(hl);
      if (axis.lengthSq() < 1e-4) axis.set(0, 1, 0);
      axis.normalize(); if (axis.y < 0) axis.negate();
      const low = hl.y < hr.y ? hl : hr;
      rig.rake.position.copy(rig.group.worldToLocal(low.clone().addScaledVector(axis, -0.9)));
      rig.rake.quaternion.setFromUnitVectors(up, axis);
      rig.rake.quaternion.premultiply(rig.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      rig.rake.scale.set(1, 1.6, 1);
    } else if (play) {

      rig.instrument.position.copy(rig.group.worldToLocal(mid.clone()));
      rig.instrument.quaternion.copy(rig.group.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(hr.x - hl.x, hr.z - hl.z)));
    } else if (load) {
      const held = basket ? rig.basket : rig.bundle;
      held.position.copy(rig.group.worldToLocal(mid.clone().add(new THREE.Vector3(0, basket ? 0.02 : 0.1, 0))));
      held.quaternion.copy(rig.group.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(hr.x - hl.x, hr.z - hl.z)));
    }
  }


  function dress(rig) {
    for (const o of Object.values(rig.things ?? {})) o.removeFromParent();
    rig.item = rig.want; rig.things = null;
    const made = rig.want && rig.want !== "wood" ? items.make(rig.want) : null;
    if (!made) return;
    rig.things = made;
    for (const o of Object.values(made)) { o.traverse((m) => { m.frustumCulled = false; }); rig.group.add(o); }
  }
  const hm = new THREE.Vector3(), gm = new THREE.Vector3(), gl = new THREE.Vector3();

  const heldAt = (rig, side, wrist, out) => { rig.group.worldToLocal(out.copy(wrist)); const g = rig.bls?.[`g${side}`]; return g ? out.addScaledVector(inGrip(g, side, gm), 1 / (rig.group.scale.y || 1)) : out; };
  function holdThings(rig, lv) {
    const g = rig.group, { R, L, both, mouth } = rig.things, k = 1 / (g.scale.y || 1), of = GRIPS[rig.item] ?? {};
    heldAt(rig, "R", hr, hm); heldAt(rig, "L", hl, gl);
    for (const [o, at, h] of [[R, hm, of.R], [L, gl, of.L]]) if (o) {
      o.position.copy(at); o.rotation.set(0, h?.d[1] === -1 ? Math.PI / 2 : 0, 0); // a slab hangs edge on, between the fingers and the thumb
      if (h?.p[1] === 1) o.position.y -= rig.item === "salt" ? 0 : 0.062; // on the open palm
      o.scale.setScalar(k); o.userData.alive?.(rig.seconds, rig.pose);
    }
    if (both) {
      both.position.copy(hm).add(gl).multiplyScalar(0.5); both.position.y -= { cup: 0.07, wine: 0, cakes: 0.004 }[rig.item] ?? 0.03;
      both.rotation.set(rig.pose === "pour" ? 1.25 : 0, 0, 0); both.scale.setScalar(k);
    }
    if (mouth) {
      if (rig.pose === "trumpet") { lv.root.getObjectByName("head").getWorldPosition(hm); g.worldToLocal(hm); mouth.position.set(hm.x, hm.y + 0.055 * k, hm.z + 0.125 * k); mouth.rotation.set(-0.16, 0, 0); } // from the lips, along the hands, a little up
      else { mouth.position.copy(hm); mouth.position.y += 0.14; mouth.rotation.set(1.45, 0, 0); } // upright in the fist, the bell down
      mouth.scale.setScalar(k);
    }
  }


  const A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3(), Bn = new THREE.Vector3(), Fw = new THREE.Vector3();
  const q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qw = new THREE.Quaternion();
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  function turnBone(bone, from, to) {

    q.setFromUnitVectors(from, to);
    bone.getWorldQuaternion(qw);
    bone.parent.getWorldQuaternion(qp);
    bone.quaternion.copy(qp.invert().multiply(q).multiply(qw));
    bone.updateMatrixWorld(true);
  }
  function pinFeet(rig, lv, clip) {
    const loco = rig.holding ? 0 : smooth(0.5, 1, rig.weights.walk + rig.weights.carry);
    const meta = family.meta[clip === "carry" ? "carry" : "walk"], u = rig.walkT / meta.duration;
    const pins = (lv.pins ??= { L: null, R: null });
    for (const side of ["L", "R"]) {
      const contact = (meta.contacts.find((c) => c.foot === side)?.t ?? 0) / meta.duration;

      const s = (((u - contact) % 1) + 1) % 1, stance = 0.5;
      const inStance = loco > 0 && s < stance;
      const thigh = lv.root.getObjectByName(`thigh${side}`), shin = lv.root.getObjectByName(`shin${side}`), foot = lv.root.getObjectByName(`foot${side}`);
      if (!thigh || !shin || !foot) continue;
      lv.root.updateMatrixWorld(true);
      if (!inStance) { pins[side] = null; continue; }
      foot.getWorldPosition(Fw);
      if (!pins[side] || Math.hypot(pins[side].x - Fw.x, pins[side].z - Fw.z) > 1.5) pins[side] = Fw.clone(); // a pin left from before a hide or a hand-over is stale
      const w = loco * smooth(0, 0.06, s) * (1 - smooth(0.38, 0.5, s));
      if (w < 0.01) { if (s < 0.1) pins[side] = Fw.clone(); continue; }
      T.set(pins[side].x, Fw.y, pins[side].z).lerp(Fw, 1 - w);
      thigh.getWorldPosition(A); shin.getWorldPosition(B);
      const l1 = A.distanceTo(B), l2 = B.distanceTo(Fw);
      const reach = Math.min(A.distanceTo(T), (l1 + l2) * 0.999);
      N.copy(T).sub(A).normalize();

      P.copy(B).sub(A); P.addScaledVector(N, -P.dot(N));
      if (P.lengthSq() < 1e-6) P.set(0, 0, 1).applyQuaternion(rig.group.quaternion);
      P.normalize();
      const a = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      Bn.copy(A).addScaledVector(N, a).addScaledVector(P, h);
      turnBone(thigh, B.sub(A).normalize(), Bn.clone().sub(A).normalize());
      shin.getWorldPosition(B);
      foot.getWorldPosition(Cc);
      turnBone(shin, Cc.sub(B).normalize(), T.clone().sub(B).normalize());
    }
  }

  return {
    size,
    get loaded() { return true; },

    walkTOf(id) { return byId.get(id)?.walkT; },

    setItems(lib) { items = lib; },

    handAt(id, side, out) { const r = byId.get(id), h = r && (r.near.root.visible ? r.near : r.mid).root.getObjectByName(`hand${side}`); if (!h) return false; h.getWorldPosition(gl); r.group.localToWorld(heldAt(r, side, gl, out)); return true; },

    itemPoint(id, point) { const o = byId.get(id)?.things?.both; if (!o) return false; o.updateWorldMatrix(true, false); o.localToWorld(point); return true; },

    setLimit(n) { limit = n; },
    setShadows(on) { shadowsOn = on; setShadowsAll(); for (const r of rigs) r.cast = undefined; },

    park(pos) {
      const r = rigs[0];
      r.group.position.set(pos[0], pos[1], pos[2]);
      r.group.rotation.set(0, 0, 0);
      r.group.visible = r.near.root.visible = r.mid.root.visible = true;
      r.group.matrixWorldAutoUpdate = r.near.root.matrixWorldAutoUpdate = r.mid.root.matrixWorldAutoUpdate = true;
      return r.group;
    },
    unpark() { const r = rigs[0]; r.group.visible = r.near.root.visible = r.mid.root.visible = false; },

    place(candidates, world, dt, lod) {
      for (const k of Object.keys(acc)) acc[k] = 0;

      const perMetre = 1 / (2 * Math.tan((((lod.fovY ?? 62) * Math.PI) / 180) / 2));
      const all = new Map(candidates.map((c) => [c.id, c]));
      talkers.clear();
      for (const c of candidates) if (c.actor.chat?.talk) talkers.set(c.actor.chat.g, c.actor.pos);
      const wanted = candidates.filter((c) => c.d < lod.mid).slice(0, Math.min(size, limit)), ids = new Set(wanted.map((c) => c.id));

      for (const [id, rig] of byId) if (!ids.has(id)) rig.leaving = true;
      const free = rigs.filter((r) => r.id === null);
      const drawn = new Map();
      const roster = [...wanted, ...[...byId].filter(([id, r]) => r.leaving && !ids.has(id) && all.has(id)).map(([id]) => all.get(id))];
      for (const c of roster) {
        let rig = byId.get(c.id);
        if (rig && ids.has(c.id)) rig.leaving = false;
        if (!rig) {
          rig = free.pop();
          if (!rig) continue;
          rig.id = c.id; byId.set(c.id, rig); rig.look = c.look; rig.bls = null; rig.kneel = c.actor.pose === "kneel" ? 1 : 0; rig.group.children[2].position.y = 0.008;
          if (rig.unclad) unclad(rig, false);
          rig.seed = personSeed(c.id, c.dayKey, c.look); rig.dayKey = c.dayKey;
          tint(rig, rig.seed);
          rig.lie = lying(c.actor) ? 1 : 0; rig.lieFresh = true; // arrives lying or standing, not lying down in view
          rig.near.pins = rig.mid.pins = null;
          rig.group.rotation.y = c.actor.heading ?? 0;
          rig.last = null; rig.speed = 0; rig.appear = 0; rig.leaving = false; rig.since = 0;
          rig.level = c.d > lod.near ? 1 : 0; // it arrives at the level it belongs to, and is not switched again for a cooldown
          rig.walkT = Number.isFinite(c.walkT) ? c.walkT : rig.seed.motionVariant.phase * 2; // the far figure's own walk phase, so the legs do not jump
          for (const k of Object.keys(rig.weights)) rig.weights[k] = k === clipFor(c.actor) ? 1 : 0;
        }
        if (rig.dayKey !== c.dayKey) { rig.seed = personSeed(c.id, c.dayKey, c.look); rig.dayKey = c.dayKey; tint(rig, rig.seed); } // the solar day turned while they were in view
        rig.appear += clamp((rig.leaving ? 0 : 1) - rig.appear, -dt / FADE_RIG, dt / FADE_RIG);
        if (dt === 0) rig.appear = rig.leaving ? 0 : 1; // a still frame is drawn complete

        const height = FIGURE_HEIGHT * rig.seed.body.height;
        const coverage = (height * perMetre) / Math.max(c.d, 1e-4);
        rig.coverage = coverage;
        let switchedTo = null;
        rig.since += 1; // frames since the level was chosen: zero on the frame it was, so the cooldown is exact
        if (lod.force === "near" || lod.force === "mid") {
          const want = lod.force === "near" ? 0 : 1; // `?lod=` is for tests: the level is pinned and nothing is logged
          if (rig.level !== want) { rig.level = want; rig.since = 0; }
        } else if (!rig.leaving) {
          const decision = chooseLevel({ coverage, nearCoverage: (height * perMetre) / lod.near, level: rig.level, since: rig.since, frame: world.frame, rigFrame: rig.frame });
          if (decision.switched) {
            switchedTo = decision.level;
            rig.since = 0;
            if (LODLOG) switchLog.push({ id: c.id, frame: world.frame, coverage: +coverage.toFixed(4), from: rig.level, to: decision.level, d: +c.d.toFixed(2) });
          }
          rig.level = decision.level;
        }
        rig.near.root.visible = rig.level === 0;
        rig.mid.root.visible = rig.level === 1;
        rig.group.visible = DBG !== "hide";
        rig.group.matrixWorldAutoUpdate = true;
        rig.near.root.matrixWorldAutoUpdate = rig.near.root.visible;
        rig.mid.root.matrixWorldAutoUpdate = rig.mid.root.visible;
        const alive = c.ring === "mid" ? "mid" : "near";
        const cast = shadowsOn && alive === "near";
        if (rig.cast !== cast) { rig.cast = cast; setCast(rig, cast); }
        if (DBG !== "nopose") pose(rig, c.actor, world, dt, switchedTo, alive);
        drawn.set(c.id, rig.appear);
        if (rig.leaving && rig.appear <= 0.001) { byId.delete(c.id); rig.id = null; rig.leaving = false; rig.group.visible = false; rig.group.matrixWorldAutoUpdate = false; drawn.delete(c.id); }
      }
      for (const [id, rig] of [...byId]) if (!all.has(id)) { byId.delete(id); rig.id = null; rig.leaving = false; rig.group.visible = false; rig.group.matrixWorldAutoUpdate = false; } // gone from the world
      for (const k of Object.keys(acc)) cost[k] += (acc[k] - cost[k]) * 0.05;
      return drawn;
    },

    probe() {
      const out = [], v = new THREE.Vector3();
      for (const r of rigs) {
        if (!r.id) continue;
        const lv = r.near.root.visible ? r.near : r.mid, feet = {};
        for (const side of ["L", "R"]) { lv.root.getObjectByName(`foot${side}`)?.getWorldPosition(v); feet[side] = v.toArray(); }
        out.push({ id: r.id, clip: r.clip, speed: r.speed, pos: r.group.position.toArray(), feet, level: lv === r.near ? "near" : "mid", levelIndex: r.level, coverage: +r.coverage.toFixed(4), since: r.since });
      }
      return out;
    },

    lodLog: () => (LODLOG ? switchLog : []),
    info() { return { cost: Object.fromEntries(Object.entries(cost).map(([k, v]) => [k, +v.toFixed(2)])), size, drawn: byId.size, near: rigs.filter((r) => r.id && r.level === 0).length, mid: rigs.filter((r) => r.id && r.level === 1).length }; },
  };
}
