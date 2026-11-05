# Credits and licences

Buildings, sky, fire and smoke are built in code; every sound is synthesised in the browser with Web Audio; text uses
the reader's own system fonts. The only models, textures and animations shipped are the two CC0 packs under "Spike
assets" below (the fidelity spike on branch `fidelity-spike`; the default figures are still drawn in code).

| Item | Source | Licence |
| --- | --- | --- |
| Three.js 0.179 (`vendor/three`) | three.js authors | MIT (`vendor/three/LICENSE`) |
| Three.js addons 0.179.1: post-processing, shaders, SimplexNoise, GLTFLoader, SkeletonUtils, BufferGeometryUtils (`vendor/three/addons`) | three.js authors, copied unmodified from the npm package (checksums in `vendor/three/SHA256SUMS`) | MIT |
| Three.js addons 0.179.1: KTX2Loader, WorkerPool, ColorSpaces (`vendor/three/addons`) | three.js authors, copied unmodified from the same npm package | MIT |
| `ktx-parse.module.js`, `zstddec.module.js` (`vendor/three/addons/libs`) | Don McCurdy, bundled in the three.js npm package | MIT (ktx-parse); MIT and BSD (zstddec, wrapping Zstandard) |
| `meshopt_decoder.module.js` (`vendor/three/addons/libs`) | meshoptimizer, Arseny Kapoulkine (header of the file), bundled in the three.js npm package | MIT |
| `basis_transcoder.js`, `basis_transcoder.wasm` (`vendor/three/addons/libs/basis`) | Binomial LLC, Basis Universal, bundled in the three.js npm package | Apache 2.0 |
| Hebrew Mishnah quotes in `facts.json` | Mishnah, ed. Romm, Vilna 1913, digitised by Sefaria (`research/texts/*.he.vilna-1913.json`) | Public domain |
| Bavli Yoma (selected dapim), Tamid and Menachot 28b, Hebrew, vendored for citation only (`research/texts/bavli-{yoma,tamid,menachot}.he.vilna.json`) | Hebrew Wikisource contributors, Vilna-edition text, via the public Sefaria export (fetch details in `research/texts/LICENSES.md`) | CC BY-SA 4.0 (revisions made before the relicensing: CC BY-SA 3.0) |
| Layout snapshot `layout.json` | This project's own solved geometry | Project's own work |

Bavli Yoma 20b and Bavli Menachot 28b (the lampstand's height and decorations) are cited by locator and paraphrased in our own words; no text of the vendored CC BY-SA files is reproduced.
The English narration is our own wording; the Kulp English Mishnah is not used.

## Voices

Spoken lines (`content/voices/*.mp3`) are generated at authoring time with ElevenLabs text-to-speech, model `eleven_v4`, voice "Daniel" (`onwK4e9ZLuTAKqWW03F9`), under the owner's paid plan, which includes commercial use. Each clip says one line quoted from the public-domain Hebrew Mishnah (or a plain imagined line); none says the divine name or names the slaughter.

## Not shipped: character files (`app/assets/priest/`)

These Quaternius files are kept out of the repository and out of the public build until the creator confirms in writing that the packs are CC0 for public serving (the site-wide Quaternius Asset License of 2026-08-28 does not mention them). Listed here for the record only.

Both packs are by Quaternius and are released under CC0 1.0 (public domain dedication). The licence is stated on the
creator's own pages (https://quaternius.com/packs/universalbasecharacters.html and
https://quaternius.com/packs/universalanimationlibrary.html: "Free to use in personal, educational and commercial
projects", linking CC0) and in `License_Standard.txt` / `License.txt` inside each zip. Both were downloaded from the
creator's itch.io page (https://quaternius.itch.io/) on 2026-10-10. Credit is not required; it is given anyway.

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `body.gltf`, `body.bin`, `skin-*.jpg`, `normal.jpg`, `rough.jpg`, `eye-*.png`, `hair-*.png` | Universal Base Characters [Standard], `Superhero_Male_FullBody` (zip sha256 `fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40`) | CC0 1.0 | Textures resized to at most 1024 px and the large ones saved as JPEG; texture paths in the glTF renamed |
| `beard.gltf`, `beard.bin` | Same pack, `Hairstyles/Rigged to Head Bone/Hair_Beard` | CC0 1.0 | Texture paths renamed |
| `animations.glb` | Universal Animation Library [Standard], `UAL1_Standard.glb` (zip sha256 `cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724`) | CC0 1.0 | Cut down to seven clips (Idle_Loop, Idle_Talking_Loop, Idle_Torch_Loop, Interact, PickUp_Table, Push_Loop, Walk_Formal_Loop); the mannequin mesh removed |

The robe, sleeves, sash and turban are drawn in code over this body, after the garment list in
`app/world/garments.js` (Mishnah Yoma 7:5); their colours and cut are imagination.

## Spike assets (`app/assets/walls/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `stone-color.jpg`, `stone-normal.jpg`, `stone-rough.jpg` | ambientCG "Tiles 144", 2K-JPG (https://ambientcg.com/a/Tiles144), downloaded 2026-10-11 | CC0 1.0, stated on https://docs.ambientcg.com/license/ ("copy, modify, distribute and perform the assets, even for commercial purposes"; no credit required) | Colour map only: saturation and hue graded toward pale limestone (`app/scripts/blender/grade_stone.py`). Normal and roughness unchanged | Update 2026-10-28 (spec 006): the colour map `walls/stone-color*` (all sizes and compressed copies) is removed from the repo, replaced by the slice's own limestone tile (section below); the normal and roughness stay for the marble set
| `wall_bay_1.glb` to `wall_bay_4.glb`, `wall-ao-1.jpg` to `wall-ao-4.jpg` | Made for this project in Blender with `app/scripts/blender/build_wall_bay.py` | Project's own work | The occlusion maps are baked from the geometry |

The walls' form (drafted margins, pilasters, cornice, merlons) is imagination. Blender 4.5 is GPL; its output is ours.

## Spike assets (`app/assets/stone/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `paving-color.jpg`, `paving-normal.jpg`, `paving-rough.jpg` | ambientCG "Paving Stones 128", 2K-JPG (https://ambientcg.com/a/PavingStones128), downloaded 2026-10-11 | CC0 1.0 (https://docs.ambientcg.com/license/) | Colour re-graded warm; all three re-saved as JPEG; roughness reduced to 1024 px (`app/scripts/blender/grade_variants.py`) | Update 2026-10-28 (spec 006): unused by the app since the court floor moved to the slice's paving; only `paving-color-1k.jpg` stays, as the source `render_ceiling.py` reads, the rest is removed
| `marble-color.jpg` | Made from ambientCG "Tiles 144" (above), graded nearly white | CC0 1.0 | Contrast and saturation reduced, warm white tint |

## Spike assets (`app/assets/props/lamp-a/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `lamp-a.glb`, `lamp-color.jpg`, `lamp-normal.jpg`, `lamp-orm.jpg` | Made for this project in Blender with `app/scripts/blender/build_lamp.py` | Project's own work | Form after the reference sheet in `docs/fidelity-workplan.md` (measurements; three CC0 Wikimedia Commons photos by Gary Todd, used only as references, not copied into any texture) |

## The lampstand (`app/assets/props/menorah/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `menorah.glb` (mesh, seven lamp meshes, one gold material with colour, normal and occlusion/roughness maps embedded) | Made for this project in Blender by script (an AI model's own build script, not kept in the repo; results of the 2026-10-24 model comparison are in `docs/fidelity-workplan.md`) | Project's own work, no third-party model, texture or generator | Counts and layout follow Bavli Menachot 28b (22 cups, 11 knobs, 9 flowers; 18 handbreadths, 1.80 m); round branches and three feet after the Arch of Titus relief, looked at only (Wikimedia Commons photographs, public domain or CC0, none copied into any texture). The ornaments' shapes, thickness, feet and hammered surface are imagination. Colour and occlusion maps were reduced to 1024 px and the normal map re-encoded as JPEG to fit the first-view budget. |

## The laver and its wheel (`app/assets/props/laver/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `laver.glb` (three meshes: `basin`, `frame`, `wheel`; no embedded materials), `bronze-color.jpg`, `bronze-normal.jpg`, `bronze-orm.jpg`, `wood-color.jpg`, `wood-normal.jpg`, `wood-orm.jpg` | Made for this project in Blender with `app/scripts/blender/build_laver.py` (`docs/assets/laver.md`) | Project's own work, no third-party model, texture or generator | Twelve spouts after Mishnah Yoma 3:10, the basin's place after Middot 3:6, the wooden wheel after Tamid 1:4. The basin's size, shape and material, the frame and the wheel's construction are imagination. Form references looked at only, none copied: two Cypriot bronze cauldrons (Metropolitan Museum Open Access 244515 and 244512) for the hammered-bronze silhouette and surface, and Ramelli's 1588 windlass well (Wikimedia Commons, public domain) for how a wooden wheel and rope are put together; there is no reference for a wheel of the Second Temple period. One AI-generated concept image (`research/concepts/laver/`) informed mood and material only; it is not in the repository and no part of it is in any file here. |

## The altar of burnt offering (`app/assets/props/altar/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `altar.glb` (three meshes: `altar`, `ramp`, `band`; no embedded materials), `stone-color.jpg`, `stone-normal.jpg`, `stone-rough.jpg`, `mask.jpg` | Made for this project in Blender with `app/scripts/blender/build_altar.py` (`docs/assets/altar.md`) | Project's own work, no third-party model, texture or generator | The plan, its tiers and the ramp after Mishnah Middot 3:1 and 3:3 (the foundation along the whole north and west and a cubit in on the south and east), whole stones and lime wash after Middot 3:4, the red line at the middle after Middot 3:1. The courses, wear, soot and the red line's width and shade are imagination. Form references looked at only, none copied: two horned altars of the 8th century BCE at Tel Beersheba and Megiddo (Wikimedia Commons, CC0, Gary Todd). One AI-generated concept image (`research/concepts/altar/`) informed mood and material only; it is not in the repository and no part of it is in any file here. |

## The column capital (`app/assets/props/capital/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `capital.glb` (one mesh, `capital`; no embedded materials), `stone-color.jpg`, `stone-normal.jpg`, `stone-orm.jpg` | Made for this project in Blender with `app/scripts/blender/build_capital.py` (`docs/assets/capital.md`) | Project's own work, no third-party model, texture or generator | Imagination throughout: the Mishnah describes no capital. Form references looked at only, none copied: a Roman marble pilaster capital and a Roman marble column (Metropolitan Museum Open Access 252548 and 250646) and a limestone capital in Jerusalem (Wikimedia Commons, Talmoryair, CC BY 3.0). One AI-generated concept image (`research/concepts/capital/`) informed mood only; it is not in the repository and no part of it is in any file here. |

## Spike assets (`app/assets/props/jar`, `stone-cup`, `bowl`, `torch`)

All four are made for this project in Blender with `app/scripts/blender/prop_lib.py` and the `build_*.py` scripts: project's
own work, no third-party files. Forms follow the references in `docs/fidelity-workplan.md` (measurements and visual references
only; no photo was copied into any texture): the jar is a Qumran-type jar after the Metropolitan Museum's example (62 x 27.9
cm); the mug after ibiblio/Library of Congress mug KhQ 1036 (7.5 x 8 cm). The bronze bowl and the torch have no sourced form:
they are imagination, as the title screen says of in-between things.

## Courtyard slice assets (`app/assets/props/dressing/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `wood-stack/`, `ash-pan/`, `basket/`, `bench/`, `lamp-stand/`, `water-vessel/`, `banner/` (each a `<id>.glb` with `<id>-color.jpg` and `<id>-ao.jpg`), `dressing.json` | Made for this project in Blender with `app/scripts/blender/build_dressing.py` (the banner alone with `build_banner.py`) | Project's own work | Procedural colour and baked occlusion only; no third-party model, texture or reference image was used |

The forms (log stack, ash pan, basket, bench, lamp stand, water jar on its rest, banner on its pole) are imagination: no sourced form. Nothing in them shows fire, blood or an animal.

## Courtyard slice assets (`app/assets/courtyard/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `courtyard-ground-ao.jpg`, `courtyard-ground-ao-1k.jpg`, `courtyard-ground-ao.json` | Made for this project in Blender (Cycles bake) with `app/scripts/blender/bake_courtyard.py` from the geometry that `app/scripts/export-occluders.js` reads out of `app/scene/temple.js`; no third-party image is used | Project's own work | A top-down map of the inner court's skylight and contact occlusion (1 = open sky). The walls, altar and columns it shades are imagination |

## Compressed copies (`app/assets/**/*.ktx2`, `app/assets/manifest.json`)

Made with `app/scripts/compress-assets.js` (Basis Universal's `basisu`, Apache 2.0, and glTF Transform, MIT; both run at authoring time and are not shipped) from the project's own and the CC0 ambientCG images named in the sections above, under the same licences as their sources. Colour and occlusion maps become KTX2 (ETC1S); the GLB meshes under `walls/`, `props/dressing/` and the animations in `figures/motions.glb` are stored with Meshopt compression. Files: `ash-pan-ao.ktx2`, `ash-pan-color.ktx2`, `basket-ao.ktx2`, `basket-color.ktx2`, `banner-ao.ktx2`, `banner-color.ktx2`, `bench-ao.ktx2`, `body-ao.ktx2`, `body-color.ktx2`, `courtyard-ground-ao-1k.flip.ktx2`, `courtyard-ground-ao.flip.ktx2`, `eyes-color.ktx2`, `garment-ao.ktx2`, `lamp-stand-ao.ktx2`, `lamp-stand-color.ktx2`, `marble-color-1k.flip.ktx2`, `marble-color.flip.ktx2`, `paving-color-1k.flip.ktx2`, `paving-color.flip.ktx2`, `stone-color-1k.flip.ktx2`, `stone-color-1k.ktx2`, `stone-color.flip.ktx2`, `stone-color.ktx2`, `wall-ao-1-1k.ktx2`, `wall-ao-1.ktx2`, `wall-ao-2-1k.ktx2`, `wall-ao-2.ktx2`, `wall-ao-3-1k.ktx2`, `wall-ao-3.ktx2`, `wall-ao-4-1k.ktx2`, `wall-ao-4.ktx2`, `water-vessel-ao.ktx2`, `water-vessel-color.ktx2`, `wood-stack-ao.ktx2`, `wood-stack-color.ktx2`.

## Courtyard slice figures (`app/assets/figures/`)

Made for this project in Blender 4.5 with `app/scripts/blender/build_figure.py`, `author_motions.py` and `figure_rig.py`, from the CC0 "Human Base Meshes" bundle v1.4.1 (Blender Studio and community contributions; body, head, hand, eye and jaw by Dan Ulrich, CC0 1.0; https://www.blender.org/download/demo-files/ ; zip sha256 `811f43accbb31a88266d932f8f5563b2d13586fca0ba2693aad1f5fe582b3515`). CC0 needs no credit; it is given anyway. The bundle itself is not in the repo, only the derived files below. Everything else (garments, eyes, brows, hair, beard, textures, rig, motions) is generated by the scripts, with no downloaded texture, mesh or animation.

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `figure-near.glb`, `figure-mid.glb` | Base: "Body Male - Realistic" from the bundle above. Scripts: `build_figure.py`, `figure_rig.py` | CC0 1.0 (base); the rest is the project's own work | Kept only head and neck, the left hand and wrist and the left foot and ankle (the rest is under the tunic), retopology by decimation to a left half that is mirrored, new UVs, rigged to a 24-bone armature (the 20 body bones plus fingers and thumb of each hand) with skin weights; tunic, turban (wound cloth with five wraps), sash, eyeballs, eyebrows, hair and beard (alpha-tested shells) made by script and skinned to the same armature |
| `figure-far.glb`, `figure-far.vat.bin`, `figure-far.json` | Derived from `figure-mid.glb` and `motions.glb` above by `build_far.py` (Blender): the same body and garments decimated to about 380 triangles and joined, and every clip baked to a vertex-animation texture (raw float16, offsets from the rest pose) | CC0 1.0 (base) as above; the rest is the project's own work | No new source, image or licence: part colours are vertex colours (skin, robe, headwear, sash, hair) tinted in the browser; eyes, brows and beard are left out |
| `motions.glb`, `motions.json` | `author_motions.py` | Project's own work | Seven looping clips (idle, walk, carry, work-a, work-b, bow, pray) authored by script; feet and tool grips placed by an analytic two-bone IK solver and baked to bone rotations, finger and thumb curls by hand |
| `body-color.jpg`, `body-normal.jpg`, `body-ao.jpg` | Baked in Blender (Cycles) from the sculpt levels of the base body; skin colour painted procedurally | CC0 1.0 (base); the rest is the project's own work | Normal and occlusion baked from the three multires levels; albedo is a near-neutral warm map (pores, lips, cheeks, eye sockets, lash lines, stubble) that the browser tints |
| `eyes-color.jpg`, `hair-color.png`, `hair-normal.jpg`, `garment-normal.jpg`, `garment-ao.jpg` | Procedural, by `build_figure.py` (numpy and a Cycles occlusion bake) | Project's own work | Iris and sclera, tileable short hair strands (alpha) and their relief, cloth folds, wrinkles and wound-cloth pleats, baked garment occlusion |
| `figure-parts.json` | Written by `build_figure.py` | Project's own work | Which part uses which texture, alpha test, double-sided, roughness |

The faces, forms and colours are imagination. The dress follows the garment list of Mishnah Yoma 7:5 (tunic, turban, sash; the breeches are under the tunic and not drawn). Nothing in the figures or motions shows blood, an animal, a weapon or the sacrifice. The compressed copies of the colour and occlusion maps (`figures/*.ktx2`) are made by `compress-assets.js` (see below) from the images above.

## Slice masonry, paving and gold-plate maps (`app/assets/masonry/`, `app/assets/props/altar/stone-*`, `app/assets/walls/wall_bay_*.glb`, `wall-ao-*`; spec 006, 2026-10-28)

Made for this project in Blender 4.5 (numpy height fields, no generator, no AI image) by `app/scripts/blender/build_masonry.py` and `build_wall_bay.py`. Two CC0 ambientCG scans, kept at 1K in `app/scripts/blender/sources/` (not shipped), supply the stone's own tone variation and the lime wash's relief: "Travertine 009" (https://ambientcg.com/a/Travertine009) and "Plaster 003" (https://ambientcg.com/a/Plaster003), both downloaded 2026-10-28. Licence, read on https://docs.ambientcg.com/license/ on 2026-10-28: "Creative Commons CC0 1.0 Universal License" ("The Creative Commons CC0 license gives you near limitless freedom to use the materials, models and other assets"). Only luminance variation is taken from them; the colour, the layout and every relief are ours.

| Files | Source | Licence | What it is |
| --- | --- | --- | --- |
| `masonry/front-color.jpg`, `front-normal.jpg`, `front-rough.jpg` (and `-1k` colour) | `build_masonry.py front`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | The Sanctuary front's white ashlar, a 6 m periodic tile: flat margin band 0.08-0.12 m stepping to a pecked boss 0.02-0.04 m proud, courses 0.75-1.15 m, hairline joints. Imagined (dossier `sanctuary-front.white`) |
| `masonry/paving-color.jpg`, `paving-normal.jpg`, `paving-rough.jpg` (and `-1k` colour) | `build_masonry.py paving`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | The court's slabs, a 7.2 m periodic tile. Imagined (dossier `court-paving-and-walls.paving`) |
| `masonry/wall-surface-color.jpg`, `wall-surface-normal.jpg`, `wall-surface-rough.jpg` (and `-1k` colour) | `build_masonry.py wallsurface`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | One limestone tile of 2 m, the pecked face each wall stone takes a patch of |
| `masonry/plates-color.jpg`, `plates-normal.jpg`, `plates-orm.jpg` | `build_masonry.py plates` | Project's own work | Hammered gold sheet in panels of about a metre with thin seams (R occlusion, G roughness, B metalness). Imagined (dossier `sanctuary-front.goldPlates`) |
| `props/altar/stone-color.jpg`, `stone-normal.jpg`, `stone-rough.jpg` | `build_masonry.py altar`; Plaster003 luminance and displacement | CC0 1.0 (source scan); the rest is the project's own work | The altar's 3 m tile redone: whole unhewn stones, rounded, under an uneven lime wash that fills the joints (Middot 3:4, the stones; the wash's look is imagined). No margin band or boss: nothing dressed with iron |
| `walls/wall_bay_1.glb` to `wall_bay_4.glb`, `wall-ao-1.jpg` to `wall-ao-4.jpg` | `build_wall_bay.py` (seeds 1 to 4) | Project's own work | The wall bays rebuilt to the dossier `masonry-enclosure-wall`: seeded course heights, margin band stepping to a boss, setback, corner chips, base ageing in the vertex colour. Imagined; the walls are not in the sources |

Compressed copies (`masonry/*.ktx2`) follow the section below under the same licences.

## Offline render test (docs/qa/006/pipelines/cycles)
`docs/qa/006/pipelines/cycles/tools/GLTFExporter.js` is three.js r179's `examples/jsm/exporters/GLTFExporter.js`, unmodified, MIT (the same release and licence as `vendor/three/`); it runs only in the render test, is not in `app/` and is never shipped. The stills and the sheet in that folder are renders of this project's own scene and maps (Blender 4.5, Cycles, Nishita sky); no image from elsewhere is used.
