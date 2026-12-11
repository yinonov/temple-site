// The ordinary priest's garments, from Mishnah Yoma 7:5: "the ordinary priest serves in four: a tunic, breeches, a
// turban and a sash". What is drawn follows that list (the breeches are under the tunic and not drawn). The colours,
// the cut and the red of the sash are imagination; the title screen says so.
export const PRIEST_GARMENTS = [
  { part: "robe", he: "כתונת", en: "tunic", fact: "yoma-7-5-garments", drawn: true },
  { part: "breeches", he: "מכנסים", en: "breeches", fact: "yoma-7-5-garments", drawn: false },
  { part: "headwear", he: "מצנפת", en: "turban", fact: "yoma-7-5-garments", drawn: true },
  { part: "sash", he: "אבנט", en: "sash", fact: "yoma-7-5-garments", drawn: true },
];

// What a Levite wears and holds (spec 022, pull request 3; assets/people-levite, build_levite.py). No vendored text describes a
// Levite's dress, so each garment says on what it rests instead of naming a fact: `basis: "opinion"` is the scholarly account of
// the ordinary dress of the period (not a source of this project, and never shown as a claim), `basis: "imagined"` is ours.
// The owner chose this reading on 2026-11-26; the other, linen for the singers, is recorded in docs/assets/figure-levite.md.
// The instruments are named by the Mishnah; their shapes are imagined.
export const LEVITE_GARMENTS = [
  { part: "tunic", he: "חלוק", en: "tunic", basis: "opinion", why: "the ordinary tunic of the period, undyed (Taylor 2018; the Judean Desert and Masada textiles)", drawn: true, in: ["dress.tunic"] },
  { part: "mantle", he: "טלית", en: "mantle", basis: "opinion", why: "the ordinary mantle of the period, a rectangle of undyed wool over the left shoulder (Taylor 2018; Yadin)", drawn: true, in: ["dress.mantle"] },
  { part: "sandals", he: "סנדלים", en: "sandals", basis: "opinion", why: "the ordinary sandal of the period (the Masada and Cave of Letters finds); worn only outside the court", drawn: true, in: ["dress.sandals"] },
  { part: "lyre", he: "כינור", en: "lyre", fact: "sukkah-5-4-dance", drawn: true, in: ["held.lyre"] },
  { part: "harp", he: "נבל", en: "harp", fact: "sukkah-5-4-dance", drawn: true, in: ["held.harp"] },
  { part: "cymbal", he: "צלצל", en: "cymbal", fact: "tamid-7-3-song", drawn: true, in: ["held.cymbal"] },
];

// What a lay man wears (spec 022, pull request 4; assets/people-lay, build_lay.py). No vendored text describes it: every row
// rests on the scholarly account of the ordinary dress of the period, which is opinion and is never shown as a claim.
export const LAY_GARMENTS = [
  { part: "tunic", he: "חלוק", en: "tunic", basis: "opinion", why: "the ordinary tunic of the period: to the knee, with two woven stripes from the shoulders to the hem (Taylor 2018; Yadin, the Cave of Letters tunics)", drawn: true, in: ["dress.tunic", "dress.tunic.bare"] },
  { part: "girdle", he: "אזור", en: "girdle", basis: "imagined", why: "a band of cloth round the waist of the man who wears no mantle", drawn: true, in: ["dress.girdle"] },
  { part: "mantle", he: "טלית", en: "mantle", basis: "opinion", why: "the ordinary mantle of the period: a large rectangle of wool with notched bands woven near its corners, and tassels (Yadin, the Cave of Letters mantles; Taylor 2018)", drawn: true, in: ["dress.mantle"] },
  { part: "sandals", he: "סנדלים", en: "sandals", basis: "opinion", why: "the ordinary sandal of the period (the Masada and Cave of Letters finds); worn only outside the court", drawn: true, in: ["dress.sandals"] },
];

// What a woman and a child of the crowd wear (spec 022, pull request 5; assets/people-woman and people-child, build_kin.py). No
// vendored text describes either: the rows rest on the scholarly account of the period's dress (opinion) or are imagined.
export const WOMAN_GARMENTS = [
  { part: "tunic", he: "חלוק", en: "tunic", basis: "opinion", why: "a woman's tunic reached the ankle and was often dyed (Taylor 2018; the Judean Desert textiles)", drawn: true, in: ["garment.robe"] },
  { part: "mantle", he: "רדיד", en: "mantle", basis: "opinion", why: "a woman's mantle, drawn over her head when she went out so that her hair was covered (one cloth: over the head and down to below the knee) (Taylor 2018; the custom Mishnah Ketubot 7:6 assumes, which is not vendored)", drawn: true, in: ["dress.mantle"] },
  { part: "sandals", he: "סנדלים", en: "sandals", basis: "opinion", why: "the ordinary sandal of the period; worn only outside the court", drawn: true, in: ["dress.sandals"] },
];
export const CHILD_GARMENTS = [
  { part: "tunic", he: "חלוק", en: "tunic", basis: "imagined", why: "a child's short tunic, the lay man's without its stripes", drawn: true, in: ["dress.tunic"] },
  { part: "sandals", he: "סנדלים", en: "sandals", basis: "imagined", why: "as the grown man's; worn only outside the court", drawn: true, in: ["dress.sandals"] },
];

// The High Priest's garments, from the same mishnah: "the High Priest serves in eight garments ... the High Priest adds to
// them the breastpiece, the ephod, the robe and the plate". `in` names the meshes each is drawn in: the tunic is the family's
// own (assets/people), the rest are the parts of his dress (assets/people-high-priest, build_high_priest.py). The sash is under
// the robe and is not drawn. What each looks like is read from texts that are not vendored, or imagined:
// docs/assets/figure-high-priest.md. Nothing is written on the plate.
export const HIGH_PRIEST_GARMENTS = [
  { part: "tunic", he: "כתונת", en: "tunic", fact: "yoma-7-5-garments", drawn: true, in: ["garment.robe"] },
  { part: "breeches", he: "מכנסים", en: "breeches", fact: "yoma-7-5-garments", drawn: false },
  { part: "turban", he: "מצנפת", en: "turban", fact: "yoma-7-5-garments", drawn: true, in: ["dress.turban"] },
  { part: "sash", he: "אבנט", en: "sash", fact: "yoma-7-5-garments", drawn: false },
  { part: "breastpiece", he: "חשן", en: "breastpiece", fact: "yoma-7-5-high-priest-eight", drawn: true, in: ["dress.cloth", "dress.stones"] },
  { part: "ephod", he: "אפוד", en: "ephod", fact: "yoma-7-5-high-priest-eight", drawn: true, in: ["dress.cloth", "dress.gold", "dress.stones"] },
  { part: "robe", he: "מעיל", en: "robe", fact: "yoma-7-5-high-priest-eight", drawn: true, in: ["dress.cloth", "dress.gold"] },
  { part: "plate", he: "ציץ", en: "plate", fact: "yoma-7-5-high-priest-eight", drawn: true, in: ["dress.gold", "dress.turban"] },
];
