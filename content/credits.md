# Credits and licences

Buildings, sky, fire and smoke are built in code; the sounds are real recordings in the public domain and single notes of real instruments, performed and mixed offline (`app/assets/audio/`, below); until the files load only wind, fire and water stand in, as filtered noise; text is set
in Frank Ruhl Libre, the whole interface (the welcome screen and everything over the world; design system 2026-12-23, `docs/design-system.md`), and the Hebrew of the headings (the welcome's name, the place notes' titles, the moments list) in Keter YG (`app/assets/fonts/`, below). The people are a figure family built in Blender by script (`app/assets/people/`, below);
the plain figures drawn in code stand in for them only until it has loaded.

| Item | Source | Licence |
| --- | --- | --- |
| Three.js 0.179 (`vendor/three`) | three.js authors | MIT (`vendor/three/LICENSE`) |
| Three.js addons 0.179.1: post-processing, shaders, SimplexNoise, GLTFLoader, SkeletonUtils, BufferGeometryUtils (`vendor/three/addons`) | three.js authors, copied unmodified from the npm package (checksums in `vendor/three/SHA256SUMS`) | MIT |
| Three.js addons 0.179.1: KTX2Loader, WorkerPool, ColorSpaces (`vendor/three/addons`) | three.js authors, copied unmodified from the same npm package | MIT |
| `ktx-parse.module.js`, `zstddec.module.js` (`vendor/three/addons/libs`) | Don McCurdy, bundled in the three.js npm package | MIT (ktx-parse); MIT and BSD (zstddec, wrapping Zstandard) |
| `meshopt_decoder.module.js` (`vendor/three/addons/libs`) | meshoptimizer, Arseny Kapoulkine (header of the file), bundled in the three.js npm package | MIT |
| `basis_transcoder.js`, `basis_transcoder.wasm` (`vendor/three/addons/libs/basis`) | Binomial LLC, Basis Universal, bundled in the three.js npm package | Apache 2.0 |
| Hebrew Mishnah quotes in `facts.json` | Mishnah, ed. Romm, Vilna 1913, digitised by Sefaria (`research/texts/*.he.vilna-1913.json`) | Public domain |
| Josephus, Antiquities 15.410, the royal cloister and the valleys (`research/texts/josephus-aj.en.whiston.json`) | Perseus Digital Library TEI of Whiston, 1856 | CC BY-SA 4.0 (the file); the 1856 text is public domain. Cited by paraphrase only; no sentence of the file is reproduced |
| Josephus, War 5.201–206, the gates, and War 5.238–247, the Antonia (`research/texts/josephus-bj.en.whiston.json`) | Perseus Digital Library TEI of Whiston, 1856 | CC BY-SA 4.0 (the file); the 1856 text is public domain. Cited by paraphrase only; no sentence of the file is reproduced |
| Josephus, Antiquities 15.410, the four western gates, in Greek (`research/texts/josephus-aj.grc.niese.json`) | Perseus Digital Library TEI of Niese, 1885–1895 | CC BY-SA 4.0 (the file); the Greek text is public domain. Cited by paraphrase only; no sentence of the file is reproduced |
| Josephus, War 5.158, the towers of the three walls, in Greek (`research/texts/josephus-bj.grc.niese.json`) | Perseus Digital Library TEI of Niese, 1885–1895 | CC BY-SA 4.0 (the file); the Greek text is public domain. Cited by paraphrase only; no sentence of the file is reproduced |
| English of Mishnah Yoma, Tamid, and Middot (`research/texts/mishnah-{yoma,tamid,middot}.en.barclay.json`) | Joseph Barclay, *The Talmud* (London: John Murray, 1878), Internet Archive item `thetalmud00barcuoft` | Public domain. The Archive's own metadata says `NOT_IN_COPYRIGHT` (https://archive.org/metadata/thetalmud00barcuoft), read 2026-11-16. Not shown in the visit; the visitor's English is the project's |
| English of Mishnah Kelim, chapter 1 (`research/texts/mishnah-kelim.en.project.json`) | Translated for this project from the Vilna 1913 Hebrew, 2026-11-16 | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Barclay does not include Kelim, and no other English of this chapter had a licence page that allows redistribution |
| Bavli Yoma (selected dapim), Tamid and Menachot 28b, Hebrew, vendored for citation only (`research/texts/bavli-{yoma,tamid,menachot}.he.vilna.json`) | Hebrew Wikisource contributors, Vilna-edition text, via the public Sefaria export (fetch details in `research/texts/LICENSES.md`) | CC BY-SA 4.0 (revisions made before the relicensing: CC BY-SA 3.0) |
| Three.js addons 0.179.1 for Take A (2026-10-27): `objects/Sky.js` (`vendor/three/addons`) | three.js authors, copied unmodified from the same npm package (checksums in `vendor/three/SHA256SUMS`) | MIT |
| N8AO 2.0.1 (`vendor/n8ao/N8AO.js`, the package's bundled `dist` file, unmodified), vendored 2026-10-27 from the npm tarball `n8ao-2.0.1` | GitHub user N8python, github.com/N8python/n8ao (the `author` field in `package.json` is empty and no copyright line is in the tarball or the repository) | Checked 2026-10-27: the repository's `LICENSE` file is Creative Commons CC0 1.0 Universal (GitHub reports CC0-1.0) and is copied beside the file; `package.json` (tarball and repository master) says `"license": "ISC"`. Both permit commercial use and redistribution, and neither requires more than keeping the notice; the two do not agree on the name of the licence and no ISC text with a copyright holder exists to quote, so the line is treated as **permissive but not clearly stated**: kept for the Take A experiment on `take/005-a` only, credit given to N8python, and to be replaced or confirmed with the author before any merge. |
| Layout snapshot `layout.json` | This project's own solved geometry | Project's own work |
| Welcome pictures `app/assets/ui/welcome-wide.jpg`, `welcome-tall.jpg` (2026-12-18) | Stills of the Sanctuary and the courts from high over the south-east, in the afternoon, from this project's own render (view `welcome` in `app/scripts/views.js`; the upright one at 900×1600 from the same eye, looking a little lower), warmed and given a vignette offline | Project's own work |
| Gallery picture `app/assets/ui/thumb.jpg` (2026-12-18; the name reset in Keter YG 2026-12-21 by `app/scripts/gallery-thumb.py`) | The wide welcome picture with its words set on it, the name in Keter YG and the rest in Frank Ruhl Libre, for the artifact gallery and link previews | Project's own work |
| Icon `app/assets/ui/icon-180.png` and the same drawing in the page's head (2026-12-29) | The Sanctuary's front in plain rectangles, drawn by `app/scripts/icon.py` | Project's own work |
| Frank Ruhl Libre 400 and 900 (`app/assets/fonts/frank-ruhl-libre-*.woff2`), the interface's face | The Frank Ruhl Libre Project Authors (github.com/fontef/frankruhllibre), the variable font from the google/fonts repository, cut to the two weights and to Hebrew, Latin and punctuation (fontTools), the face of the whole interface | SIL Open Font License 1.1 (`app/assets/fonts/OFL.txt`) |
| Keter YG Bold (`vendor/fonts/keter-yg/KeterYG-Bold.ttf`, unmodified, from github.com/ibleaman/Keter-YG at commit ba87b73, fetched 2026-12-21), cut to Hebrew and its punctuation as `app/assets/fonts/temple-headings-700.woff2` (family renamed Temple Headings, because the author reserves the name for his own versions; `app/scripts/subset-heading-font.py`), the Hebrew of the headings. The artifact copy carries the same subset as a data URL in `fonts/temple-headings.css` | Yoram Gnat, after the Aleppo Codex; Hebrew OpenType layout logic by Ralph Hancock and John Hudson | GNU GPL 2 with the font exception, extended to the subset, so a page that uses the font is not covered by the GPL (`app/assets/fonts/KeterYG-LICENSE.txt`, `app/assets/fonts/GNU-GPL-2.txt`); the layout logic MIT. The unmodified original is the subset's source and stays in `vendor/fonts/keter-yg/`, which the build does not ship |

Bavli Yoma 20b and Bavli Menachot 28b (the lampstand's height and decorations) are cited by locator and paraphrased in our own words; no text of the vendored CC BY-SA files is reproduced.
The English in the facts, the place notes, and the speech glosses is this project's wording, under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). It is not Dr. Joshua Kulp's Mishnah Yomit, and it is not a quotation of Barclay. Kulp's English is not in this tree.

## Sounds

The ambient beds, calls, footsteps, horns and the Levites' song (`app/assets/audio/*.mp3` and `bank.json`) are cut, layered, performed and mixed by `app/scripts/audio/make_sounds.py` (with `music.py` and `singing.py`; numpy, scipy, the WORLD vocoder through pyworld, and ffmpeg's LAME encoder; seeded, so a run gives the same files) from the recordings below. `app/scripts/audio/recordings.py` fetches each package at a pinned version from the npm registry and checks its published SHA-512 before use. The mix, the tune and its performance are this project's content, under CC BY-SA 4.0 like the rest of its art (`LICENSE-CONTENT.md`); the recordings keep their own licences, all of them CC0 1.0, which asks for no credit; it is given anyway.

The singers and the crowd's talk are made from this project's first voice clips (Voices, below, made with ElevenLabs): the crowd's are cut into syllables too short to be words, and the singers' are sustained vowels, taken apart and sung again at the notes of our tune by twelve different men's voices and three boys', with no words. The doves' coo, the swifts and the wood set down are still rendered from code. No music generator was used.

| Sound | Recording | Author, source | Licence |
| --- | --- | --- | --- |
| Wind | Wind-Gust-Corridor | joseph.larralde (Freesound 352421), via the `com.mavrodiev.asset-library` 1.4.0 package | CC0 1.0 |
| Wind | "Strong Wind in a Village" | Joseph Sardin (BigSoundBank), via `@storytype/sounds-earshot` 1.6.1 | CC0 1.0 |
| Crickets at night | Bed-Crickets-Night; "Campaign at Night #4" | sengjinn (Freesound 175020), via `com.mavrodiev.asset-library`; Joseph Sardin (BigSoundBank), via `@storytype/sounds-earshot` | CC0 1.0 |
| Water (the laver, Siloam, Bethesda) | Bed-Stream; "Small Stream" | Nox_Sound (Freesound 548373), via `com.mavrodiev.asset-library`; Joseph Sardin (BigSoundBank), via `@storytype/sounds-earshot` | CC0 1.0 |
| Birds | Bed-Forest-Birds-Wind | Nox_Sound (Freesound 570492), via `com.mavrodiev.asset-library` | CC0 1.0 |
| The altar's fire, its crackle and pops | "Big Branching Fire #1"; Detail-Fire-Crackles | Joseph Sardin (BigSoundBank), via `@storytype/sounds-earshot`; ahriik (Freesound 508110), via `com.mavrodiev.asset-library` | CC0 1.0 |
| Drops | Detail-Drip; Drip-Single | Legnalegna55 (Freesound 543649); beskhu (Freesound 273870), via `com.mavrodiev.asset-library` | CC0 1.0 |
| Footsteps, shod and barefoot | Footsteps-Concrete-Corridor; steps on tile | cris (Freesound 167685), via `com.mavrodiev.asset-library`; craigsmith (Freesound 480592) and SpliceSound (Freesound 170506), via `@storytype/sounds-earshot` | CC0 1.0 |
| Latch and bolt, the shovel thrown on the pavement, a knock | Door-Wood-Open-Close; Metal-Hit; "Door" | amholma (Freesound 344360) and Anthousai (Freesound 406562), via `com.mavrodiev.asset-library`; BigSoundBank and Timmeh515 (Freesound 413270), via `@storytype/sounds-earshot` | CC0 1.0 |
| Sheep, lambs, goats (the flocks, their calls and the goats' sneeze) | "Sheep #1", "Sheep #5", "Bleating Goat #1", "Dwarf goat bleating" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| The ox | "Cow moos #2, #4, #5" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| Donkey | "Donkey, braying #1, #2" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| Hammer, saw (the city at work) | "Nail and Hammer #1", "Saw Wood" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| Ash raked | "Straw broom" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| Jackals | "22_Lobo_aullando" (a wolf's howl, raised in pitch) | JoseAgudelo, via `@storytype/sounds-earshot` | CC0 1.0 |
| Songbirds' calls | "Robin #1, #5, #7" | BigSoundBank, via `@storytype/sounds-earshot` | CC0 1.0 |
| The great gate, the laver's wheel | "Creaking Door #2, #8" and Kenney's door sounds | BigSoundBank and Kenney, via `@storytype/sounds-earshot` | CC0 1.0 |
| The cymbals | orchestral cymbal; crash cymbal | Versilian Studios (VCSL), via `@storytype/sounds-earshot`; Versilian Studios (VSCO 2 Community Edition), via `tiny-orchestra` 0.2.0 | CC0 1.0 |
| The silver trumpets; the shofar (from a tenor trombone's notes); the reed pipe (from an oboe's); the harps | Trumpet, Tenor Trombone, Oboe, Harp | Versilian Studios (VSCO 2 Community Edition), cut to single notes by `tiny-orchestra` | CC0 1.0 |
| The lyres | Zither | Versilian Studios (VCSL), via `@kition/resource-instruments-zither` 1.0.0 | CC0 1.0 |

`@storytype/sounds-earshot` (MIT, Leon Lin) renders each of its sounds from the CC0 recordings it names; only the ones made from recordings are used here.

## Voices

Spoken lines (`content/voices/*.mp3`) are generated at authoring time with Google's Gemini API, speech model `gemini-3.8-flash-tts`, on the owner's own project, 2026-12-28. Most speakers are voices made with its voice design from written descriptions of invented men (`app/scripts/voice-cast.json`); the watchmen and some in the crowds are ready-made voices (Achird, Zubenelgenubi, Iapetus, Puck, Sadachbia, Orus, Alnilam, Sadaltager). No voice copies a real person. Terms: the Gemini API Additional Terms of Service, effective March 23, 2026 (https://ai.google.dev/gemini-api/terms, read 2026-12-28): "Google won't claim ownership over that content." The takes were cut, levelled and, for the groups, laid over each other by `app/scripts/voice-clips.py` from the choices in `voice-picks.json`. The clips are this project's content, under CC BY 4.0 (`LICENSE-CONTENT.md`). Each says one line quoted from the public-domain Hebrew Mishnah (or a plain imagined line); none says the divine name or names the slaughter.

Not shipped: the first narrator's fourteen clips (`app/scripts/audio/speech/*.mp3`), which the crowd's talk and the singers are made from (Sound, above). They were generated with ElevenLabs text-to-speech, model `eleven_v4`, voice "Daniel" (`onwK4e9ZLuTAKqWW03F9`), under the owner's paid plan, which includes commercial use.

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
| `menorah.glb` (one body mesh, seven lamp meshes, one plain gold material, no texture maps) | Made for this project by script, `app/scripts/blender/build_menorah.py` (python3 and numpy, 2026-12-14); it replaces the 2026-10-24 bake-off model | Project's own work, no third-party model, texture or generator | Counts and layout follow Bavli Menachot 28b (22 goblets, 11 knobs, 9 flowers; 18 handbreadths, 1.80 m); round branches and three feet after the Temple Institute's reading (its page read, its images not used) and the Arch of Titus relief (Wikimedia Commons, CC0 photograph, looked at only). The ornaments' profiles, thicknesses, hub, feet and lamps are imagination; choices in `docs/decisions-log.md`. |

## The vessels (`app/assets/props/vessels/`, `showbread-table/`, `golden-altar/`, `laver-basin/`, `court-tables/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `vessels/trim-normal.jpg`, `vessels/trim-dark.jpg` (the carved bands and the beaten metal every vessel shares), `vessels/bread.jpg` | Drawn for this project by script, `app/scripts/blender/trims.py` (python3, numpy, Pillow, 2026-12-24) | Project's own work, no third-party image | Egg-and-dart, a vine with grapes, compass rosettes, a twisted cord, a meander and laurel: kinds of ornament known from Herodian Jerusalem and from Josephus' account of a golden table (Antiquities 12, chapter 2, paraphrased), drawn anew and copied from no object. |
| `showbread-table/showbread-table.glb`, `golden-altar/golden-altar.glb`, `laver-basin/laver-basin.glb`, `court-tables/court-tables.glb` (no embedded materials) | Made for this project by script, `app/scripts/blender/build_vessels.py` with `vessel_lib.py` (python3 and numpy, 2026-12-24) | Project's own work, no third-party model, texture or generator | Sizes after Menachot 11:5-6 (the table, the bread, the props and rods), Exodus 25:23 and 30:2, and Yoma 3:10 (twelve spouts). Legs, ornament, the props' shape past their fork, the laver's form and the marble tables' are imagination on the grounds set out in `docs/assets/` and `docs/decisions-log.md` (2026-12-24). The Temple Institute's pages were read, its images not used. |

## The daily offering (`app/assets/props/lamb/`, `tamid/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `lamb/lamb.glb` (two meshes on one skin of 21 bones, no texture and no stored motion) | Made for this project by script, `app/scripts/blender/build_lamb.py` with `vessel_lib.py` (python3, numpy, and Blender's own mesh reduction, 2026-12-27) | Project's own work, no third-party model, texture, scan or generator | A lamb of the first year (Numbers 28:3), horned and broad-tailed (Tamid 4:3). Its breed, colour, fleece, build and walk are imagination; the curls of the wool are worked out in code (`app/scene/lamb.js`). |
| `tamid/tamid.glb` (the nine loads, the golden cup, the salt, the trumpet, the libation bowl; no texture) | Made for this project by script, `app/scripts/blender/build_tamid.py` with `vessel_lib.py` (python3 and numpy, 2026-12-27) | Project's own work, no third-party model, texture or generator | Who holds what follows Tamid 4:3; the trumpet's length and bell after Josephus, Antiquities 3.12.6 (paraphrased). Every shape is ours; choices in `docs/assets/tamid-loads.md` and `docs/decisions-log.md` (2026-12-27). |

## The goats of Har Mikhvar (`app/assets/props/goat/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `goat.glb` (one mesh on a skin of 21 bones, no texture and no stored motion) | Made for this project by script, `app/scripts/blender/build_goat.py` with `build_lamb.py` and `vessel_lib.py` (python3, numpy, and Blender's own mesh reduction, 2026-12-29) | Project's own work, no third-party model, texture, scan or generator | The goats, their hill and their sneeze are Mishnah Tamid 3:8. Their breed (long hair, hanging ears, swept horns, as the land's goats have), colours, build and movements are imagination. |

The rest of the country the sound crosses (the hills, Jericho, its palms and people, the lake, the fortress, the light of the sound and the streamers of incense) is made in code (`app/scene/east*.js`, `app/world/east-land.js`), with no file of anyone's. What it rests on is in `docs/decisions-log.md` (2026-12-29).

## The laver and its wheel (`app/assets/props/laver/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `laver.glb` (two meshes: `frame`, `wheel`; no embedded materials; its first basin and bronze maps were replaced on 2026-12-24 by `laver-basin.glb`, above), `wood-color.jpg`, `wood-normal.jpg`, `wood-orm.jpg` | Made for this project in Blender with `app/scripts/blender/build_laver.py` (`docs/assets/laver.md`) | Project's own work, no third-party model, texture or generator | Twelve spouts after Mishnah Yoma 3:10, the basin's place after Middot 3:6, the wooden wheel after Tamid 1:4. The basin's size, shape and material, the frame and the wheel's construction are imagination. Form references looked at only, none copied: two Cypriot bronze cauldrons (Metropolitan Museum Open Access 244515 and 244512) for the hammered-bronze silhouette and surface, and Ramelli's 1588 windlass well (Wikimedia Commons, public domain) for how a wooden wheel and rope are put together; there is no reference for a wheel of the Second Temple period. One AI-generated concept image (`research/concepts/laver/`) informed mood and material only; it is not in the repository and no part of it is in any file here. |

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

## Backdrop of the hills (`app/assets/props/backdrop-olives/`), take B of spec 005, behind `?x=backdrop` only

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `backdrop-olives.glb`, `color.webp`, `data.webp`, `backdrop-olives.json` | Made for this project in Blender 4.5 LTS (Cycles on CPU, OpenImageDenoise) with `app/scripts/blender/build_backdrop.py`, from the heights that `app/scripts/export-backdrop-heights.js` samples out of `app/story/ground.js` plus a far ring of hills made in that script; every colour is procedural | Project's own work (Blender is GPL; its output is the author's) | An equirectangular strip of the land around the Mount, lit by an even sky (colour and occlusion) and a data map (distance and normal) that the browser relights; the glb is the sphere sector it is drawn on. No third-party model, texture, photograph, map, elevation data or AI image is used |

The hills are imagination: the land is the engine's own staging, heights are lifted for the stage (see `docs/qa/005/takes/B/limits.md`), and nothing beyond about three kilometres is a survey.

## Courtyard slice assets (`app/assets/courtyard/`)

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `courtyard-ground-ao.jpg`, `courtyard-ground-ao-1k.jpg`, `courtyard-ground-ao.json` | Made for this project in Blender (Cycles bake) with `app/scripts/blender/bake_courtyard.py` from the geometry that `app/scripts/export-occluders.js` reads out of `app/scene/temple.js`; no third-party image is used | Project's own work | A top-down map of the inner court's skylight and contact occlusion (1 = open sky). The walls, altar and columns it shades are imagination |

## Compressed copies (`app/assets/**/*.ktx2`, `app/assets/manifest.json`)

Made with `app/scripts/compress-assets.js` (Basis Universal's `basisu`, Apache 2.0, and glTF Transform, MIT; both run at authoring time and are not shipped) from the project's own and the CC0 ambientCG images named in the sections above, under the same licences as their sources. Colour and occlusion maps become KTX2 (ETC1S); the GLB meshes under `walls/` and `props/dressing/` are stored with Meshopt compression. Files: `ash-pan-ao.ktx2`, `ash-pan-color.ktx2`, `basket-ao.ktx2`, `basket-color.ktx2`, `banner-ao.ktx2`, `banner-color.ktx2`, `bench-ao.ktx2`, `courtyard-ground-ao-1k.flip.ktx2`, `courtyard-ground-ao.flip.ktx2`, `lamp-stand-ao.ktx2`, `lamp-stand-color.ktx2`, `marble-color-1k.flip.ktx2`, `marble-color.flip.ktx2`, `paving-color-1k.flip.ktx2`, `paving-color.flip.ktx2`, `stone-color-1k.flip.ktx2`, `stone-color-1k.ktx2`, `stone-color.flip.ktx2`, `stone-color.ktx2`, `wall-ao-1-1k.ktx2`, `wall-ao-1.ktx2`, `wall-ao-2-1k.ktx2`, `wall-ao-2.ktx2`, `wall-ao-3-1k.ktx2`, `wall-ao-3.ktx2`, `wall-ao-4-1k.ktx2`, `wall-ao-4.ktx2`, `water-vessel-ao.ktx2`, `water-vessel-color.ktx2`, `wood-stack-ao.ktx2`, `wood-stack-color.ktx2`.

## The people (`app/assets/people/`, spec 022)

Made for this project in Blender 4.5 by `app/scripts/blender/build_priest.py` (with `figure_human.py`, `figure_skin.py`, `figure_hair.py`, `figure_wear.py`, `figure_cloth.py`, `figure_rig.py`), `author_motions.py` and `build_far.py`, and packed by `app/scripts/compress-figures.mjs`. The body is MakeHuman's base mesh "hm08" with its own targets and default weights, released as CC0 1.0 in September 2020 (read 2026-12-27 in the head of `base.obj` and in `default_weights.mhw`, and in the project's `LICENSE.md` section C: https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md), and the CC0 skin `middleage_lightskinned_male_diffuse.png`: the same mesh and skin MPFB2 carries, which this project used until 2026-12 (`docs/licences/mpfb2-makehuman.md`). The files were read out of the packages `makehuman` 1.3.2 (PyPI: targets) and `makehuman-data` 0.0.2 (npm: mesh, weights, skin at 512 pixels); the mesh was compared with the project's `base.obj`, and all 19,158 vertices are the same. CC0 needs no credit; it is given anyway. No MakeHuman program was run and none is in the repo, only the derived files below. Everything else (tunic, sash, cap, eyes, hair, beard, the other maps, rig, motions) is made by the scripts, with no downloaded texture, mesh or animation.

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `figure-near.glb`, `figure-mid.glb` | Body: the MakeHuman base mesh (above). Scripts: `build_priest.py` and its modules | CC0 1.0 (body); the rest is the project's own work | The whole body, shaped by targets, is stood in the family's rest pose and carried by the family's 24 bones and one more in each hand; the tunic is cut round it and hung by Blender's cloth solver, then reduced; only the skin the tunic leaves seen is kept; cap, sash, eyeballs, and hair and beard in layers are made by script; ten face shapes on every part of the head, one that trims the beard and one that fills the tunic |
| `figure-far.glb`, `figure-far.json` | Derived from the mid level by `build_far.py`: the same parts reduced to about 390 triangles and joined into one mesh on the family's bones, two bones a vertex. It carries no animation: the browser poses it from `motions.glb` | As above | No new source, image or licence: part colours are vertex colours tinted in the browser by each part's mean texture colour; eyes and beards are left out |
| `motions.glb`, `motions.json` | `author_motions.py`, on the joints measured on the body (`figure_joints.json`) | Project's own work | Seven looping clips (idle, walk, carry, work-a, work-b, bow, pray) authored by script; feet and tool grips placed by an analytic two-bone IK solver and baked to bone rotations |
| `skin-color.webp`, `skin-normal.webp`, `skin-data.webp` | Baked in Blender (Cycles) from the whole body onto the reduced one; the colour is MakeHuman's CC0 skin made a pale detail map | CC0 1.0 (source skin); the bake and the detail are the project's own work | The skin's own colour is taken out, so the browser's seeded skin tone gives it; pores, lines, freckles and redness are drawn by script; the third map holds occlusion and where beard, brows and cropped hair are rooted |
| `robe-color.webp`, `robe-normal.webp`, `robe-ao.webp` | Procedural linen; folds and occlusion baked (Cycles) from the hung cloth | Project's own work | The tunic, its hems and its neckband |
| `wear-color.webp`, `wear-normal.webp`, `wear-ao.webp` | Procedural (numpy), by `figure_wear.py` | Project's own work | The wound linen of the cap; the sash's lozenges of scarlet, purple and blue |
| `locks-color.webp`, `locks-normal.webp` | Procedural (numpy), by `figure_hair.py` | Project's own work | One repeating map of strands for hair and beard; its alpha is how far out each strand reaches |
| `eyes-color.jpg` | Procedural (numpy), by `build_priest.py` | Project's own work | Iris, pupil and sclera |
| `mantle-color.webp`, `mantle-normal.webp` | Procedural wool; folds and their shade baked (Cycles), by `build_dresses.py` | Project's own work | The mantle of the Levite and the lay man, who share its normals |
| `figure-parts.json` | Written by `build_priest.py` | Project's own work | Which part uses which texture, alpha, double-sided, roughness, and each level's triangles |

The faces, forms and colours are imagination. The dress follows the garment list of Mishnah Yoma 7:5 (tunic, cap, sash; the breeches are under the tunic and not drawn); what is drawn of each garment and on what reading is in `docs/assets/figure-priest.md`. Nothing in the figures or motions shows blood, an animal, a weapon or the sacrifice.

## The High Priest's dress (`app/assets/people-high-priest/`, spec 022)

Made for this project in Blender 4.5 by `app/scripts/blender/build_high_priest.py`, from the figure family (above) and nothing else: no downloaded texture, mesh or animation. Loaded the first time the High Priest is drawn, and worn over the body he shares with every priest.

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `dress-near.glb`, `dress-mid.glb` | The tunic of `figure-near.glb` and `figure-mid.glb` (the project's own work), and meshes made by the script | Project's own work | The tunic is the family's without what the robe covers; the robe is the tunic's mesh without sleeves, cut above the tunic's hem and moved 12 mm out, with the tunic's weights; laid on it are the ephod's band and shoulder pieces, the breastpiece with twelve stones, bells and pomegranates round the hem; on the head a wound turban and a blank gold plate on a blue cord |
| `dress-color.jpg`, `dress-normal.jpg`, `dress-ao.jpg` | Procedural (numpy); the folds in the normals and the occlusion are those of `robe-normal.webp` and `robe-ao.webp` | Project's own work | Blue for the robe; a chequer of gold, blue, purple, scarlet and white for the ephod; gold; the stones' colours |
| `dress-parts.json` | Written by `build_high_priest.py` | Project's own work | Which part uses which texture, the family's parts hidden while it is worn, each level's triangles |

The garments are those of Mishnah Yoma 7:5 (`app/world/garments.js`). What each looks like is read from texts that are not vendored, or imagined: `docs/assets/figure-high-priest.md` says which. The stones' colours, the ephod's pattern and the shade of blue are imagination. Nothing is written on the plate or on the stones.

## The dresses of the Levite, the lay man, the woman and the child (`app/assets/people-levite/`, `people-lay/`, `people-woman/`, `people-child/`, spec 022)

Made for this project in Blender 4.5 by `app/scripts/blender/build_dresses.py` (with the family's own modules), `build_held.py` and `build_far.py`, and packed by `app/scripts/compress-figures.mjs`. Everything starts from the family (above). The bodies of the woman and the child, and the lay man's shins and forearms, are MakeHuman's CC0 base mesh with its own CC0 targets of sex and age, and the colours of the first two come from its CC0 skin `young_lightskinned_female_diffuse.png` (`NOTICE.md`). No other downloaded texture, mesh or animation. Each is loaded the first time someone wears it.

| Files | Source | Licence | What we changed |
| --- | --- | --- | --- |
| `dress-near.glb`, `dress-mid.glb`, `dress-far.glb`, `dress-far.json` | The family's hung tunic (the project's own work); MakeHuman's base mesh and targets for skin; meshes made by the script | Project's own work; CC0 1.0 for the bodies' and limbs' meshes | Mantles made from the hung cloth let out of its girdle, cut along a mantle's edges and folded; the woman's mantle is a rectangle of cloth dropped on her by Blender's cloth solver; tunics cut to length; girdles, tassels, sandals; heads of hair in layers. The far figure is these reduced to about 400 triangles and joined |
| `skin-color.webp`, `skin-normal.webp`, `skin-data.webp` (woman, child) | Baked in Blender (Cycles) from the whole body onto the reduced one | CC0 1.0 (source skin); the bake and the detail are the project's own work | As the family's: the colour made a pale detail map, brows and lashes and the scalp in the third map |
| `limbs-color.webp`, `limbs-normal.webp` (lay man) | As above, from the man's own body and skin | CC0 1.0 (source skin) | In the same tone as the family's skin, so that no line shows at the wrist or the ankle |
| `tunic-color.webp`, `mantle-color.webp` (lay man) | The family's linen and wool maps, painted on by the script | Project's own work | Two stripes down the tunic; four notched bands on the mantle |
| `veil-color.webp`, `veil-normal.webp` (woman) | Procedural wool; folds baked from the fallen cloth | Project's own work | |
| `leather-color.jpg`; `dress-color.jpg` (Levite) | Procedural (numpy) | Project's own work | Plain colours for the leather and the girdles; the wood, the bronze and the strings of the instruments |
| `dress-held.glb` (Levite) | Meshes made by `build_held.py` | Project's own work | A lyre, a larger lyre for the harp, a pair of cymbals. No drawing, photograph or model was traced: the shapes are imagined after the lyres on the coins of the Bar Kokhba revolt |
| `dress-parts.json` | Written by `build_dresses.py` | Project's own work | Which part uses which texture, which parts are drawn on whom, the family's parts hidden, each level's triangles |

That Levites wear an ordinary undyed tunic and mantle, and not linen, is the owner's reading (2026-11-26). The instruments are named in Mishnah Sukkah 5:4 and Tamid 7:3; their shapes are imagination. No text of this project describes the dress of a lay man, a woman or a child: what is drawn follows the scholarly account of the ordinary dress of the period (opinion, never shown as a claim) or is imagined. What each thing rests on: `docs/assets/figure-levite.md`, `figure-lay.md`, `figure-woman.md`, `figure-child.md`. The faces are imagination, like every face.

## Slice masonry, paving and gold-plate maps (`app/assets/masonry/`, `app/assets/props/altar/stone-*`, `app/assets/walls/wall_bay_*.glb`, `wall-ao-*`; spec 006, 2026-10-28)

Made for this project in Blender 4.5 (numpy height fields, no generator, no AI image) by `app/scripts/blender/build_masonry.py` and `build_wall_bay.py`. Two CC0 ambientCG scans, kept at 1K in `app/scripts/blender/sources/` (not shipped), supply the stone's own tone variation and the lime wash's relief: "Travertine 009" (https://ambientcg.com/a/Travertine009) and "Plaster 003" (https://ambientcg.com/a/Plaster003), both downloaded 2026-10-28. Licence, read on https://docs.ambientcg.com/license/ on 2026-10-28: "Creative Commons CC0 1.0 Universal License" ("The Creative Commons CC0 license gives you near limitless freedom to use the materials, models and other assets"). Only luminance variation is taken from them; the colour, the layout and every relief are ours.

| Files | Source | Licence | What it is |
| --- | --- | --- | --- |
| `masonry/front-color.jpg`, `front-normal.jpg`, `front-rough.jpg` (and `-1k` colour) | `build_masonry.py front`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | The Sanctuary front's white ashlar, a 6 m periodic tile: flat margin band 0.08-0.12 m stepping to a pecked boss 0.02-0.04 m proud, courses 0.75-1.15 m, hairline joints. Imagined (dossier `sanctuary-front.white`) |
| `masonry/paving-color.jpg`, `paving-normal.jpg`, `paving-rough.jpg` (and `-1k` colour) | `build_masonry.py paving`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | The court's slabs, a 7.2 m periodic tile. Imagined (dossier `court-paving-and-walls.paving`) |
| `masonry/wall-surface-color.jpg`, `wall-surface-normal.jpg`, `wall-surface-rough.jpg` (and `-1k` colour) | `build_masonry.py wallsurface`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | One limestone tile of 2 m, the pecked face each wall stone takes a patch of |
| `masonry/herodian-color.jpg`, `herodian-normal.jpg`, `herodian-rough.jpg`, `herodian-ao.jpg` | `build_herodian_ashlar.py`; Travertine009 luminance | CC0 1.0 (source scan); the rest is the project's own work | A 6.6 m tile, three courses of 2.2 m, drafted margin and a flat boss 32–58 mm proud. Imagined dressing for the court and enclosure walls (spec 014). Not Josephus's 25 by 8 by 12 cubit stones |
| `masonry/stoa-floor-ao.jpg`, `stoa-floor-ao.json` | `bake_stoa_floor.py` in Blender (Cycles ambient occlusion, 96 samples) | Project's own work | Top-down skylight and contact on the Royal Stoa's floor (1 = open sky). The hall, the columns and the roof it shades are imagination. Not a single hour's sunlight |
| `masonry/plates-color.jpg`, `plates-normal.jpg`, `plates-orm.jpg` | `build_masonry.py plates` | Project's own work | Hammered gold sheet in panels of about a metre with thin seams (R occlusion, G roughness, B metalness). Imagined (dossier `sanctuary-front.goldPlates`) |
| `props/altar/stone-color.jpg`, `stone-normal.jpg`, `stone-rough.jpg` | `build_masonry.py altar`; Plaster003 luminance and displacement | CC0 1.0 (source scan); the rest is the project's own work | The altar's 3 m tile redone: whole unhewn stones, rounded, under an uneven lime wash that fills the joints (Middot 3:4, the stones; the wash's look is imagined). No margin band or boss: nothing dressed with iron |
| `walls/wall_bay_1.glb` to `wall_bay_4.glb`, `wall-ao-1.jpg` to `wall-ao-4.jpg` | `build_wall_bay.py` (seeds 1 to 4) | Project's own work | The wall bays rebuilt to the dossier `masonry-enclosure-wall`: seeded course heights, margin band stepping to a boss, setback, corner chips, base ageing in the vertex colour. Imagined; the walls are not in the sources |

Compressed copies (`masonry/*.ktx2`) follow the section below under the same licences.

## Offline render test (docs/qa/006/pipelines/cycles)
`docs/qa/006/pipelines/cycles/tools/GLTFExporter.js` is three.js r179's `examples/jsm/exporters/GLTFExporter.js`, unmodified, MIT (the same release and licence as `vendor/three/`); it runs only in the render test, is not in `app/` and is never shipped. The stills and the sheet in that folder are renders of this project's own scene and maps (Blender 4.5, Cycles, Nishita sky); no image from elsewhere is used.

## Take E panorama tiles (spec 005, 2026-10-27)

`docs/qa/005/takes/E/pano/random-hour/*.jpg` (18 tiles) and `manifest.json`: screenshots of this project's own scene at the frozen random-hour instant, made by `app/scripts/take-e-pano.js`. Project's own work; no third-party generator, no AI image. Look-test only, not shipped.
