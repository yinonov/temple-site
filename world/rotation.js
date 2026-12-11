// Who stands where on which day (spec 008, US4). Pure functions of the day number and the cast entry: no clock, no chance, no
// state. The priestly service ran in 24 weekly watches (Mishnah Taanit 4:2), each watch in families (beit av), one family per
// day; on the pilgrim festivals all the watches served together (Mishnah Sukkah 5:6-7); a few officers held permanent posts
// (Mishnah Shekalim 5:1-2). The cast keeps one slot per place at the altar; this module says WHICH person fills a slot today,
// so the number of people never changes with the day, only who they are.
//
// IMAGINED: which watch served in which real week cannot be recovered from the sources, so the alignment below is a seeded
// constant (declared once, in app/content/facts.json, as imagined). The officers named in Shekalim 5:1 are the officers of one
// period; commentators place them at different times.
import { fixedFromDayKey, weekday } from "./calendar.js";
import { hash, figureSeed } from "./figure-seed.js";
import { CAST_BY_ID } from "./cast.js";

export const WATCH_COUNT = 24;
export const FAMILY_COUNT = 7; // a beit av per weekday
/** Seeded alignment of the 24-watch cycle to real weeks (imagined, fixed forever: changing it would change who everyone is). */
export const WATCH_ALIGNMENT = hash(8, "watch-alignment") % WATCH_COUNT;
/** The day a recurring person is seeded on: fixed, so a priest has the same face every time his family serves. */
export const SEED_DAY = 0;

const mod = (a, n) => ((a % n) + n) % n;
/** Weeks run Sunday to Shabbat; the watch changes at the end of Shabbat (imagined to the day, the sources say only "on Shabbat"). */
const weekOf = (dayKey) => { const f = fixedFromDayKey(dayKey); return Math.floor((f - weekday(f)) / 7); };

/** Which of the 24 watches serves on this day (0-23). */
export const watchOn = (dayKey) => mod(weekOf(dayKey) + WATCH_ALIGNMENT, WATCH_COUNT);
/** Which family of the watch serves on this day (0-6; the weekday). */
export const familyOn = (dayKey) => weekday(fixedFromDayKey(dayKey));

/**
 * Who a cast entry is on a day: { watch, beitAv, seedDay, seedId }. Feed (seedDay, seedId, look, traits) to figureSeed.
 * - "watch" slots: the watch and family serving that day (the incoming slots: the next day's, i.e. next week's watch on Shabbat).
 * - "festival" slots: priests of all the watches, the same each festival (watch spread across the 24).
 * - "permanent" posts: the same officer every day.
 * - everyone else (pilgrims, visitors, Levites, traders): new each day, keyed on the day, as before.
 */
export function identityOf(entry, dayKey) {
  switch (entry.rotation) {
    case "watch": {
      const d = entry.incoming ? dayKey + 1 : dayKey;
      const watch = watchOn(d), beitAv = familyOn(d);
      return { watch, beitAv, seedDay: SEED_DAY, seedId: `w${watch}f${beitAv}:${entry.id}` };
    }
    case "festival": {
      const n = Number(entry.id.replace(/\D/g, "")) || 0;
      const watch = n % WATCH_COUNT, beitAv = Math.floor(n / WATCH_COUNT) % FAMILY_COUNT;
      return { watch, beitAv, seedDay: SEED_DAY, seedId: `w${watch}f${beitAv}:${entry.id}` };
    }
    case "permanent":
      return { watch: null, beitAv: null, seedDay: SEED_DAY, seedId: entry.id };
    default:
      return { watch: null, beitAv: null, seedDay: dayKey, seedId: entry.id };
  }
}

/**
 * The seeded person for a cast id on a day, rotation-true: officers are the same every day, priests are the watch and family
 * that serve that day, everyone else is new each day. The scene calls this in place of figureSeed(dayKey, id, look).
 */
export function personSeed(id, dayKey, look) {
  const entry = CAST_BY_ID.get(id);
  if (!entry) return figureSeed(dayKey, id, look);
  const who = identityOf(entry, dayKey);
  const traits = {};
  if (entry.sex) traits.sex = entry.sex;
  if (entry.ageBand) traits.ageBand = entry.ageBand;
  if (entry.cls === "high-priest") traits.cls = entry.cls;
  if (entry.holds) traits.holds = entry.holds;
  return figureSeed(who.seedDay, who.seedId, look, traits);
}
