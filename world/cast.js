


const many = (prefix, n, look, extra = {}) => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, look, ...extra }));





export const CAST = [
  { id: "officer", look: "officer", cls: "officer", rotation: "permanent", post: "gates", role: "officer of the Temple Mount", home: "nicanor", away: false },
  { id: "memuneh", look: "officer", cls: "officer", rotation: "permanent", post: "memuneh", role: "the appointed one (superintendent)", home: "priestsCourt" },

  ...many("p", 16, "priest", { cls: "priest", rotation: "watch", role: "priest", home: "hearth" }).map((c, i) => (i >= 14 ? { ...c, ageBand: "elder", role: "elder of the father's house" } : c)),
  ...many("q", 8, "priest", { cls: "priest", rotation: "watch", incoming: true, role: "priest of the incoming watch", away: true }), // arrives on Shabbat
  ...many("w", 21, "levite", { cls: "levite", role: "Levite watchman", away: true }),
  { id: "lg", look: "levite", cls: "levite", role: "the Levite who sleeps outside the Chamber of the Hearth (Middot 1:9)", away: true },


  ...many("s", 8, "levite", { cls: "levite", role: "Levite singer", away: true }).map((c, i) => ({ ...c, holds: ["cymbal", "harp", "harp", "lyre", "lyre", "lyre", "lyre", "lyre"][i] })),
  ...many("g", 160, "villager", { cls: "israelite", role: "pilgrim", away: true }),
  ...many("f", 96, "priest", { cls: "priest", rotation: "festival", role: "priest of the festival watches", away: true }), // on the pilgrim festivals, in the court
  ...many("b", 16, "villager", { cls: "israelite", role: "bringer of first fruits", away: true }), // on Shavuot
  ...many("v", 160, "villager", { cls: "israelite", role: "visitor of an ordinary day", away: true }), // the day-crowd routine (imagined numbers)
  { id: "tp", look: "priest", cls: "priest", rotation: "watch", role: "priest who sounds the trumpet on the south-west corner (War 4.582)", away: true }, // at the coming in and going out of Shabbat
  ...many("y", 20, "priest", { cls: "priest", rotation: "watch", role: "priest at the altar on an ordinary day", away: true }), // the day-crowd routine (imagined numbers)

  { id: "hp", look: "priest", cls: "high-priest", rotation: "permanent", post: "high-priest", sex: "m", ageBand: "elder", role: "the high priest", away: true },
  { id: "sg", look: "officer", cls: "officer", rotation: "permanent", post: "segan", sex: "m", ageBand: "adult", role: "the deputy of the High Priest (segan, Tamid 7:3)", away: true },
  ...many("wm", 24, "villager", { cls: "woman", sex: "f", role: "woman of the Women's Court", away: true }),
  ...many("ch", 16, "villager", { cls: "child", ageBand: "child", role: "child with a family", away: true }),
  ...many("mc", 6, "villager", { cls: "trader", role: "money changer (from 25 Adar, Shekalim 1:3)", away: true }),
  ...many("ds", 6, "villager", { cls: "trader", role: "dove seller", away: true }),
  ...many("gt", 10, "villager", { cls: "israelite", role: "Gentile visitor at the soreg", away: true }),
  ...many("pt", 8, "villager", { cls: "porter", role: "porter", away: true }),

  ...many("ps", 72, "villager", { cls: "israelite", role: "passer-by below the Mount", away: true, passer: true }),
  ...many("pw", 24, "villager", { cls: "woman", sex: "f", role: "woman passing below the Mount", away: true, passer: true }),
  ...many("t", 11, "priest", { cls: "priest", rotation: "watch", role: "priest who won a part in the daily offering (Tamid 3:1, 5:2)", away: true }),
  { id: "lamb", look: "lamb", cls: "animal", role: "the lamb of the daily offering", away: true },
  { id: "ox", look: "ox", cls: "animal", role: "the ox before the first fruits", away: true },
];
export const CAST_BY_ID = new Map(CAST.map((c) => [c.id, c]));


export function who(spec) {
  if (typeof spec === "string") return [spec];
  if (Array.isArray(spec)) return spec;
  return Array.from({ length: spec.count }, (_, i) => `${spec.group}${(spec.from ?? 0) + i}`);
}
