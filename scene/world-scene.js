
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { C, lerp, clamp, sstep, mat, glow, flame, put, box, halo, figure, poseFigure, goat, flag, setLowTextures, GRADE, sunBlobs, laySunBlobs, keepStill } from "./kit.js";
import { atmosphereAt } from "./atmosphere.js";
import { installHaze } from "./haze.js";
import { createSkyMaterial, setSkySun } from "./sky-dome.js";
import { tierLight } from "./tier-look.js";
import { initTextures } from "./textures.js";
import { COURTYARD } from "./courtyard.js";
import { loadDressing } from "./dressing.js";
import { loadHeroObjects } from "./hero-objects.js";
import { loadVessels } from "./vessels.js";
import { createTamid } from "./tamid.js";
import { createLife } from "./life.js";
import { lifeClock, flameFlicker } from "./life-clock.js";
import { hearthGlow } from "../world/beit-hamoked.js";
import { PYRES } from "./altar-fire.js";
import { columnDir } from "./altar-column.js";
import { windLevel } from "../world/emitters.js";
import { hash } from "../world/schedule.js";
import { placeholderLook } from "../world/figure-seed.js";
import { loadFigureFamily, createFigureRigs } from "./figures.js";
import { chooseRing, LOD } from "./lod.js";
import { loadFar, createFarCrowd } from "./far-crowd.js";
import { createSleepers } from "./sleep.js";
import { ME } from "../controls.js";
import { buildTemple } from "./temple.js";
import { buildLand } from "./land.js";
import { buildBackdrop } from "./backdrop.js";
import { loadHero, hero, poseHero } from "./hero.js";
import { loadWalls, wallInstances } from "./walls.js";
import { buildPlaza } from "./plaza.js";
import { buildEnclosure } from "./enclosure.js";
import { buildRoyalStoa } from "./royal-stoa.js";
import { buildPorticoes } from "./porticoes.js";
import { buildRobinsonsArch } from "./robinsons-arch.js";
import { buildHuldahGates } from "./huldah-gates.js";
import { buildMountGates } from "./mount-gates.js";
import { buildBridge } from "./bridge.js";
import { buildAntonia } from "./antonia.js";
import { buildFloorInlay } from "./floor-inlay.js";
import { createSunShafts } from "./sunshafts.js";
import { createGlow, installGrade } from "./glow.js";
import { createFloorMirror } from "./mirror.js";
import { buildLab } from "./lab.js";
import { selectTier, createGovernor, readDevice, pixelRatioFor, ringRadii } from "./tiers.js";
import { sunPosition, dayKey } from "../world/sky.js";
import { sightBlocked, setPlazaDetail } from "../world/places.js";
import { RIPPLES } from "../world/jericho.js";
import { SHADOW_REACH, shadowBox } from "../world/shadow-box.js";

const DEG = Math.PI / 180;
const FAR_CAPACITY = 600; // the far crowd's instances: the high tier's cap from above (tiers.js aboveCrowd), which covers a festival
if (flag("haze", true)) installHaze(); // height-thinned fog, before any material compiles


const skyDir = (v, alt, az) => v.set(Math.sin(az * DEG) * Math.cos(alt * DEG), Math.sin(alt * DEG), -Math.cos(az * DEG) * Math.cos(alt * DEG));

export function createWorldScene(canvas, layout, places, cast, { lowPower = false } = {}) {




  const askedRich = new URLSearchParams(location.search).get("rich") === "1";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: askedRich ? "default" : "high-performance" });


  const device = readDevice(renderer), software = device.software;
  const chosen = selectTier(device);
  const pageQuery = new URLSearchParams(location.search);

  const model = flag("model", true), MK = model ? { x: Number(pageQuery.get("mx")) || 0.82, s: 1.2, h: 0.5, e: 0.5 } : {};
  const fixedTier = pageQuery.get("governor") === "0"; // tests and measurements only: hold the tier still


  const earlyPhone = device.touch && (!device.override || askedRich) && !pageQuery.has("still");
  const governor = createGovernor(chosen.name, {
    settings: chosen.settings,
    ...(earlyPhone ? { warmupMs: 400, calibrateUntilMs: 5000, earlyWindowMs: 600 } : {}),
  });
  const tier = governor.state; // { name, settings }: what to draw with, stepped down by the governor
  const pxOverride = Number(new URLSearchParams(location.search).get("px")) || null; // tests and measurements only
  let cssSize = [innerWidth, innerHeight];
  const pixelRatio = () => (software ? 0.6 : pxOverride ?? pixelRatioFor(tier.settings, device.dpr, cssSize[0], cssSize[1]));
  renderer.setPixelRatio(pixelRatio());
  const rich = tier.name === "rich"; // what is built for the rich tier stays built if the governor steps it down
  if (rich) installGrade(); // the whole picture's grade (glow.js)
  renderer.toneMapping = rich ? THREE.CustomToneMapping : THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const testQuery = new URLSearchParams(location.search);
  const testCam = (testQuery.get("cam") ?? "").split(",").map(Number);
  if (testCam.length !== 6 || !testCam.every(Number.isFinite)) testCam.length = 0;
  if (testQuery.get("export") === "1") window.__scene = scene; // tests and offline renders only (docs/qa/006/pipelines/cycles): hands the scene to the exporter
  scene.fog = new THREE.FogExp2("#0b1030", 0.004);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 9000);
  camera.rotation.order = "YXZ";
  const { F, TOP } = places;
  const [AX, , AZ] = places.ALTAR;


  const sunDir = new THREE.Vector3(1, 0, 0);
  const sky = put(new THREE.SphereGeometry(7000, 32, 18), createSkyMaterial());
  scene.add(sky);
  const bdMode = new URLSearchParams(location.search).get("x"); // "backdrop" as rendered, "backdrop-raised" lifted ~11 degrees
  const backdrop = bdMode?.startsWith("backdrop") ? buildBackdrop({ raise: bdMode === "backdrop-raised" ? 1400 : 0 }) : null; // take B (spec 005), tests and screenshots only
  if (backdrop) scene.add(backdrop);

  let seed = 12345;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const starPos = [];
  for (let i = 0; i < 1100; i += 1) {
    const u = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    const v = new THREE.Vector3(r * Math.cos(a), Math.abs(u) * 0.95 + 0.03, r * Math.sin(a)).normalize();
    starPos.push(...v.multiplyScalar(6500).toArray());
  }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3)),
    new THREE.PointsMaterial({ color: "#fff6dc", size: 2.2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
  scene.add(stars);
  const moon = new THREE.Group();
  const moonDisc = put(new THREE.SphereGeometry(130, 20, 12), glow("#fbf3da", 0.999), 0, 0, 0, moon);
  const moonHalo = halo("#e4dcc8", 1300, 0.5, moon);
  scene.add(moon);
  const sunDisc = new THREE.Group();
  const sunCore = halo("#fff6dc", 620, 1, sunDisc);
  const sunHalo = halo("#ffc27a", 2300, 0.5, sunDisc);
  scene.add(sunDisc);
  if (backdrop) for (const o of [stars, moon, sunDisc]) o.renderOrder = -2; // the hills stand in front of the stars, the moon and a low sun



  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(sky.geometry, sky.material));
  let envKey = "", envTarget = null;
  const bakeEnv = (dawn, sunDeg, azimuth) => {
    const key = `${Math.round(dawn * 30)}|${Math.round(sunDeg / 2)}|${Math.round(azimuth / 15)}`;
    if (key === envKey) return;
    envKey = key;
    sky.material.uniforms.envDesat.value = 0.85; // the Preetham sky is bluer than the old dome; the shade is still the stone's warm bounce
    const next = pmrem.fromScene(envScene, 0, 1, 10000);
    sky.material.uniforms.envDesat.value = 0;
    envTarget?.dispose();
    envTarget = next;
    scene.environment = next.texture;
  };

  const hemi = new THREE.HemisphereLight("#3a4a9a", "#1a1420", 1);
  const sun = new THREE.DirectionalLight("#ffb070", 0);
  sun.castShadow = true;
  sun.castShadow = tier.settings.shadowMap > 0;
  renderer.shadowMap.enabled = sun.castShadow;
  renderer.shadowMap.autoUpdate = false; // drawn when `update` says so
  const shadowQuery = { map: Number(pageQuery.get("sm")) || null, reach: Number(pageQuery.get("sr")) || null }; // measurements only (`?sm=2048&sr=64`)
  if (shadowQuery.map && tier.settings.shadowMap > 0) tier.settings.shadowMap = shadowQuery.map;
  sun.shadow.mapSize.set(tier.settings.shadowMap || 1024, tier.settings.shadowMap || 1024);
  Object.assign(sun.shadow.camera, { left: -SHADOW_REACH.walk, right: SHADOW_REACH.walk, top: SHADOW_REACH.walk, bottom: -SHADOW_REACH.walk, near: 10, far: 700 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  const moonLight = new THREE.DirectionalLight("#c8c2b4", 0.5);




  const altarLight = new THREE.PointLight("#ff8a3c", 0, 22, 2.0);
  altarLight.position.set(AX + PYRES[0].x, TOP + 3, AZ + PYRES[0].z); // low over the great pyre, so its light reaches the heap and the logs
  const gateLight = new THREE.PointLight("#ffd27a", 0, 70, 1.4);
  gateLight.position.set(-35, F + 5, AZ);

  const torchLight = new THREE.PointLight("#ff9c3c", 0, 8, 2.0);
  torchLight.position.set(4.4, F + 3.4, AZ);
  scene.add(hemi, sun, sun.target, moonLight, moonLight.target, altarLight, gateLight, torchLight);


  const lampLight = new THREE.PointLight("#ffc46a", 6, 18, 1.6); // placed over the menorah once the temple is built
  scene.add(lampLight);
  initTextures(renderer);
  setLowTextures(tier.settings.textureSet === "1k" || software, { flatNormals: tier.name === "low" });
  const order = flag("order", true) ? (tier.name === "low" ? "low" : "high") : "off"; // `?order=0` keeps the plain cylinders
  const temple = buildTemple(layout, places, { fine: flag("stone", true), massing: new URLSearchParams(location.search).get("x") === "frontB" ? "B" : "A", order, hallFloorApart: rich }); // `?stone=0` for the plain look
  lampLight.position.copy(temple.lampGlow.position).y += 0.3; // over the lamps themselves (it had been left 15 m away, outside the hall)
  const blobFeet = [];
  for (const [x, y, z] of temple.columns) blobFeet.push([x, y - 3.825, z, 7.75]);
  const land = buildLand(RIPPLES.length, { cityDetail: tier.name === "low" ? 0.35 : tier.name === "medium" || rich ? 0.6 : 1, shadows: tier.settings.shadowMap > 0 }); // the city is thinned on the weaker tiers
  const rippleTimes = RIPPLES.map((r) => r.t);
  scene.add(temple.g, land.g);
  const cityLamps = land.g.children.find((c) => c.name === "city")?.userData.lamps; // lamplight in the windows by night (scene/city-lamps.js)
  for (const c of land.g.children) if (c.name === "city" || c.name === "surroundings") keepStill(c); // the houses and the olives never move



  const hearthLight = tier.name === "low" || rich ? null : new THREE.PointLight("#ff9a4a", 0, 9, 2.0);
  if (hearthLight) { hearthLight.position.set(...temple.hearthHall.lightAt); scene.add(hearthLight); }
  if (flag("inlay", false)) scene.add(buildFloorInlay({ detail: tier.name === "low" ? 0.3 : 1 })); // the courts' coloured-stone inlay, imagined staging: off; `?inlay=1` for comparison
  const plazaDetail = tier.name === "low" ? 0.3 : tier.name === "medium" || rich ? 0.6 : 1;
  setPlazaDetail(plazaDetail); // the walking model reads the same platform the scene draws
  if (flag("plaza", true)) keepStill(scene.add(buildPlaza({ detail: plazaDetail, shadows: tier.settings.shadowMap > 0 })).children.at(-1)); // the platform's even paving (Josephus, War 5.190–192)
  if (flag("enclosure", true)) { // the retaining wall under the parapet on all four sides (imagined dressing)
    const enclosure = buildEnclosure({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0 });
    scene.add(enclosure); keepStill(enclosure);
  }
  if (flag("stoa", true)) { // the Royal Stoa along the Mount's south edge (imagined)
    const stoa = buildRoyalStoa({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(stoa); keepStill(stoa);
    for (const f of stoa.userData.feet) blobFeet.push([f[0], f[1] + 0.05, f[2], 9.9]);
  }
  if (flag("porticoes", true)) { // the porticoes on the Mount's east, north and west (Josephus, War 5.190–192)
    const porticoes = buildPorticoes({ shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(porticoes); keepStill(porticoes);
    for (const f of porticoes.userData.feet) blobFeet.push([f[0], f[1], f[2], 15]);
  }
  const shadowBlobs = sunBlobs(blobFeet);
  scene.add(shadowBlobs);
  if (flag("arch", true)) { // Robinson's Arch and its stair at the west wall's south end (imagined)
    const arch = buildRobinsonsArch({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(arch); keepStill(arch);
  }
  if (flag("huldah", true)) { // the two Huldah gates in the south wall and the street below them (Middot 1:3)
    const huldah = buildHuldahGates({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(huldah); keepStill(huldah);
  }
  if (flag("gates", true)) { // the east gate, Kiponus and Taddi in the other three walls, with their landings and stairs (Middot 1:3)
    const gates = buildMountGates({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(gates); keepStill(gates);
  }
  if (flag("bridge", true)) { // the bridge over the valley to the west portico (Antiquities 15.410; Wilson's Arch)
    const bridge = buildBridge({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(bridge); keepStill(bridge);
  }
  if (flag("antonia", true)) { // the fortress at the north-west corner, to the heights Josephus gives (War 5.238); its plan inferred
    const antonia = buildAntonia({ detail: tier.name === "low" ? 0.3 : 1, shadows: tier.settings.shadowMap > 0, fine: flag("stone", true) });
    scene.add(antonia); keepStill(antonia);
  }
  const lab = new URLSearchParams(location.search).get("lab"); // `?lab=lamp`: a single object on a plinth, in the real light
  if (lab) scene.add(buildLab(lab, places));



  if (flag("walls", false)) {
    loadWalls().then((bays) => {
      for (const o of [...temple.walls.parts, temple.walls.merlons]) o.visible = false;
      const dressed = wallInstances(bays, temple.walls.runs, { shadows: tier.settings.shadowMap > 0 });
      temple.g.add(dressed);
    }).catch((e) => console.warn("wall assets failed", e));
  }


  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const life = flag("life", true) ? createLife({ scene, calm, level: tier.settings.lifeEffects }) : null;
  temple.fire.setLevel(tier.settings.lifeEffects);
  temple.hearthHall.setLevel(tier.settings.lifeEffects);



  if (flag("dress", true)) {
    loadDressing(COURTYARD, { F, shadows: tier.settings.shadowMap > 0, life }).then((g) => scene.add(g)).catch((e) => console.warn("dressing failed", e));
  }

  loadHeroObjects(temple, places, { F, shadows: tier.settings.shadowMap > 0 });
  const vessels = flag("vessels", true) ? loadVessels(temple, renderer, { shadows: tier.settings.shadowMap > 0 }) : null; // `?vessels=0` keeps the drawn ones


  const tamid = flag("tamid", true) ? createTamid(scene, { shadows: tier.settings.shadowMap > 0, shells: { high: 5, medium: 3 }[tier.name] ?? 0 }) : null;

  const torch = (hand) => {
    box(0.07, 1.5, 0.07, mat("#6e4526"), 0, 0.5, 0, hand);
    const f = put(new THREE.ConeGeometry(0.16, 0.5, 5), flame("#ffb24a", 0.95), 0, 1.45, 0, hand);
    const h = halo("#ff9c3c", 3, 0.7, hand);
    h.position.y = 1.45;
    hand.userData.flames = [f, h];
  };
  const figures = {};
  for (const who of cast) {
    if (who.look === "ox") {

      const ox = goat("#8a5a36", 1.9, { horns: new THREE.MeshStandardMaterial({ color: "#e0b040", emissive: "#3a2806", roughness: 0.35, metalness: 0.85 }) });
      ox.g.visible = false;
      figures[who.id] = { g: ox.g, ox: true };
      continue;
    }
    if (who.look === "lamb") { figures[who.id] = { beast: true }; continue; } // scene/tamid.js draws it
    if (who.passer) { figures[who.id] = { look: who.look, lazy: who }; continue; } // made when first drawn as a stand-in (below)
    figures[who.id] = standIn(who);
  }
  function standIn(who) {
    const look = placeholderLook(who); // the stand-in's colours come from the same seed palettes as the figure it stands in for
    let h = 7;
    for (const ch of who.id) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    const f = figure({ ...look, prop: who.id === "officer" ? torch : null, phase: (h / 9973) * 6 });
    f.g.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = tier.settings.shadowMap > 0; });
    f.g.visible = false;
    f.look = who.look;
    return f;
  }


  const mountFigure = (f) => { if (f.lazy) { Object.assign(f, standIn(f.lazy), { lazy: null }); } if (!f.g.parent) scene.add(f.g); };
  const unmountFigure = (f) => { if (!f.g) return; f.g.visible = false; f.g.matrixWorldAutoUpdate = false; if (f.g.parent) f.g.parent.remove(f.g); };



  let lastList = () => [];
  let rigs = null, family = null, far = null, farState = flag("far", true) ? "idle" : "off"; // the far level loads when a crowd first needs it
  const sleepers = createSleepers(scene); // Tamid 1:1: the night in the Chamber of the Hearth (scene/sleep.js)
  const showPeople = flag("people", true); // `?people=0` (tests): an empty courtyard, so the scene's own motion can be told from the people's
  const forceLod = new URLSearchParams(location.search).get("lod"); // tests only: draw every rig at one level of detail
  let ringMode = new URLSearchParams(location.search).get("rings") === "model" ? "model" : "walk"; // tests and a future bird's-eye: everyone is the far crowd
  let ringCounts = { near: 0, mid: 0, far: 0, hidden: 0, mounted: 0 };
  const RIGGED = new Set(["priest", "levite", "officer", "villager"]); // villagers too (the day crowd): near ones get rigs, the rest the instanced far level
  if (flag("rigs", true)) {
    loadFigureFamily().then(async (fam) => {
      family = fam;
      const pool = createFigureRigs(scene, fam, { size: tier.settings.maxFigures, shadows: tier.settings.shadowMap > 0 });
      const only = new URLSearchParams(location.search).get("maxfigures"); // tests only: draw at most this many people as rigs (0: everyone as far figures)
      if (only !== null && Number.isFinite(Number(only))) pool.setLimit(Number(only));
      await warm(pool); // the pool's programs exist before it is published: no stall on the visitor's first glance at a person
      rigs = pool;
      if (tamid) rigs.setItems(tamid.lib);
    }).catch((e) => console.warn("figures failed", e)).finally(() => { figuresSettled = true; });
  }



  let composer = null, bloom = null, shafts = null, drawing = true, renderMs = 0;
  const glowPass = rich ? createGlow(renderer, scene, camera) : null;
  const hall = places.HEICHAL, mirror = rich && flag("mirror", true) ? createFloorMirror(renderer, scene, temple.hallFloor, { y: temple.hallFloor.position.y + 0.0125, room: [hall.x0, hall.x1, hall.z0, hall.z1] }) : null; // `?mirror=0` to compare
  if (tier.settings.post === "bloom" && !software) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) }));
    composer.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, 1, 1);
    ao.updateGtaoMaterial({ radius: 1.1, distanceExponent: 1.4, thickness: 2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });


    const loose = [], baseHide = ao._overrideVisibility.bind(ao), baseShow = ao._restoreVisibility.bind(ao);
    ao._overrideVisibility = () => {
      baseHide();
      scene.traverse((o) => { if ((o.isMesh || o.isSprite) && o.visible && !(o.material.isMeshStandardMaterial && !o.material.transparent)) { o.visible = false; loose.push(o); } });
    };
    ao._restoreVisibility = () => { baseShow(); for (const o of loose.splice(0)) o.visible = true; };
    if (new URLSearchParams(location.search).get("ao") === "1") composer.addPass(ao); // opt-in: it roughly halves the frame rate on an integrated GPU (see docs/fidelity-spike.md)
    if (flag("shafts", !model)) { shafts = createSunShafts(); composer.addPass(shafts.pass); } // sun shafts: rays past the silhouettes when the sun is low and in view
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.4, 0.92);
    if (flag("bloom", true)) composer.addPass(bloom); // `?bloom=0` to compare the look without it
    composer.addPass(new OutputPass());
  }








  let lost = false, warmed = false, figuresSettled = !flag("rigs", true); // `?rigs=0`: there is nothing to wait for
  async function warm(pool = null) {
    if (!flag("warm", true)) { warmed = true; return; } // `?warm=0` (tests): skip it, so that a first-frame stall can be measured
    const target = composer ? composer.renderTarget1 : glowPass?.target ?? null, was = renderer.getRenderTarget();
    pool?.park([0, -200, 0]); // visible to the compiler, out of anyone's sight
    try {
      if (target) renderer.setRenderTarget(target);
      await renderer.compileAsync(scene, camera);
    } catch (e) { console.warn("warm-up failed", e); } finally {
      if (target) renderer.setRenderTarget(was);
      pool?.unpark();
      warmed = true;
    }
  }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; }); // the context may come back: keep the loop


  canvas.addEventListener("webglcontextrestored", () => { warm(rigs).then(() => { lost = false; }); });


  if (new URLSearchParams(location.search).get("hero") === "1") {
    loadHero().then((kit) => {
      for (const who of cast) {
        if (!who.look || who.look === "ox" || who.look === "lamb" || who.look === "villager" || !figures[who.id]) continue;
        const old = figures[who.id];
        const fresh = hero(kit, { ...placeholderLook(who), phase: old.phase });
        fresh.g.visible = false;
        scene.remove(old.g);
        figures[who.id] = fresh;
        scene.add(fresh.g);
      }
    }).catch((e) => console.warn("hero assets failed", e));
  }

  const tmp = new THREE.Vector3(), moonDir = new THREE.Vector3();
  let portrait = false, lens = 1; // `lens`: the walker's own zoom (controls.js LENS), set by main.js

  let frameCount = 0, shadowAbove = false;
  const shadowEvery = Math.max(1, Number(pageQuery.get("ss")) || (rich ? 3 : 2)); // the map is drawn every other frame, which pays for its wider box; `?ss=1` for measurements
  let started = performance.now(), lastFrame = started, frameMs = 16, frameAt = started;
  function applyGovernor(step) {
    if (!step) return;
    const s = tier.settings;
    if (step.what === "pixelRatio" || step.what === "tier") { renderer.setPixelRatio(pixelRatio()); resizeNow(); }
    if (step.what === "rigs" || step.what === "tier") rigs?.setLimit(s.maxFigures);
    if (step.what === "lifeEffects" || step.what === "tier") { life?.setLevel(s.lifeEffects); temple.fire.setLevel(s.lifeEffects); temple.hearthHall.setLevel(s.lifeEffects); }
    if (step.what === "shadowMap" || step.what === "tier") {
      const on = s.shadowMap > 0;
      sun.castShadow = on; renderer.shadowMap.enabled = on;
      if (on) sun.shadow.mapSize.set(s.shadowMap, s.shadowMap);
      sun.shadow.map?.dispose(); sun.shadow.map = null;
      shadowAbove = null; // the next frame draws the new map
      for (const f of Object.values(figures)) f.g?.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = on; });
    }
  }
  let size = [1, 1];
  let pendingRead = null;
  const resizeNow = () => { renderer.setSize(size[0], size[1], false); if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size[0], size[1]); } glowPass?.setSize(size[0], size[1]); mirror?.setAspect(size[0], size[1]); };







  function update(world, eye, dt, time, flight = null) {
    if (lost) return; // no half-drawn frame: while the context is away nothing is drawn, and the world waits with it
    frameAt = performance.now(); frameMs = frameAt - lastFrame; lastFrame = frameAt;
    const { dawn, sun: sunDeg, azimuth, embers, gate, wheel } = world.env;
    const day = sstep(0.1, 0.9, dawn), night = 1 - sstep(0, 0.6, dawn);
    const air = atmosphereAt({ dawn, sun: sunDeg }); // the air and light, from the sun's height (atmosphere.js)
    if (flight) {
      camera.position.set(...flight.pos);
      camera.lookAt(tmp.set(...flight.look));
      eye = { x: flight.pos[0], y: flight.pos[1], z: flight.pos[2] };
    } else {
      camera.position.set(eye.x, eye.y, eye.z);
      camera.rotation.set(eye.pitch, eye.yaw, 0);
      if (testCam.length) { camera.position.set(testCam[0], testCam[1], testCam[2]); camera.lookAt(testCam[3], testCam[4], testCam[5]); } // tests and offline renders only (`?cam=x,y,z,tx,ty,tz`)
    }


    const fov = (portrait ? ME.fov.phone : ME.fov.desktop) / (flight ? flight.zoom ?? 1 : lens);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    skyDir(sunDir, sunDeg, azimuth);

    const moonAge = world.calendar.day - 1, mp = sunPosition(world.t - moonAge * 48.8 * 60000);
    skyDir(moonDir, mp.altitude, mp.azimuth);
    setSkySun(sky.material, sunDir, sunDeg, dawn, moonDir);
    bakeEnv(dawn, sunDeg, azimuth);
    const mk = model ? sstep(6, 22, sunDeg) : 0, K = (n) => lerp(1, MK[n] ?? 1, mk);
    scene.environmentIntensity = air.envIntensity * K("e");
    sky.position.copy(camera.position);
    backdrop?.position.copy(camera.position);
    stars.position.copy(camera.position);
    stars.material.opacity = clamp(1 - dawn * 2.1);

    const fullness = 1 - Math.abs(moonAge - 14.5) / 14.5;
    moon.position.copy(moonDir).multiplyScalar(6000).add(camera.position);
    moon.visible = moonDir.y > -0.05 && dawn < 0.6 && moonAge > 1;
    moonDisc.material.opacity = (1 - sstep(0.2, 0.5, dawn)) * (0.35 + 0.65 * fullness);
    moonHalo.material.opacity = 0.5 * (1 - sstep(0.1, 0.45, dawn)) * fullness;
    moonLight.position.copy(moonDir).multiplyScalar(300).add(camera.position);
    moonLight.target.position.copy(camera.position);
    moonLight.intensity = 0.95 * night * (0.35 + 0.65 * fullness) * (moonDir.y > 0 ? 1 : 0.4);
    sunDisc.position.copy(sunDir).multiplyScalar(6000).add(camera.position);
    backdrop?.userData.update(air, sunDir, scene.fog.color);
    sunHalo.material.opacity = 0.5 * sstep(-1, 6, sunDeg);
    sunCore.material.opacity = sstep(-0.5, 3, sunDeg);

    const facing = Math.max(0, -Math.sin(camera.rotation.y) * sunDir.x - Math.cos(camera.rotation.y) * sunDir.z) / Math.max(0.0001, Math.hypot(sunDir.x, sunDir.z));
    scene.fog.color.setRGB(...air.fog.color.map((v, i) => lerp(v, air.haze.toward[i], air.haze.strength * facing * facing)), THREE.LinearSRGBColorSpace);
    scene.fog.density = air.fog.density * (flag("haze", true) ? 0.95 : 1) * (flight && !flight.arrival ? 0.4 * (flight.clear ?? 1) : 1); // the far land stays clear in flight; the arrival glide keeps the court's own air. `clear` thins it as the view from above pulls back, so the Mount is as clear from afar as from the circle
    const lit = tierLight(tier.name, air);
    lit.exposure *= K("x"); lit.sun *= K("s"); lit.hemi *= K("h");
    hemi.color.setRGB(...air.hemi.color, THREE.LinearSRGBColorSpace);
    hemi.groundColor.setRGB(...air.hemi.ground, THREE.LinearSRGBColorSpace);
    hemi.intensity = lit.hemi;
    sun.color.setRGB(...air.sun.color, THREE.LinearSRGBColorSpace);
    sun.intensity = lit.sun;
    GRADE.shade.value.setRGB(...air.grade.shade, THREE.LinearSRGBColorSpace);
    GRADE.light.value.setRGB(...air.grade.light, THREE.LinearSRGBColorSpace);
    GRADE.amount.value = air.grade.amount;



    const above = Boolean(flight?.above), shadowDue = frameCount % shadowEvery === 0 || above !== shadowAbove;
    renderer.shadowMap.needsUpdate = shadowDue && air.sun.lit > 0;
    if (shadowDue) {
    shadowAbove = above;
    camera.getWorldDirection(tmp);
    const sbox = shadowBox({ eye: [camera.position.x, camera.position.y, camera.position.z], dir: [tmp.x, tmp.y, tmp.z], sun: [sunDir.x, sunDir.y, sunDir.z], mapSize: sun.shadow.mapSize.x, mode: above ? "above" : flight || testCam.length ? "air" : "walk", target: above ? flight.target : null, reach: above ? (model ? shadowQuery.reach ?? 320 : null) : shadowQuery.reach });
    const reach = sbox.reach;
    if (sun.shadow.camera.right !== reach) { Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach }); sun.shadow.camera.updateProjectionMatrix(); }



    const texel = (2 * reach) / Math.max(sun.shadow.mapSize.x, 1);
    sun.shadow.normalBias = Math.min(0.4, Math.max(0.05, texel / Math.max(sunDir.y, 0.12)));
    sun.target.position.set(...sbox.target);
    sun.position.copy(sunDir).multiplyScalar(320).add(sun.target.position);
    }
    const liveShadow = renderer.shadowMap.enabled && sunDir.y > 0.03;
    shadowBlobs.visible = !liveShadow && sunDir.y > 0.05;
    if (shadowBlobs.visible) laySunBlobs(shadowBlobs, sunDir);
    temple.gold.emissive.copy(C("#33230a").lerp(C("#a8740f"), sstep(0.3, 0.95, dawn)));
    renderer.toneMappingExposure = lit.exposure;


    const sunUp = clamp(sunDir.y * 3), low = sstep(0.75, 0.12, sunDir.y) * sstep(0, 0.06, sunDir.y); // 1 with the sun just above the horizon
    temple.glints.forEach((p, k) => { p.material.opacity = sunUp * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * (1.7 + k * 0.6) + k * 2.1), 3)) * lerp(0.45, 1, low); });
    if (shafts) shafts.update(camera, sunDir, 1);


    const lightLum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    if (bloom) {
      bloom.threshold = Math.max(0.92, 1.1 * (lightLum(sun.color) * sun.intensity + lightLum(hemi.color) * hemi.intensity));
      bloom.strength = model ? 0 : lerp(0.32, 0.4, low);



      bloom.enabled = bloom.strength > 0;
    }
    if (glowPass) {


      const k = tier.settings.post === "glow" ? 1 - (model ? mk : 0) : 0;
      glowPass.aim({ sunDir, threshold: Math.max(0.92, 1.1 * (lightLum(sun.color) * sun.intensity + lightLum(hemi.color) * hemi.intensity)), strength: 0.12 * k, beam: 0.7 * k * low });
    }

    const flick = 0.84 + 0.1 * Math.sin(time * 11) + 0.07 * Math.sin(time * 23.7);
    altarLight.intensity = temple.fire.update(lifeClock(world.t), { day, embers, calm });

    temple.fire.plume?.update(lifeClock(world.t), windLevel(world, eye.y), columnDir(hash(dayKey(world.t), "smoke")), day, calm);
    temple.torches.forEach((t, i) => {
      const f = 0.85 + 0.22 * Math.sin(time * 9 + i * 2);
      t.f.scale.setScalar(f);
      t.f.visible = t.h.visible = dawn < 0.86;
      t.h.material.opacity = 0.75 * f * (1 - sstep(0.5, 0.86, dawn));
    });
    torchLight.intensity = 2.5 * flick * (1 - sstep(0.4, 0.86, dawn));
    temple.doors.forEach(({ hinge, side }) => { hinge.rotation.y = side * gate * 1.5; });
    temple.bolt.visible = gate < 0.05;
    const fest = world.festive;
    temple.festive.willows.visible = fest.willows;
    temple.festive.stands.visible = fest.stands;
    temple.festive.flames.forEach((f, i) => { f.visible = fest.lit; f.scale.setScalar(0.85 + 0.2 * Math.sin(time * 7 + i)); });
    temple.festive.glows.forEach((h) => { h.material.opacity = fest.lit ? 0.85 * flick : 0; });
    temple.festive.chanukah.visible = fest.chanukah;
    if (fest.lit) { hemi.color.lerp(C("#ffcf8a"), 0.35); hemi.intensity += 0.55; } // "no courtyard in Jerusalem unlit"
    temple.lamps.forEach((l, i) => { l.scale.setScalar(0.85 + 0.2 * Math.sin(time * 8 + i * 1.3)); });
    lampLight.intensity = 6 * flick;


    const hearthFlicker = flameFlicker(lifeClock(world.t), 28, calm);
    temple.hearthHall.update(hearthFlicker, night);
    vessels?.update(eye, scene.environmentIntensity);
    temple.rooms.update(eye); // a chamber's inside is built as the visitor nears it
    if (hearthLight) hearthLight.intensity = hearthGlow(tier.name, hearthFlicker, night);
    temple.doorHalo.scale.setScalar(1 + gate * 13);
    temple.doorHalo.material.opacity = gate * 0.55;
    temple.spill.material.opacity = gate * 0.55;
    gateLight.intensity = gate * 38;
    temple.wheel.rotation.x -= dt * 3.4 * (wheel ?? 0);




    const rings = above ? "model" : ringMode, from = above ? { x: flight.target[0], z: flight.target[1] } : eye;
    const radii = above ? { ...ringRadii(tier.settings, "model"), seen: 1000 } : ringRadii(tier.settings, ringMode);
    const rigCandidates = [], crowd = [];
    const counts = { near: 0, mid: 0, far: 0, hidden: 0, mounted: 0 };
    let slot = 0;
    for (const [id, f] of Object.entries(figures)) {
      const p = world.people[id];
      if (!p) { unmountFigure(f); counts.hidden += 1; continue; }
      const d = Math.hypot(p.pos[0] - from.x, p.pos[2] - from.z);
      if (f.slot === undefined) f.slot = slot;


      if (above || d >= radii.seen) f.occ = false;
      else if (f.occ === undefined || d < radii.near * 1.5 || (frameCount + f.slot) % 4 === 0) f.occ = sightBlocked({ x: eye.x, z: eye.z }, { x: p.pos[0], z: p.pos[2] });
      const occluded = f.occ;
      slot += 1;
      f.since = (f.since ?? 0) + 1;
      const decision = chooseRing({ d, near: radii.near, mid: radii.mid, seen: radii.seen, occluded, ring: f.ring, since: f.since, frame: frameCount, slot: f.slot });
      if (decision.switched) f.since = 0;
      f.ring = decision.ring;
      counts[f.ring] += 1;
      const live = showPeople && p.visible && (above || d > 0.7) && f.ring !== "hidden"; // the unseen visitor passes through people
      f.drawn = false;
      if (f.beast) { f.seen = live && !above; continue; }
      if (!live) { unmountFigure(f); continue; }
      if (f.ox) { mountFigure(f); f.g.visible = true; f.g.matrixWorldAutoUpdate = true; counts.mounted += 1; continue; }
      const entry = { id, look: f.look, actor: p, d, dayKey: world.sun.key, f, ring: f.ring };
      if (rigs && RIGGED.has(f.look) && (f.ring === "near" || f.ring === "mid")) rigCandidates.push(entry);
      crowd.push(entry);
    }
    let drawnRigs = new Map(), farDrawn = new Set();
    if (rigs) {
      if (rigs.shadowsOn !== tier.settings.shadowMap > 0) { rigs.shadowsOn = tier.settings.shadowMap > 0; rigs.setShadows(rigs.shadowsOn); }
      rigCandidates.sort((a, b) => a.d - b.d);

      const lod = { near: Math.max(radii.near, 0.5), mid: Math.max(radii.mid, radii.near) * (1 + LOD.band) + 1, force: forceLod === "far" ? undefined : forceLod, fovY: camera.fov };
      if (forceLod === "far" || rings === "model") lod.mid = 0; // tests, and the bird's-eye setting: no rig
      if (far) for (const c of rigCandidates) c.walkT = far.walkTOf(c.id);
      drawnRigs = rigs.place(rigCandidates, { seconds: world.t / 1000, frame: frameCount }, Math.min(dt, 0.1), lod);
    }
    tamid?.update(world, eye, rigs, Math.min(dt, 0.1), showPeople && Boolean(figures.lamb?.seen));

    if (family && farState === "idle" && (crowd.length - drawnRigs.size >= 4 || forceLod === "far" || rings === "model")) {
      farState = "loading";
      loadFar(family).then((loaded) => { far = createFarCrowd(scene, loaded, { capacity: FAR_CAPACITY, shadows: tier.settings.shadowMap > 0 }); farState = "ready"; warm(); }).catch((e) => { farState = "off"; console.warn("far figures failed", e); });
    }
    if (far && family) {
      const list = crowd.slice().sort((a, b) => a.d - b.d);
      for (const c of list) { c.fade = 1 - (drawnRigs.get(c.id) ?? 0); c.walkT = drawnRigs.has(c.id) ? rigs.walkTOf(c.id) : undefined; }


      const closeLeft = crowd.reduce((n, c) => n + ((c.ring === "near" || c.ring === "mid") && (drawnRigs.get(c.id) ?? 0) < 0.999 ? 1 : 0), 0);

      const cap = above ? Math.min(FAR_CAPACITY, tier.settings.aboveCrowd ?? tier.settings.maxCrowd) : Math.min(200, Math.max(0, tier.settings.maxCrowd - drawnRigs.size, closeLeft));
      farDrawn = far.place(list, { seconds: world.t / 1000, dt: Math.min(dt, 0.1), meta: family.meta, cap });
    }
    const shown = crowd, rigDrawn = drawnRigs, farSeen = farDrawn;
    lastList = () => shown.map((c) => ({ id: c.id, d: +c.d.toFixed(2), rig: +(rigDrawn.get(c.id) ?? 0).toFixed(2), far: farSeen.has(c.id), ring: c.ring }));
    for (const c of crowd) {
      const f = c.f, appear = drawnRigs.get(c.id) ?? 0;
      const onRig = appear >= 0.5, onFar = farDrawn.has(c.id);


      if (onRig || onFar || (far && c.ring !== "near")) { unmountFigure(f); f.drawn = true; }
      else {
        mountFigure(f);
        f.g.visible = true;
        const close = c.ring === "near" || c.ring === "mid";
        f.g.matrixWorldAutoUpdate = close || (frameCount + f.slot) % 3 === 0;
        counts.mounted += 1;
      }
    }
    sleepers.update(crowd); // the blankets and folded garments of whoever is drawn asleep
    ringCounts = counts;
    frameCount += 1;
    for (const [id, f] of Object.entries(figures)) {
      const p = world.people[id];
      if (!f.g?.visible || !f.g.matrixWorldAutoUpdate) continue;
      if (f.ox) { f.g.position.set(...p.pos); if (p.heading !== null) f.g.rotation.y = p.heading - Math.PI / 2; continue; }
      if (f.hero) poseHero(f, p, world.t / 1000, dt); else poseFigure(f, p, time, dt);
      if (f.held?.userData.flames) for (const fl of f.held.userData.flames) fl.visible = dawn < 0.6;
    }
    land.update(flight?.s ?? -1000, time, flight?.smell ?? 0, rippleTimes);
    cityLamps?.(1 - sstep(0.12, 0.45, dawn), world.t, world.sun);
    life?.update(world, eye, sunDir, radii);
    if (!drawing) { /* profile.js: the frame's own work without the drawing, to tell the CPU's share from the GPU's */ }
    else if (held) prepare(); // the welcome covers the canvas and the first visit's files are still arriving (see hold below)
    else { const r0 = performance.now(); if (composer && tier.settings.post !== "none") composer.render(); else if (glowPass && tier.settings.post !== "none") { mirror?.update(camera); glowPass.render(); } else renderer.render(scene, camera); renderMs += performance.now() - r0; if (warmed && figuresSettled) drawn = true; }
    if (pendingRead) {
      const job = pendingRead;
      pendingRead = null;
      const gl = renderer.getContext();
      const pr = renderer.getPixelRatio();
      const buf = new Uint8Array(4);
      if (job.grid) {
        const n = job.grid, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
        let r = 0, g = 0, b = 0, k = 0;
        for (let iy = 0; iy < n; iy += 1) for (let ix = 0; ix < n; ix += 1) {
          const x = Math.min(w - 1, Math.round(((ix + 0.5) / n) * w));
          const y = Math.min(h - 1, Math.round(((iy + 0.5) / n) * h));
          gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          r += buf[0]; g += buf[1]; b += buf[2]; k += 1;
        }
        job.resolve({ r: r / (255 * k), g: g / (255 * k), b: b / (255 * k) });
      } else {
        const out = [];
        for (const p of job.points) {
          if (!p) { out.push(null); continue; }
          const x = Math.round(p.x * pr);
          const y = Math.round((cssSize[1] - p.y) * pr);
          if (x < 0 || y < 0 || x >= gl.drawingBufferWidth || y >= gl.drawingBufferHeight) { out.push(null); continue; }
          gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          out.push({ r: buf[0] / 255, g: buf[1] / 255, b: buf[2] / 255 });
        }
        job.resolve(out);
      }
    }
    if (held) governor.pace(frameMs);
    if (!fixedTier && !held) for (const step of governor.feed(frameMs, frameAt - started) ?? []) applyGovernor(step);
  }









  let held = false, drawn = false, swept = -Infinity;
  const linked = new WeakSet(), uploaded = new WeakMap(), textures = new Set();
  const MAPS = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "lightMap"];
  function prepare(budgetMs = 12) {
    const t0 = performance.now();
    if (t0 - swept > 500) { // the scene's textures, looked for twice a second: models and people keep arriving
      swept = t0;
      scene.traverse((o) => { for (const m of [].concat(o.material ?? [])) for (const k of MAPS) if (m?.[k]?.isTexture) textures.add(m[k]); });
    }
    for (const program of renderer.info.programs) {
      if (performance.now() - t0 > budgetMs) return;
      if (linked.has(program) || (program.isReady && parallelLink && !program.isReady())) continue;
      program.getUniforms(); // finishes the link (WebGLProgram's first use)
      linked.add(program);
    }
    for (const texture of textures) {
      if (performance.now() - t0 > budgetMs) return;
      if (texture.version === 0 || uploaded.get(texture) === texture.version) continue; // not arrived, or up already
      renderer.initTexture(texture);
      uploaded.set(texture, texture.version);
    }
  }
  const parallelLink = Boolean(renderer.getContext().getExtension("KHR_parallel_shader_compile"));
  function hold(on) {
    on = Boolean(on);
    if (held && !on) { started = performance.now(); lastFrame = started; } // the governor's warm-up and calibration start with the drawing
    held = on;
  }

  warm(); // everything is in the scene and the light is final: compile it now, behind the arrival screen

  return {
    update,
    camera,

    lost: () => lost,




    ready: () => warmed && figuresSettled && drawn,

    progress: () => (warmed ? 0.4 : 0) + (figuresSettled ? 0.4 : 0) + (drawn ? 0.2 : 0), // drawn: a frame after both

    hold,

    settleTier: () => governor.settle(),
    resize(w, h) {
      size = [w, h]; cssSize = [innerWidth, innerHeight]; renderer.setPixelRatio(pixelRatio());
      resizeNow();
      camera.aspect = w / h;
      portrait = w < h;
      camera.fov = (portrait ? ME.fov.phone : ME.fov.desktop) / lens;
      camera.updateProjectionMatrix();
    },

    setLens(k) { lens = k; },

    read(points) { return new Promise((resolve) => { pendingRead = { points, resolve }; }); },

    frameMean(n = 8) { return new Promise((resolve) => { pendingRead = { grid: Math.max(2, n | 0), resolve }; }); },

    stats() { const r = renderer.info.render; return { draws: r.calls, triangles: r.triangles, tier: tier.name }; },

    project(pos, w, h) {
      tmp.set(...pos).project(camera);
      return tmp.z > 1 || tmp.z < -1 ? null : { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h };
    },

    ground(sx, sy, w, h, planeY) {
      const dir = new THREE.Vector3((sx / w) * 2 - 1, -(sy / h) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
      if (dir.y > -0.02) return null;
      const k = (planeY - camera.position.y) / dir.y;
      return [camera.position.x + dir.x * k, camera.position.z + dir.z * k];
    },
    info: () => renderer.info.render,
    setDrawing: (on) => { drawing = Boolean(on); },
    renderMs: () => { const v = renderMs; renderMs = 0; return v; }, // the drawing's own CPU time since the last call (profile.js)

    life,



    drawShare: () => {
      const calls = () => { renderer.render(scene, camera); return renderer.info.render.calls; };
      const base = calls(), out = [];
      const groups = [["", scene], ["temple/", temple.g], ["land/", land.g]];
      for (const [pre, root] of groups) root.children.forEach((c, i) => {
        if (!c.visible || c === temple.g || c === land.g) return;
        c.visible = false; const n = base - calls(); c.visible = true;
        if (n >= 3) out.push([`${pre}${c.name || c.type}#${i}`, n]);
      });
      return { base, parts: out.sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}=${n}`) };
    },
    census: () => { let all = 0, walked = 0; const walk = (o, on) => { all += 1; if (on) walked += 1; for (const c of o.children) walk(c, on && o.matrixWorldAutoUpdate); }; walk(scene, true); const parts = scene.children.map((c) => { let n = 0; c.traverse(() => { n += 1; }); return `${c.type}${c.name ? `:${c.name}` : ""}=${n}`; }).filter((x) => !/=1$/.test(x));

      const shownIn = (root) => { let n = 0; const walk = (o) => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isSprite || o.isLine) n += 1; for (const c of o.children) walk(c); }; walk(root); return n; };
      const drawable = scene.children.map((c, i) => [`${c.name || c.type}#${i}`, shownIn(c)]).filter(([, n]) => n > 2).map(([k, n]) => `${k}=${n}`);
      const inTemple = temple.g.children.map((c, i) => [`${c.name || c.type}#${i}`, shownIn(c)]).filter(([, n]) => n > 4).map(([k, n]) => `${k}=${n}`);
      return { all, walked, parts, drawable, inTemple }; },
    tier: () => ({ name: tier.name, settings: tier.settings, steps: tier.steps }),

    figureProbe: () => (rigs ? rigs.probe() : []),

    lodLog: () => (rigs ? rigs.lodLog() : []),

    figureList: () => lastList(),
    figures: () => ({ ...(rigs ? rigs.info() : { size: 0, drawn: 0, near: 0, mid: 0 }), far: far ? far.info().drawn : 0, farState, farCost: far ? far.info().costMs : 0, rings: ringCounts }),

    rings: () => ringRadii(tier.settings, ringMode),
    setRingMode(mode) { ringMode = mode === "model" ? "model" : "walk"; },
    renderer,

    sneeze(goat, s) { if (land.goats[goat]) land.goats[goat].sneeze = s; },
  };
}
