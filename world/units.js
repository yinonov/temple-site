











export const CUBIT = 0.6;

export const HANDBREADTH = 0.1;



const mm = (metres) => Math.round(metres * 1000) / 1000;


export const cubits = (n) => mm(n * CUBIT);

export const hands = (n) => mm(n * HANDBREADTH);

export const metres = (n) => mm(n);


export const ANCHOR_UNSET = "UNSET — owner to supply";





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


export function standardSentence(lang = "en") {
  const a = STANDARD.authority;
  if (lang === "he") {
    return `המידות כאן לפי ${a.nameHe}: אמה = ${CUBIT} מ׳, טפח = ${HANDBREADTH} מ׳ — העוגן הוא הגובה שהם מפרסמים למנורה, ${STANDARD.anchorSize} מ׳ ל־18 טפחים.`;
  }
  return `Measurements here follow ${a.name} (${a.nameHe}): a cubit is ${CUBIT} m and a handbreadth ${HANDBREADTH} m — anchored to the height they publish for the lampstand, ${STANDARD.anchorSize} m for its 18 handbreadths.`;
}
