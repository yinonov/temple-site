










/** Metres to the cubit. Six handbreadths, as the sources count them. */
export const CUBIT = 0.6;
/** Metres to the handbreadth (a tefach). `CUBIT / 6`. */
export const HANDBREADTH = 0.1;



const mm = (metres) => Math.round(metres * 1000) / 1000;

/** A count of cubits, in metres. */
export const cubits = (n) => mm(n * CUBIT);
/** A count of handbreadths, in metres. */
export const hands = (n) => mm(n * HANDBREADTH);
/** A computed length in metres, rounded to the millimetre: sums of derived sizes must not carry float dust. */
export const metres = (n) => mm(n);

/** The value of an anchor citation the owner has not yet supplied. `check:app` refuses it. */
export const ANCHOR_UNSET = "UNSET — owner to supply";

/**
 * The declared standard, as the visitor reads it in the reconstruction view. The sentence is generated from this object
 * in both languages; it never restates a number by hand.
 */
export const STANDARD = {
  authority: {
    name: "The Temple Institute",
    nameHe: "מכון המקדש",
    what: "the Mishnah's Middot and Rambam as that institute reads them",
    whatHe: "מסכת מידות והרמב\"ם כפי שמכון המקדש קורא אותם",
  },
  value: { cubit: CUBIT, handbreadth: HANDBREADTH, source: "anchor" },





  anchor: {
    object: "its published height for the lampstand",
    stated: hands(18),
    measured: 1.8,
    source: { cite: "The Temple Institute, \"The Vessels\" (illustrated tour), templeinstitute.org: \"The Menorah was eighteen handbreadths high (about 1.80 meters)\"", retrieved: "2026-10-23" },
  },
  anchorSize: hands(18),
  tolerance: 0.05,
};

/** The standard as one sentence, in the visitor's language. */
export function standardSentence(lang = "en") {
  const a = STANDARD.authority;
  if (lang === "he") {
    return `המידות כאן לפי ${a.nameHe}: אמה = ${CUBIT} מ׳, טפח = ${HANDBREADTH} מ׳ — העוגן הוא הגובה שהם מפרסמים למנורה, ${STANDARD.anchorSize} מ׳ ל־18 טפחים.`;
  }
  return `Measurements here follow ${a.name} (${a.nameHe}): a cubit is ${CUBIT} m and a handbreadth ${HANDBREADTH} m — anchored to the height they publish for the lampstand, ${STANDARD.anchorSize} m for its 18 handbreadths.`;
}
