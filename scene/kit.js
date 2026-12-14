// Building blocks for the look: materials, code-drawn textures, glows, robed figures and goats.
// Everything here is imagination: faces, robes, colours and proportions are picture-book choices.
import * as THREE from "three";
import { loadTexture } from "./textures.js";

export const C = (hex) => new THREE.Color(hex);
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** A part of the scene that never moves: its matrices are worked out once, and the frame's matrix update skips it
 * (a slow phone spent a twelfth of its frame recomputing the matrices of stone that never moves; profile.js, 2026-12-11).
 * Call it once the root is in its place under a parent that does not move either. */
export function keepStill(root) {
  if (!root) return root;
  root.updateMatrixWorld(true);
  root.traverse((o) => { o.matrixAutoUpdate = false; });
  root.matrixWorldAutoUpdate = false;
  return root;
}
/** Many meshes that never move folded into one mesh per material, under `parent` (which must not move either): each was a
 * draw of its own. Each mesh's geometry needs position, normal and uv; the meshes leave their parents. */
export function foldStill(meshes, parent) {
  parent.updateMatrixWorld(true);
  const inverse = new THREE.Matrix4().copy(parent.matrixWorld).invert(), groups = new Map();
  for (const o of meshes) {
    o.updateMatrixWorld(true);
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    for (const name of Object.keys(geo.attributes)) if (!["position", "normal", "uv"].includes(name)) geo.deleteAttribute(name);
    if (!groups.has(o.material)) groups.set(o.material, { geos: [], shadow: o.castShadow, receive: o.receiveShadow });
    groups.get(o.material).geos.push(geo);
    o.parent?.remove(o);
  }
  const out = [];
  for (const [material, { geos, shadow, receive }] of groups) {
    const merged = new THREE.BufferGeometry();
    for (const name of ["position", "normal", "uv"]) {
      const size = geos[0].attributes[name].itemSize, arr = new Float32Array(geos.reduce((n, g) => n + g.attributes[name].count * size, 0));
      let at = 0;
      for (const g of geos) { arr.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
      merged.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = shadow; mesh.receiveShadow = receive;
    parent.add(mesh); out.push(mesh);
  }
  return out;
}
export const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...extra });
export const glow = (color, opacity = 1, extra = {}) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, fog: false, ...extra });
export const flame = (color, opacity = 0.9) => glow(color, opacity, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });

export function put(geo, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
}
export const box = (sx, sy, sz, material, x, y, z, parent) => put(new THREE.BoxGeometry(sx, sy, sz), material, x, y, z, parent);

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function canvasTexture(size, draw, repeat = true) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Big drafted stones, two to a row and four rows to the tile. The tile multiplies the material colour. */
export const ashlarTexture = () => canvasTexture(256, (g, n) => {
  const r = rng(7), bw = n / 2, bh = n / 4;
  const tone = Array.from({ length: 8 }, () => 224 + Math.floor(r() * 31));
  for (let row = 0; row < 4; row += 1) for (let col = -1; col < 3; col += 1) {
    const x = col * bw + (row % 2) * (bw / 2), y = row * bh, v = tone[row * 2 + (((col % 2) + 2) % 2)];
    g.fillStyle = `rgb(${v},${v},${v - 5})`;
    g.fillRect(x, y, bw, bh);
    g.strokeStyle = "rgba(96,80,60,.5)";
    g.lineWidth = 3;
    g.strokeRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
    g.strokeStyle = "rgba(255,255,255,.35)";
    g.lineWidth = 2;
    g.strokeRect(x + 7, y + 7, bw - 14, bh - 14);
  }
});

/** Carved cedar coffers with rosettes (War 5.190; Ant 15.410). The pattern is ours (docs/decisions-log.md). */
const cedarTex = {};
export const cedarTexture = (size = 512) => cedarTex[size] ?? (cedarTex[size] = canvasTexture(size, (g, n) => {
  const r = rng(11), c = n / 2, beam = n * 0.07;
  const wood = (k) => `rgb(${Math.round(132 * k)},${Math.round(90 * k)},${Math.round(58 * k)})`;
  g.fillStyle = wood(1.06); g.fillRect(0, 0, n, n);
  for (let i = 0; i < n; i += 3) { g.fillStyle = `rgba(70,40,20,${0.05 + r() * 0.06})`; g.fillRect(0, i, n, 1); } // grain along the beams
  for (let cy = 0; cy < 2; cy += 1) for (let cx = 0; cx < 2; cx += 1) {
    const x0 = cx * c + beam / 2, y0 = cy * c + beam / 2, w = c - beam;
    const step = (inset, k) => {
      const x = x0 + inset, y = y0 + inset, s = w - inset * 2;
      g.fillStyle = wood(k); g.fillRect(x, y, s, s);
      g.fillStyle = "rgba(255,226,180,.16)"; g.fillRect(x, y + s - 3, s, 3); g.fillRect(x + s - 3, y, 3, s); // the lit lips
      g.fillStyle = "rgba(40,22,10,.32)"; g.fillRect(x, y, s, 3); g.fillRect(x, y, 3, s); // the shaded ones
    };
    step(0, 0.86); step(w * 0.09, 0.74); step(w * 0.19, 0.66);
    const mx = x0 + w / 2, my = y0 + w / 2, R = w * 0.2;
    for (let p = 0; p < 8; p += 1) {
      const a = (p / 8) * Math.PI * 2;
      g.save(); g.translate(mx, my); g.rotate(a);
      g.fillStyle = wood(1.02); g.beginPath(); g.ellipse(R * 0.55, 0, R * 0.5, R * 0.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(40,22,10,.35)"; g.beginPath(); g.ellipse(R * 0.6, R * 0.07, R * 0.38, R * 0.06, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.fillStyle = wood(1.12); g.beginPath(); g.arc(mx, my, R * 0.22, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(40,22,10,.4)"; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, R * 1.12, 0, Math.PI * 2); g.stroke();
  }
}));

export const cedarMaterial = (fine = true) => mat("#ffffff", { map: cedarTexture(fine ? 512 : 256), roughness: 0.9 });

/** A woven curtain, hanging in folds: deep blue with bands of purple, crimson and linen (colours imagined). */
export const curtainTexture = () => canvasTexture(256, (g, n) => {
  g.fillStyle = "#34489a";
  g.fillRect(0, 0, n, n);
  for (const [y, h, c] of [[18, 10, "#5b2a6e"], [30, 6, "#9a2233"], [38, 4, "#efe6d2"], [200, 4, "#efe6d2"], [206, 6, "#9a2233"], [214, 10, "#5b2a6e"]]) { g.fillStyle = c; g.fillRect(0, y, n, h); }
  g.fillStyle = "rgba(239,230,210,.18)";
  for (let y = 60; y < 190; y += 26) for (let x = (y / 26) % 2 ? 0 : 16; x < n; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 9); g.lineTo(x, y + 18); g.lineTo(x - 8, y + 9); g.fill(); }
  for (let x = 0; x < n; x += 1) { const k = 0.5 + 0.5 * Math.cos((x / n) * Math.PI * 8); g.fillStyle = `rgba(0,0,0,${(0.24 * k).toFixed(3)})`; g.fillRect(x, 0, 1, n); } // folds
});

/**
 * The courts' floor: big square flags, eight to a row and a row to the tile, so that one flag is 0.9 m at the 7.2 m tile.
 * Tone moves a little from flag to flag and not at all in bands, because a floor of long light and dark strips reads as
 * planks from eye height (which is what the photographic paving did). Joints are drawn dark and thin, the arris catches
 * the sky, and the grain is a scatter of one- and two-pixel specks: our own drawing, no image.
 */
export const flagstoneTexture = () => canvasTexture(1024, (g, n) => {
  const r = rng(41), s = n / 8, j = 2;
  g.fillStyle = "rgb(176,164,140)";
  g.fillRect(0, 0, n, n); // the joints, under every flag: a narrow line of dust, not a drawn grid
  for (let row = 0; row < 8; row += 1) for (let col = 0; col < 8; col += 1) {
    const v = 214 + Math.floor(r() * 14) - ((row + col) % 2) * 2, x = col * s + j, y = row * s + j, w = s - j * 2;
    g.fillStyle = `rgb(${v},${v - 2},${v - 10})`;
    g.fillRect(x, y, w, w);
    g.fillStyle = "rgba(255,252,244,.06)";
    g.fillRect(x, y, w, 2); // the arris, where the sky catches the edge
    g.fillStyle = "rgba(52,44,34,.06)";
    g.fillRect(x, y + w - 2, w, 2); // the foot of the flag, in the joint's shadow
    for (let k = 0; k < 22; k += 1) {
      g.fillStyle = `rgba(${r() > 0.5 ? "255,250,240" : "72,62,48"},${(0.02 + r() * 0.03).toFixed(3)})`;
      g.fillRect(x + r() * w, y + r() * w, 1 + r() * 2, 1 + r() * 2);
    }
  }
});

// Fidelity spike: real photographic-scale stone (ambientCG CC0, see credits.md), shared by every material that
// asks for them. Textures load in the background; the materials show plain colour until they arrive.
// Small screens and software renderers get half-resolution copies (-1k) of the big maps: a quarter of the memory, half the download.
const HALF = new Set(["walls/stone-normal.jpg", "walls/wall-ao-1.jpg", "walls/wall-ao-2.jpg", "walls/wall-ao-3.jpg", "walls/wall-ao-4.jpg", "stone/marble-color.jpg", "masonry/front-color.jpg", "masonry/paving-color.jpg", "masonry/wall-surface-color.jpg", "courtyard/courtyard-ground-ao.jpg"]);
// The three largest normal maps. The low tier leaves them off: the colour and the roughness still read, and the
// Herodian ashlar normal (the courses a visitor stands beside) stays. High and medium ask for them as before.
const FLAT_ON_LOW = new Set(["masonry/front-normal.jpg", "masonry/paving-normal.jpg", "masonry/wall-surface-normal.jpg"]);
let lowTextures = false, flatNormals = false;
export const setLowTextures = (low, { flatNormals: flat = false } = {}) => { lowTextures = low; flatNormals = Boolean(low && flat); };
export const tierName = (rel) => (lowTextures && HALF.has(rel) ? rel.replace(/\.jpg$/, "-1k.jpg") : rel);
/** A query switch that is on unless `?name=0` (or off unless `?name=1` when `dflt` is false). */
export const flag = (name, dflt = false) => { const v = new URLSearchParams(location.search).get(name); return v === null ? dflt : v !== "0"; };
const asset = (name, srgb) => (flatNormals && FLAT_ON_LOW.has(name) ? null : loadTexture(tierName(name), { srgb, wrap: true, anisotropy: flatNormals ? 4 : 16 }));
/** A baked map (occlusion): linear data, clamped rather than repeated, on the second UV set. */
export function bakedMap(rel) {
  return loadTexture(tierName(rel), { channel: 1 });
}
let stoneSets = null;
/** Texture sets, each with the metres one repeat covers (`tile`). */
export const stoneKit = () => stoneSets ?? (stoneSets = {
  marble: { name: "marble", map: asset("stone/marble-color.jpg", true), normalMap: asset("walls/stone-normal.jpg"), roughnessMap: asset("walls/stone-rough.jpg"), tile: 4.8 },
  // The ashlar set is the slice's limestone tile now (2 m to the repeat); the old Tiles144 colour map loads only for `?stone=0` bays.
  ashlar: { name: "ashlar", map: asset("masonry/wall-surface-color.jpg", true), normalMap: asset("masonry/wall-surface-normal.jpg"), roughnessMap: asset("masonry/wall-surface-rough.jpg"), tile: 2 },
  // The slice's own maps (build_masonry.py): the Sanctuary front's white ashlar (6 m to the repeat) and the court's slabs (7.2 m).
  front: { name: "front", map: asset("masonry/front-color.jpg", true), normalMap: asset("masonry/front-normal.jpg"), roughnessMap: asset("masonry/front-rough.jpg"), tile: 6 },
  paving: { name: "paving", map: asset("masonry/paving-color.jpg", true), normalMap: asset("masonry/paving-normal.jpg"), roughnessMap: asset("masonry/paving-rough.jpg"), tile: 7.2 },
  // Court and enclosure walls (spec 014). One 6.6 m tile is exactly three courses of 2.2 m, so it lines up with the enclosure's ledges. The margin, the boss and the course height are imagined.
  herodian: { name: "herodian", map: asset("masonry/herodian-color.jpg", true), normalMap: asset("masonry/herodian-normal.jpg", false), roughnessMap: asset("masonry/herodian-rough.jpg", false), aoMap: asset("masonry/herodian-ao.jpg", false), tile: 6.6 },
});
/**
 * The grade the stone gets, one set of uniforms shared by every stone material and driven by atmosphere.js: shade goes
 * cool and the lit face warm, by an amount that follows the sun (hue only; brightness is kept). `contact` (0..1) lets the
 * baked occlusion, where a material has one, also soften direct light: the map holds contact shadows the shadow map is
 * too coarse to draw.
 */
export const GRADE = { shade: { value: new THREE.Color(1, 1, 1) }, light: { value: new THREE.Color(1, 1, 1) }, amount: { value: 0 } };
export function gradeStone(material, { contact = 0, macro = 0, ageY = null, streaks = 0, wear = null, boss = false, minRough = 0, blocks = null, floors = null, limestone = false, slabs = 0 } = {}) {
  // Optional world-space terms, all deterministic (a hash of the position, never a random draw): `macro` breaks the repeat of a
  // tiling map with large soft patches of tone; `ageY` is one floor's height, from which damp darkens the base of a wall;
  // `floors` is the same darkening against each terrace that wall actually stands on; `streaks` runs faint rain-streaks down a
  // face, stronger under each imagined 8 m lip; `blocks` tints and roughens each ashlar cell (`[tileX, courseY, tileZ]` metres) and wears the nosing of an upward face; `wear` is a
  // list of [x0, z0, x1, z1, halfWidth] paths over a floor, where feet have polished the stone a little darker and smoother.
  // `minRough` keeps a face matte. `limestone` pulls a dark floor toward warm limestone: the hour's shade grade is a cool
  // sky colour, and on a shadowed paving that read as blue-grey. The grime, the streaks and the per-block tint are imagination.
  const world = macro > 0 || ageY !== null || streaks > 0 || wear || blocks || floors?.length || slabs > 0;
  const wearGlsl = wear ? wear.map(([x0, z0, x1, z1, w]) => `wearW = max( wearW, 1.0 - smoothstep( ${(w * 0.4).toFixed(2)}, ${w.toFixed(2)}, segDist( vWp.xz, vec2( ${x0}, ${z0} ), vec2( ${x1}, ${z1} ) ) ) );`).join("\n") : "";
  const bSize = blocks ? blocks.map((n) => Number(n).toFixed(2)).join(", ") : "";
  // Each ashlar a little lighter or darker, and a little rougher or smoother. The hash is the cell, so a course does not crawl.
  const blockGlsl = blocks ? `vec3 bCell = floor( vWp / vec3( ${bSize} ) ); diffuseColor.rgb *= 0.90 + 0.16 * h21( bCell.xy + bCell.z * 19.0 );` : "";
  const blockRough = blocks ? `roughnessFactor *= 0.84 + 0.28 * h21( floor( vWp / vec3( ${bSize} ) ).xy + floor( vWp.z / ${Number(blocks[2]).toFixed(2)} ) * 19.0 );` : "";
  // The edge of an upward face (a tread, a threshold) is a little darker and smoother, as if feet had worn the nosing.
  const nosingGlsl = blocks ? `{ vec3 cell = fract( vWp / vec3( ${bSize} ) ); float edge = 1.0 - smoothstep( 0.02, 0.16, min( min( cell.x, 1.0 - cell.x ), min( cell.z, 1.0 - cell.z ) ) ); wearW = max( wearW, edge * smoothstep( 0.72, 0.95, vWn.y ) * 0.85 ); }` : "";
  const floorGlsl = floors?.length ? `float grime = 0.0; ${floors.map((y) => { const h = Number(y).toFixed(2); return `grime = max( grime, step( 0.0, vWp.y - ${h} ) * ( 1.0 - smoothstep( 0.0, 2.6, vWp.y - ${h} ) ) );`; }).join(" ")} diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.74, 0.69, 0.60 ), grime * 0.62 );` : "";
  const streakGlsl = streaks > 0 ? `float band = fract( vWp.y / 8.0 ); float line = smoothstep( 0.72, 0.94, h21( vec2( floor( ( vWp.x + vWp.z ) * 2.1 ), 2.0 ) ) ); diffuseColor.rgb *= 1.0 - ${Number(streaks).toFixed(3)} * line * ( 0.35 + 0.65 * smoothstep( 0.2, 0.95, band ) );` : "";
  // `slabs`: a floor of slabs in rows that wide (m) along x, each row its own length, set off and tone; a thin joint
  // and a fine grain near the eye, faded out where a pixel covers more than a few centimetres.
  const slabGlsl = slabs > 0 ? `{ float sw = ${Number(slabs).toFixed(2)}, r = floor( vWp.z / sw ), L = 0.9 + 0.9 * h21( vec2( r, 3.0 ) ), sx = vWp.x / L + h21( vec2( r, 7.0 ) );
    vec2 f = vec2( fract( sx ) * L, fract( vWp.z / sw ) * sw ); float d = min( min( f.x, L - f.x ), min( f.y, sw - f.y ) ), fw = max( fwidth( vWp.x ), fwidth( vWp.z ) ), nr = 1.0 - smoothstep( 0.03, 0.12, fw );
    diffuseColor.rgb *= ( 0.9 + 0.16 * h21( vec2( floor( sx ), r ) + 11.0 ) ) * ( 1.0 - nr * ( 0.38 * ( 1.0 - smoothstep( 0.006, 0.006 + 1.5 * fw, d ) ) + 0.06 * ( vn( vWp.xz * 7.0 ) - 0.5 ) ) ); }` : "";
  const floorRough = minRough > 0 ? `\n          roughnessFactor = max( roughnessFactor, ${Number(minRough).toFixed(3)} );` : "";
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { gradeShade: GRADE.shade, gradeLight: GRADE.light, gradeAmount: GRADE.amount });
    if (world) {
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "varying vec3 vWp;\nvarying vec3 vWn;\nvoid main() {")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vWp = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
          #else
            vWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
          #endif`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          vWn = normalize( mat3( modelMatrix ) * objectNormal );
          #ifdef USE_INSTANCING
            vWn = normalize( mat3( modelMatrix * instanceMatrix ) * objectNormal );
          #endif`);
      shader.fragmentShader = shader.fragmentShader
        .replace("void main() {", `varying vec3 vWp;\nvarying vec3 vWn;
          float h21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
          float vn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h21( i ), h21( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h21( i + vec2( 0.0, 1.0 ) ), h21( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
          float segDist( vec2 p, vec2 a, vec2 b ) { vec2 ab = b - a; float t = clamp( dot( p - a, ab ) / dot( ab, ab ), 0.0, 1.0 ); return length( p - a - ab * t ); }
          void main() {
          float wearW = 0.0;`)
        .replace("#include <map_fragment>", `#include <map_fragment>
          {
            vec2 wp2 = vec2( vWp.x + vWp.z, vWp.y );
            ${macro > 0 ? `float mm = vn( wp2 * 0.21 ) * 0.5 + vn( wp2 * 0.83 + 17.0 ) * 0.3 + vn( wp2 * 2.3 + 5.0 ) * 0.2; diffuseColor.rgb *= 1.0 + ${macro.toFixed(3)} * ( mm - 0.5 ) * 2.0;` : ""}
            ${ageY !== null ? `float lowA = 1.0 - smoothstep( ${ageY.toFixed(2)}, ${(ageY + 3.2).toFixed(2)}, vWp.y ); diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.88, 0.875, 0.85 ), lowA * 0.9 );` : ""}
            ${streakGlsl}
            ${blockGlsl}
            ${slabGlsl}
            ${floorGlsl}
            ${wearGlsl}
            ${nosingGlsl}
            diffuseColor.rgb *= 1.0 - 0.13 * wearW;
          }`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          ${blockRough}
          roughnessFactor = roughnessFactor * ( 1.0 - 0.22 * wearW );${floorRough}`);
    } else if (floorRough) {
      shader.fragmentShader = shader.fragmentShader.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>${floorRough}`);
    }
    if (boss) {
      // The wall bays' vertex alpha is 1 on a stone's boss and 0 on its margin band: the margin is dressed smooth, the boss pecked.
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace("mapN.xy *= normalScale;", "mapN.xy *= normalScale * mix( 0.25, 1.0, vColor.a );"))
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n          roughnessFactor *= mix( 0.86, 1.0, vColor.a );");
    }
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform vec3 gradeShade;\nuniform vec3 gradeLight;\nuniform float gradeAmount;\nvoid main() {")
      .replace("#include <opaque_fragment>", `
        ${contact > 0 && material.aoMap ? `outgoingLight *= mix( 1.0, texture2D( aoMap, vAoMapUv ).r, ${contact.toFixed(3)} );` : ""}
        float gradeLum = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );
        // A floor stays on the warm side of the grade. The cool sky shade is what turned a shadowed paving blue-grey;
        // at this sun a paving is not bright enough for the warm end of the mix, and not dark enough to count as shade.
        vec3 gradeTint = mix( ${limestone ? "vec3( 1.0, 0.76, 0.48 )" : "gradeShade"}, gradeLight, smoothstep( 0.02, 0.6, gradeLum ) );
        vec3 gradeOut = outgoingLight * mix( vec3( 1.0 ), gradeTint, gradeAmount );
        outgoingLight = gradeOut * ( gradeLum / max( dot( gradeOut, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 ) );
        ${limestone ? `vec3 lime = vec3( 1.0, 0.85, 0.64 );
        float keep = max( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 );
        // By day a pale paving in open shade is still bright under the sky: the shade is lifted with the day's grade (none at night).
        outgoingLight = mix( outgoingLight, lime * ( keep / max( dot( lime, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 ) ), 0.88 ) * ( 1.0 + 1.3 * gradeAmount * ( 1.0 - smoothstep( 0.04, 0.5, keep ) ) );` : ""}
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `stone-grade-${contact > 0 && material.aoMap ? contact : "n"}-${macro}-${ageY}-${streaks}-${boss}-${minRough}-${limestone ? "lime4" : "hue"}-${wear ? JSON.stringify(wear) : "w0"}-${blocks ? blocks.join("x") : "b0"}-${floors ? floors.join("y") : "f0"}-s${slabs}`;
  return material;
}
/**
 * Hammered gold sheet in panels of about a metre with thin seams (masonry/plates-*, build_masonry.py): colour, normal and an ORM
 * map whose blue is metalness (the seam is not metal), so it reads as metal in the sky's reflections and not as yellow paint.
 * Boxes tiled by `tileBox` repeat it every 2 m.
 */
export function plateMaterial() {
  const orm = asset("masonry/plates-orm.jpg", false);
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", map: asset("masonry/plates-color.jpg", true), normalMap: asset("masonry/plates-normal.jpg", false), roughnessMap: orm, metalnessMap: orm, aoMap: orm, aoMapIntensity: 0.7, roughness: 1, metalness: 1, emissive: "#1a1203", envMapIntensity: 2.4 });
  m.userData.tile = 2;
  m.userData.metal = true;
  m.userData.set = "plates";
  return m;
}
/** The Mount's enclosure and the Royal Stoa: the Herodian tile, with its baked occlusion also softening the direct light. (The courts' walls are fine white ashlar, temple.js.) */
export function herodianMaterial(color = "#efe6d2") {
  const set = stoneKit().herodian;
  // Floors are the Mount paving, the hel, the women's court and the inner court. A fragment below a floor is not darkened by it.
  return pbrStone(set, color, { aoMap: set.aoMap, aoMapIntensity: 1.35, normalScale: new THREE.Vector2(2.2, 2.2) }, { contact: 0.8, macro: 0.07, streaks: 0.12, blocks: [6.6, 2.2, 6.6], floors: [0, 3.6, 7.2, 11.7] });
}
export const pbrStone = (set, color = "#ffffff", extra = {}, grade = {}) => {
  const maps = { map: set.map, roughnessMap: set.roughnessMap };
  if (set.normalMap) maps.normalMap = set.normalMap;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, ...maps, ...extra });
  m.userData.tile = set.tile;
  m.userData.set = set.name; // read by the offline-render exporter (docs/qa/006/pipelines/cycles); no effect in the browser
  return flag("grade", true) ? gradeStone(m, grade) : m;
};

let haloTex = null;
export const haloTexture = () => haloTex ?? (haloTex = canvasTexture(128, (g, n) => {
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,.55)");
  grad.addColorStop(0.6, "rgba(255,255,255,.13)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
}, false));

/** A soft additive glow that always faces the camera. */
export function halo(color, size, opacity = 1, parent) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.scale.setScalar(size);
  parent?.add(s);
  return s;
}
/** The same glow lying flat (light spilling on a floor). */
export function pool(color, sx, sz, opacity, parent) {
  const m = put(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: haloTexture(), color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }), 0, 0, 0, parent);
  m.rotation.x = -Math.PI / 2;
  return m;
}

let contactTex = null;
/**
 * The dark a thing makes where it meets the ground: opaque at the middle, gone by the rim. It multiplies what is under it
 * (MultiplyBlending), so it reads as occlusion on a pale floor at noon and on a dark one at night, in the colour of
 * whatever it darkens, instead of as a grey disc laid on top.
 */
export const contactTexture = () => contactTex ?? (contactTex = canvasTexture(128, (g, n) => {
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, n, n);
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, "rgba(0,0,0,.44)");
  grad.addColorStop(0.4, "rgba(0,0,0,.34)");
  grad.addColorStop(0.72, "rgba(0,0,0,.12)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
}, false));
let contactMat = null, contactGeo = null;
/** The one contact material and the flat quad every patch is drawn from: one texture, one program, one draw per group. */
export const contactMaterial = () => contactMat ?? (contactMat = new THREE.MeshBasicMaterial({
  map: contactTexture(), blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false,
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
}));
export const contactGeometry = () => contactGeo ?? (contactGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));

const blobM = new THREE.Matrix4(), blobQ = new THREE.Quaternion(), blobP = new THREE.Vector3(), blobS = new THREE.Vector3(), blobUp = new THREE.Vector3(0, 1, 0);
/** One multiplied ellipse per column, stretched away from the sun. The low tier has no shadow map; high and medium hide these. */
export function sunBlobs(feet) {
  const mesh = new THREE.InstancedMesh(contactGeometry(), contactMaterial(), Math.max(1, feet.length));
  mesh.userData.feet = feet;
  mesh.count = feet.length;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
/** `feet` entries are [x, y, z, height]. The ellipse starts at the foot and runs opposite the sun, clamped so a low sun stays a stripe. */
export function laySunBlobs(mesh, sun) {
  const hy = Math.hypot(sun.x, sun.z) || 1, alt = Math.max(sun.y, 0.06), feet = mesh.userData.feet;
  for (let i = 0; i < feet.length; i += 1) {
    const len = Math.min(18, feet[i][3] * hy / alt), dx = -sun.x / hy, dz = -sun.z / hy;
    blobS.set(2.2, 1, len);
    blobQ.setFromAxisAngle(blobUp, Math.atan2(dx, dz));
    blobP.set(feet[i][0] + dx * len * 0.42, feet[i][1], feet[i][2] + dz * len * 0.42);
    mesh.setMatrixAt(i, blobM.compose(blobP, blobQ, blobS));
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/** A flat contact patch `size` metres across, `y` above the floor it is laid on (a quad, a child of whatever it grounds). */
export function contactPatch(size = 1, y = 0.02) {
  const m = put(contactGeometry(), contactMaterial(), 0, y, 0);
  m.scale.set(size, 1, size);
  m.renderOrder = 2;
  return m;
}

let footTex = null;
/**
 * The gradient a wall's foot wears: white at the top, warm grey where the wall meets the floor. Laid on the wall face and
 * multiplied, it is the crisp line the baked occlusion is too soft to draw — the wall sits *in* the floor, not on it.
 */
export const footGradientTexture = () => footTex ?? (footTex = canvasTexture(64, (g, n) => {
  const grad = g.createLinearGradient(0, 0, 0, n);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.5, "#f2ece2");
  grad.addColorStop(0.78, "#a2988a");
  grad.addColorStop(1, "#6b6257");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
}, false));
let footMat = null;
/** The one wall-foot material: multiplied, so the band keeps the wall's hue at every hour. */
export const footMaterial = () => footMat ?? (footMat = new THREE.MeshBasicMaterial({
  map: footGradientTexture(), blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide,
}));

/** A box whose texture repeats every `tile` metres on every face. */export function tileBox(sx, sy, sz, tile = 6) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const uv = geo.attributes.uv;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f += 1) for (let j = 0; j < 4; j += 1) {
    const i = f * 4 + j;
    uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
  }
  return geo;
}

// A stand-in figure's pieces have the same shapes on every figure: each shape is made once and shared, so some hundreds
// of people are a dozen shapes to build and to send to the graphics chip, not some thousands. Nothing disposes them.
const PARTS = new Map();
const part = (key, make) => { let g = PARTS.get(key); if (!g) PARTS.set(key, (g = make())); return g; };

const HEADWEAR = {
  turban(head, color) {
    put(part("SphereGeometry(0.3, 9, 6)", () => new THREE.SphereGeometry(0.3, 9, 6)), mat(color), 0, 0.15, -0.01, head).scale.set(1, 0.62, 1);
    put(part("SphereGeometry(0.11, 6, 5)", () => new THREE.SphereGeometry(0.11, 6, 5)), mat(color), 0, 0.36, 0, head);
  },
  cap(head, color) { put(part("SphereGeometry(0.285, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)", () => new THREE.SphereGeometry(0.285, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)), mat(color), 0, 0.03, 0, head); },
  hair(head, color) {
    put(part("SphereGeometry(0.29, 9, 5, 0, Math.PI * 2, 0, Math.PI / 1.9)", () => new THREE.SphereGeometry(0.29, 9, 5, 0, Math.PI * 2, 0, Math.PI / 1.9)), mat(color), 0, 0.02, -0.03, head);
    put(part("SphereGeometry(0.1, 6, 4)", () => new THREE.SphereGeometry(0.1, 6, 4)), mat(color), 0.08, 0.2, 0.2, head);
  },
  scarf(head, color) {
    put(part("SphereGeometry(0.3, 9, 6)", () => new THREE.SphereGeometry(0.3, 9, 6)), mat(color), 0, 0.04, -0.05, head).scale.set(1, 1, 0.95);
    put(part("Box(0.5, 0.42, 0.1)", () => new THREE.BoxGeometry(0.5, 0.42, 0.1)), mat(color), 0, -0.3, -0.2, head);
  },
};

/**
 * A robed picture-book figure, about two metres tall at scale 1, facing +z.
 * `prop(hand)` may hang something on the right hand.
 */
export function figure({ robe = "#f6f1e4", sash = "#b23a48", skin = "#cf9f72", headwear = "turban", headColor = "#f6f1e4", beard = null, scale = 1, prop = null, phase = 0 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const robeMat = mat(robe), skinMat = mat(skin);
  put(part("CylinderGeometry(0.21, 0.5, 1.16, 9)", () => new THREE.CylinderGeometry(0.21, 0.5, 1.16, 9)), robeMat, 0, 0.58, 0, body);
  put(part("CylinderGeometry(0.27, 0.3, 0.11, 9)", () => new THREE.CylinderGeometry(0.27, 0.3, 0.11, 9)), mat(sash), 0, 0.84, 0, body);
  put(part("Box(0.09, 0.4, 0.05)", () => new THREE.BoxGeometry(0.09, 0.4, 0.05)), mat(sash), 0.1, 0.62, 0.33, body).rotation.x = -0.25;
  put(part("SphereGeometry(0.24, 8, 5)", () => new THREE.SphereGeometry(0.24, 8, 5)), robeMat, 0, 1.12, 0, body).scale.set(1.15, 0.6, 0.9);
  const head = new THREE.Group();
  head.position.set(0, 1.43, 0);
  put(part("SphereGeometry(0.27, 10, 8)", () => new THREE.SphereGeometry(0.27, 10, 8)), skinMat, 0, 0, 0, head);
  const eye = glow("#2a1c14");
  for (const s of [-1, 1]) put(part("SphereGeometry(0.036, 6, 5)", () => new THREE.SphereGeometry(0.036, 6, 5)), eye, s * 0.1, 0.02, 0.248, head);
  if (beard) {
    const b = put(part("ConeGeometry(0.19, 0.36, 7)", () => new THREE.ConeGeometry(0.19, 0.36, 7)), mat(beard), 0, -0.24, 0.13, head);
    b.rotation.x = Math.PI;
    b.scale.z = 0.7;
  }
  HEADWEAR[headwear]?.(head, headColor);
  body.add(head);
  const arms = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.27, 1.13, 0);
    put(part("CylinderGeometry(0.075, 0.1, 0.56, 6)", () => new THREE.CylinderGeometry(0.075, 0.1, 0.56, 6)), robeMat, 0, -0.27, 0, pivot);
    put(part("SphereGeometry(0.075, 6, 5)", () => new THREE.SphereGeometry(0.075, 6, 5)), skinMat, 0, -0.6, 0, pivot);
    body.add(pivot);
    return pivot;
  });
  let held = null;
  if (prop) {
    held = new THREE.Group();
    held.position.set(0, -0.6, 0.02);
    prop(held);
    arms[1].add(held);
  }
  const shadow = contactPatch(1.5, 0.02); // the dark under the robe, wider than the hem, softer than the sun's shadow
  g.add(shadow);
  g.scale.setScalar(scale * 1.15);
  return { g, body, head, arms, held, phase };
}

const POSES = {
  // [left x, left z, right x, right z, lean, head tilt]
  stand: [0.06, -0.14, 0.06, 0.14, 0, 0],
  listen: [0.06, -0.14, -2.7, -0.42, 0.07, 0.2],
  point: [0.06, -0.14, -1.55, 0.1, 0, 0],
  ask: [-0.5, -0.3, -1.25, 0.3, 0.05, 0.12],
  raise: [-2.75, -0.42, -2.75, 0.42, -0.06, -0.12],
  reach: [-1.9, -0.1, -1.9, 0.1, 0.05, 0],
  push: [-1.45, -0.1, -1.45, 0.1, 0.22, 0],
  crank: [-0.6, -0.1, -1.25, 0.05, 0.14, 0.05],
  wash: [-1.0, 0.2, -1.0, -0.2, 0.24, 0.1],
  carry: [-1.05, 0.25, -1.05, -0.25, 0.02, 0],
  rake: [-1.15, 0.2, -1.15, -0.2, 0.18, 0.08],
  peek: [-0.1, -0.14, -1.0, -0.3, 0.2, 0.1],
  hold: [0.06, -0.14, -1.35, 0.12, 0, 0],
  bow: [0.1, -0.14, 0.1, 0.14, 0.6, 0.3], // bending low, as the people did at each blast (Tamid 7:3)
};

/** Move a figure to its actor state: place, heading, pose. */
export function poseFigure(f, actor, time, dt) {
  const [L, R] = f.arms;
  const s = Math.sin(time * 7 + f.phase);
  let [lx, lz, rx, rz, lean, tilt] = POSES[actor.pose] ?? POSES.stand;
  let bob = 0;
  switch (actor.pose) {
    case "walk": lx = s * 0.6; rx = -s * 0.6; lz = -0.14; rz = 0.14; bob = Math.abs(s) * 0.05; lean = 0.06; break;
    case "carry": bob = actor.moving ? Math.abs(s) * 0.04 : 0; break;
    case "raise": lx += Math.sin(time * 3 + f.phase) * 0.12; rx += Math.sin(time * 3 + f.phase) * 0.12; break;
    case "ask": rx += Math.sin(time * 4) * 0.2; break;
    case "push": lx += Math.sin(time * 2.2) * 0.1; rx += Math.sin(time * 2.2) * 0.1; break;
    case "crank": rx += Math.sin(time * 5) * 0.5; break;
    case "wash": lx += s * 0.15; rx -= s * 0.15; break;
    case "rake": lx += Math.sin(time * 3.2) * 0.3; rx += Math.sin(time * 3.2) * 0.3; lean += Math.sin(time * 3.2) * 0.05; break;
    case "listen": tilt += Math.sin(time * 0.9 + f.phase) * 0.04; break;
    case "peek": lean += Math.sin(time * 0.8) * 0.04; break;
    default: lean += Math.sin(time * 0.9 + f.phase) * 0.015;
  }
  if (actor.moving && actor.pose === "carry") { lx = -1.05; rx = -1.05; lean = 0.06; }
  const k = Math.min(1, dt * 8 || 1);
  L.rotation.x = lerp(L.rotation.x, lx, k);
  L.rotation.z = lerp(L.rotation.z, lz, k);
  R.rotation.x = lerp(R.rotation.x, rx, k);
  R.rotation.z = lerp(R.rotation.z, rz, k);
  f.body.rotation.x = lerp(f.body.rotation.x, lean, k);
  f.head.rotation.z = lerp(f.head.rotation.z, tilt, k);
  f.body.position.y = bob;
  f.g.position.set(...actor.pos);
  if (actor.heading !== null && actor.heading !== undefined) {
    let d = actor.heading - f.g.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    f.g.rotation.y += d * (dt ? k : 1);
  }
}

/** A goat, facing +x. Returns the parts the sneeze moves. */
export function goat(color, scale = 1, { horns = null } = {}) {
  const g = new THREE.Group();
  const coat = mat(color), dark = mat("#3c3028"), eye = glow("#1c140e"), horn = horns ?? dark;
  const body = new THREE.Group();
  g.add(body);
  box(1.15, 0.62, 0.56, coat, 0, 0.82, 0, body);
  put(new THREE.SphereGeometry(0.34, 7, 5), coat, -0.5, 0.86, 0, body).scale.set(1, 0.95, 0.85);
  for (const [lx, lz] of [[-0.42, -0.19], [-0.42, 0.19], [0.42, -0.19], [0.42, 0.19]]) {
    box(0.13, 0.56, 0.13, coat, lx, 0.28, lz, body);
    box(0.15, 0.1, 0.15, dark, lx, 0.05, lz, body);
  }
  box(0.3, 0.12, 0.1, coat, -0.72, 1.08, 0, body).rotation.z = -0.7;
  const head = new THREE.Group();
  head.position.set(0.56, 1.14, 0);
  box(0.3, 0.42, 0.3, coat, 0.06, -0.06, 0, head).rotation.z = -0.5;
  box(0.52, 0.4, 0.4, coat, 0.28, 0.16, 0, head);
  box(0.24, 0.24, 0.3, mat("#f1dfd0"), 0.56, 0.08, 0, head);
  for (const s of [-1, 1]) {
    put(new THREE.SphereGeometry(0.05, 6, 5), eye, 0.4, 0.24, s * 0.205, head);
    const ear = box(0.26, 0.1, 0.05, coat, 0.1, 0.22, s * 0.25, head);
    ear.rotation.set(s * 0.5, 0, -0.5);
    put(new THREE.ConeGeometry(0.06, 0.42, 5), horn, 0.12, 0.52, s * 0.11, head).rotation.z = 0.6;
  }
  put(new THREE.ConeGeometry(0.07, 0.26, 5), coat, 0.5, -0.16, 0, head).rotation.x = Math.PI;
  body.add(head);
  // The head nods and the body rises on a sneeze, but nothing moves inside either: each is one mesh per colour (22 draws were 8).
  foldStill(head.children.filter((o) => o.isMesh), head);
  foldStill(body.children.filter((o) => o.isMesh), body);
  const puff = put(new THREE.SphereGeometry(1, 7, 5), glow("#ffffff", 0.75), 1.2, 1.2, 0, g);
  puff.visible = false;
  const shadow = contactPatch(2.1, 0.02); // the animal's own dark, so it stands on the ground and not above it
  g.add(shadow);
  g.scale.setScalar(scale);
  return { g, body, head, puff, sneeze: -9 };
}
