








import { fixedFromDayKey, weekday } from "./calendar.js";
import { hash, figureSeed } from "./figure-seed.js";
import { CAST_BY_ID } from "./cast.js";

export const WATCH_COUNT = 24;
export const FAMILY_COUNT = 7; // a beit av per weekday

export const WATCH_ALIGNMENT = hash(8, "watch-alignment") % WATCH_COUNT;

export const SEED_DAY = 0;

const mod = (a, n) => ((a % n) + n) % n;

const weekOf = (dayKey) => { const f = fixedFromDayKey(dayKey); return Math.floor((f - weekday(f)) / 7); };


export const watchOn = (dayKey) => mod(weekOf(dayKey) + WATCH_ALIGNMENT, WATCH_COUNT);

export const familyOn = (dayKey) => weekday(fixedFromDayKey(dayKey));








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
