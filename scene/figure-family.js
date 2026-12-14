



/** The directory under app/assets of the family that is drawn: the whole-bodied priest of spec 022 (build_priest.py). */
export const FAMILY_DIR = "people";
/** The directory whose motions.glb and motions.json the family plays (author_motions.py bakes them on the family's own joints). */
export const MOTIONS_DIR = "people";
/**
 * Dresses that are loaded the first time someone wears one, each a directory under app/assets with dress-near.glb, dress-mid.glb,
 * dress-parts.json and its textures: parts on the family's own bones, worn over the family's body (build_high_priest.py,
 * build_levite.py). A dress may also bring dress-held.glb: things its wearer holds.
 */
/** The dresses that have a far figure of their own (dress-far.glb, build_far.py); anyone else far off is the family's far figure, tinted. */
export const DRESS_FAR = ["levite", "lay", "woman", "child"];
export const DRESS_DIRS = { "high-priest": "people-high-priest", levite: "people-levite", lay: "people-lay", woman: "people-woman", child: "people-child" };
