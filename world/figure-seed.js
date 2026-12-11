// Seeds for people: everything that varies between two figures comes from hash(utcDayNumber, id), never from chance, so every
// visitor at the same moment sees the same people. Body, dress tint and motion variant are derived here; the browser only
// applies them. Colours and builds are imagination (the title screen says so); the garment list itself follows Mishnah Yoma 7:5.

/** A small 32-bit integer hash of a number and a string (FNV-1a over the id, mixed with the day, then avalanched). */
export function hash(day, id) {
  let h = 0x811c9dc5 ^ (Math.trunc(day) >>> 0);
  h = Math.imul(h, 0x01000193) >>> 0;
  for (let i = 0; i < id.length; i += 1) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** hash() as a number in [0, 1), optionally for a named facet of the same person ("height", "sash", ...). */
export const unit = (day, id, facet = "") => hash(day, facet ? `${id}:${facet}` : id) / 4294967296;

/** Ranges of the seeded body (applied to an asset about 1.72 m tall; see contracts/figure-asset.md). */
export const BODY_RANGE = { height: [0.93, 1.07], build: [0.92, 1.1], shoulder: [0.95, 1.06] };
/** Playback variation of every clip: how fast this person moves, within a few percent. */
export const RATE_RANGE = [0.94, 1.06];

const lerp = (a, b, k) => a + (b - a) * k;
/** How far a person's width may differ from their height, as a ratio: beyond a few percent a scaled figure's head is visibly squashed or stretched. */
export const BODY_ASPECT = [0.96, 1.05];
/**
 * The scale a figure is drawn at, [x, y, z]: the seeded height, and a width that stays within BODY_ASPECT of it. The same in
 * x and z, so a head stays round. (Until the family carries its own build shapes, a heavier or slighter person is only this.)
 */
export function bodyScale(body) {
  const w = body.height * Math.min(BODY_ASPECT[1], Math.max(BODY_ASPECT[0], body.build / body.height));
  return [w, body.height, w];
}
const pick = (list, u) => list[Math.min(list.length - 1, Math.floor(u * list.length))];
// Multiplied onto the face and hand maps, which are already warm: these are light, low-saturation tones (the texture carries the colour).
const SKIN = ["#dfbb9a", "#d3a883", "#c89a74", "#bb8c68", "#ad7d59", "#d0a481"]; // olive to brown, weathered: the old photographs of Levantine men, not northern European pink
// Multiplied onto a strand texture: near-black would hide the strands, so the darkest is a dark brown with some lift.
const HAIR = ["#1f1610", "#2a1d14", "#2a1d14", "#3a2a1e", "#4a382a"]; // near black to dark brown; grey comes from hairFacets.grey
const IVORY = ["#f7f2e6", "#f3ecdc", "#faf6ec", "#efe7d4"];
// The priest's sash (avnet) carries its own embroidery in the garment colour map (blue, purple and scarlet wool with white linen: the
// reading of Mishnah Kilayim 9:1 and Rambam; the plain white twined linen of Exodus 39:29 is the other reading), so its tint is white.
const SASH = ["#ffffff"];
// Levites (spec 022, the owner's reading of 2026-11-26): not the priest's linen but the ordinary dress of the period, a tunic and
// a mantle of undyed wool: cream and oatmeal for the tunic, the sheep's own browns and greys for the mantle. The other reading
// (linen for the singers: Josephus, Antiquities 20.216-218; 2 Chronicles 5:12) is recorded in docs/assets/figure-levite.md.
// These multiply the family's cloth maps, which are near white. Colours are imagination.
const LEVITE_TUNIC = ["#e2d9c3", "#d8cdb2", "#cdc1a3", "#ddd4be"], LEVITE_MANTLE = ["#a8916c", "#93795a", "#85735d", "#9c8d76", "#7d6f5f", "#a08462"];
// Ordinary clothes of Roman-period Judea (Judean Desert and Masada finds): wool and linen, undyed or plant-dyed. Undyed cream and
// grey-brown wool, madder red, indigo blue, a muted olive and saffron; never a bright modern hue.
// Lay men (spec 022, pull request 4): the ordinary dress of the period as the scholars give it (Taylor 2018; the Judean Desert and
// Masada textiles): a tunic and a mantle, mostly undyed for men, colour being a mark of wealth and of women's dress. So most of
// these are the wool's and the linen's own colours, with a madder red, an olive and an indigo among them. They multiply cloth
// maps that are near white. Colours are imagination. Seven men in ten wear the mantle; the rest go in the tunic and a girdle.
const LAY_TUNIC = ["#e6dcc2", "#ddd4be", "#d8cba6", "#e2d9c3", "#cfc3a4", "#c2ad82", "#d9cfb8", "#a98a62", "#b9684f", "#7f8a62"];
const LAY_MANTLE = ["#b8a888", "#a39072", "#c9bc9c", "#8f7d66", "#9a8e7c", "#7d6f5f", "#ad9468", "#8a5a48", "#56688a", "#6c7652"];
// Women and children (spec 022, pull request 5). A woman wears a long tunic and a mantle drawn over her head; colour was a mark
// of women's dress (Taylor 2018), so hers are the brighter plant dyes: madder reds, saffron, indigo, greens, a rose and a
// purple, with some undyed cloth among them. A child wears a short tunic. Colours are imagination.
const WOMAN_TUNIC = ["#b5503c", "#d2a441", "#46669c", "#648c52", "#c77b72", "#7c4c80", "#e6dcc2", "#7fa0c0", "#c2683a", "#d8cba6"];
const WOMAN_MANTLE = ["#c9a24a", "#a8483a", "#4f6fa2", "#72925c", "#d9cfb8", "#8c5a86", "#c98a5a", "#b8a888", "#9c3f4a", "#5f8f8a"];
const CHILD_TUNIC = ["#e6dcc2", "#d8cba6", "#c9a24a", "#b9684f", "#7f8a62", "#7fa0c0", "#ddd4be"];
const VILLAGE = ["#e6dcc2", "#d8cba6", "#c2ad82", "#a98a62", "#8e7a66", "#b05a42", "#3f5f8a", "#6f7a52", "#c4a050", "#d9cfb8", "#95563e", "#5a6c8c"], VILLAGE_SASH = ["#e8dcc0", "#4a3a2a", "#a98a62"];

/**
 * Everything seeded about one person on one solar day: body, dress tints (the garment parts of garments.js), and the
 * motion variant (a phase into each loop, a playback rate, and a seed for idle fidgets). `look` is the cast look.
 */
export function figureSeed(day, id, look = "priest", traits = {}) {
  const u = (facet) => unit(day, id, facet);
  const body = {
    height: lerp(...BODY_RANGE.height, u("height")) * (look === "levite" ? 1.02 : 1),
    build: lerp(...BODY_RANGE.build, u("build")),
    shoulder: lerp(...BODY_RANGE.shoulder, u("shoulder")),
    skinTone: pick(SKIN, u("skin")),
  };
  const hair = pick(HAIR, u("hair")), beard = look === "priest" || look === "officer" ? u("beard") < 0.8 : u("beard") < 0.35;
  let garments;
  // A Levite's head is bare: where a cap would be tinted (the far figure, the stand-in) his own hair's colour is used, and his
  // mantle's where a sash would be. `far*` colours are what the far figure draws, as they are.
  if (look === "levite") { const mantle = pick(LEVITE_MANTLE, u("mantle")); garments = { robe: pick(LEVITE_TUNIC, u("robe")), mantle, headwear: hair, sash: mantle, farRobe: mantle, farSash: mantle, farHeadwear: hair }; }
  else if (look === "officer") garments = { robe: pick(IVORY, u("robe")), headwear: pick(IVORY, u("head")), sash: "#ffffff" };
  else if (look === "villager") garments = { robe: pick(VILLAGE, u("robe")), headwear: pick(IVORY, u("head")), sash: pick(VILLAGE_SASH, u("sash")) };
  else garments = { robe: pick(IVORY, u("robe")), headwear: pick(IVORY, u("head")), sash: pick(SASH, u("sash")) };
  const facets = personFacets(day, id, look, traits);
  // A lay man (a grown man of the crowd) wears a dress of his own.
  const lay = look === "villager" && facets.sex === "m" && facets.ageBand !== "child";
  if (lay) {
    const robe = pick(LAY_TUNIC, u("tunic")), mantle = pick(LAY_MANTLE, u("mantle")), wears = u("wears") < 0.7 ? "mantle" : "bare";
    garments = { robe, mantle, headwear: hair, sash: pick(VILLAGE_SASH, u("sash")), farRobe: robe, farSash: wears === "mantle" ? mantle : robe, farHeadwear: hair };
    facets.wears = wears;
  }
  // The high priest (Yoma 7:5: eight garments to the ordinary priest's four): the four more are the breastpiece, ephod, robe and
  // plate. They are a dress of their own (`dress`, scene/figure-family.js DRESS_DIRS, build_high_priest.py) worn over the white
  // tunic he shares with every priest; far off, where no dress is drawn, his robe is tinted blue and his band gold. Colours are
  // imagination. He is always an elder with a full beard.
  let fullBeard = beard;
  if (traits.cls === "high-priest") {
    garments = { robe: "#f3ecdc", headwear: "#f3ecdc", sash: "#ffffff", farRobe: HIGH_PRIEST_FAR.robe, farSash: HIGH_PRIEST_FAR.sash };
    facets.hairFacets = { ...facets.hairFacets, beardLength: 0.9, grey: 0.85 };
    fullBeard = true;
  }
  // A woman and a child of the crowd wear dresses of their own too, each with its wearer's own head, hands and feet.
  const woman = look === "villager" && facets.sex === "f" && facets.ageBand !== "child", child = look === "villager" && facets.ageBand === "child";
  if (woman) {
    const robe = pick(WOMAN_TUNIC, u("tunic")), mantle = pick(WOMAN_MANTLE, u("mantle"));
    garments = { robe, mantle, headwear: mantle, sash: mantle, farRobe: robe, farSash: mantle, farHeadwear: mantle }; // her head is covered by her mantle
  }
  if (child) {
    const robe = pick(CHILD_TUNIC, u("tunic"));
    garments = { robe, headwear: hair, sash: robe, farRobe: robe, farSash: robe, farHeadwear: hair };
  }
  // Women and children (spec 008): smaller, slighter, no beard. Men are untouched, so the pinned outputs of the old cast hold.
  if (facets.sex === "f") { body.height *= 0.93; body.build *= 0.93; }
  if (facets.ageBand === "child") { body.height *= 0.68; body.build *= 0.88; body.shoulder *= 0.9; }
  return {
    id, look, body, hair, beard: fullBeard && facets.sex === "m" && facets.ageBand !== "child", garments,
    ...(traits.cls === "high-priest" ? { dress: "high-priest" } : look === "levite" ? { dress: "levite" } : lay ? { dress: "lay" } : woman ? { dress: "woman" } : child ? { dress: "child" } : {}),
    ...(traits.holds ? { holds: traits.holds } : {}), // a singer's instrument (cast.js)
    ...facets,
    // Which beard is drawn (the family has three: full, close-trimmed, a day's stubble); grey is in hairFacets.
    beardStyle: !(fullBeard && facets.sex === "m" && facets.ageBand !== "child") ? "none" : facets.hairFacets.beardLength < 0.2 ? "stub" : facets.hairFacets.beardLength < 0.5 ? "short" : "full",
    motionVariant: { phase: u("phase"), rate: lerp(...RATE_RANGE, u("rate")), idleSeed: hash(day, `${id}:idle`) % 1000 },
  };
}

// Spec 008: who the person is. Every facet below is a NEW hash key (`id:age`, `id:face0` ...), so the body, tints and motion
// above come out exactly as before (pinned in figure-seed.test.js). Sex and age band come from the cast entry when it says
// (traits), else from the look's ranges; today's whole cast is adult-or-elder men, so the default sex is "m".
export const AGE_BANDS = ["child", "young", "adult", "elder"];
export const FACE_WEIGHTS = 10; // jaw, nose, brow, cheek, ear, eye spacing, lips, age lines, chin, forehead (spec 008 contract)
const AGE_ODDS = { priest: [0, 0.3, 0.5, 0.2], officer: [0, 0, 0.5, 0.5], levite: [0, 0.4, 0.45, 0.15], villager: [0, 0.3, 0.5, 0.2] };

export function personFacets(day, id, look, traits = {}) {
  const u = (facet) => unit(day, id, facet);
  const sex = traits.sex ?? "m";
  let ageBand = traits.ageBand;
  if (!ageBand) {
    const odds = AGE_ODDS[look] ?? AGE_ODDS.villager;
    let acc = 0, k = u("age");
    ageBand = "adult";
    for (let i = 0; i < odds.length; i += 1) { acc += odds[i]; if (k < acc) { ageBand = AGE_BANDS[i]; break; } }
  }
  // The ten keys (figure family contract): 0 chin width, 1 nose bridge, 2 nose width, 3 forehead height, 4 temple, 5 lower lip, 6 head width,
  // 7 head fullness, 8 chin prominence, 9 age lines. Women get a narrower chin, fuller lips and a less prominent chin; children a rounder,
  // wider, fuller head and no age lines. The rest stays each person's own.
  const BIAS = { f: [-0.55, 0, -0.2, 0, 0, 0.5, -0.3, 0.1, -0.4, 0], child: [-0.3, -0.3, -0.2, 0.3, 0, 0.3, 0.45, 0.5, -0.3, -1] };
  // Men of the Mount (from the Matson portraits of old Yemenite and Samaritan men, 1900-1940, and Tissot): a long, strongly bridged
  // aquiline nose, a heavy brow and forehead, a broad lower face; elders deeply lined (crow's feet, forehead), adults a little.
  BIAS.m = [0, -0.5, 0.25, 0.1, 0.15, 0, 0.1, -0.1, 0.2, 0];
  BIAS.elder = [0, 0, 0, 0, 0, 0, 0, -0.15, 0, 0.7];
  BIAS.adult = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.25];
  const bias = [...(sex === "f" ? [BIAS.f] : sex === "m" && ageBand !== "child" ? [BIAS.m] : []), ...(ageBand === "child" ? [BIAS.child] : []),
    ...(ageBand === "elder" ? [BIAS.elder] : ageBand === "adult" ? [BIAS.adult] : [])];
  const face = Array.from({ length: FACE_WEIGHTS }, (_, i) => Math.max(-1, Math.min(1, lerp(-1, 1, u(`face${i}`)) + bias.reduce((a, b) => a + b[i], 0))));
  const grey = ageBand === "elder" ? lerp(0.5, 1, u("grey")) : ageBand === "adult" ? lerp(0, 0.4, u("grey")) : 0;
  return {
    sex, ageBand, face,
    hairFacets: { length: u("hairlen"), curl: u("curl"), grey, beardLength: sex === "m" && ageBand !== "child" ? u("beardlen") : 0 },
  };
}

/**
 * The priest's sash as it reads from across the court: the mean of its embroidery (scarlet, blue and purple wool on white linen)
 * in the garment colour map, which the far figure is tinted by (figure-far.json "tints"). For anything that draws a priest
 * without that texture.
 */
export const PRIEST_SASH_FAR = "#7d2547";

/**
 * The colours of the plain stand-in for a person (scene/kit.js `figure()`), which is on screen only until the figure family
 * has loaded: the same palettes as the figure it stands in for (it once had its own, with a sash of six bright colours for the
 * priests and a blue cap for the Levites, which no figure wears). Day 0: a stand-in does not follow the rotation.
 */
/** The high priest where his dress is not drawn (the far crowd, the stand-in): the blue of the robe, the gold of the ephod's band. */
export const HIGH_PRIEST_FAR = { robe: "#2f5f9a", sash: "#b08a3c" };

export function placeholderLook(who) {
  const s = figureSeed(0, who.id, who.look, { cls: who.cls, sex: who.sex, ageBand: who.ageBand });
  const priestly = who.look === "priest" || who.look === "officer";
  return {
    robe: s.garments.farRobe ?? s.garments.robe, sash: s.garments.farSash ?? (priestly ? PRIEST_SASH_FAR : s.garments.sash), headwear: "turban", headColor: s.garments.farHeadwear ?? s.garments.headwear,
    beard: s.beard ? s.hair : null, skin: s.body.skinTone, scale: s.body.height,
  };
}
