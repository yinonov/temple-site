


import { compileDay } from "./schedule.js";
import { ROUTINES } from "./routines.js";
import { dayKey, dayStart } from "./sky.js";
import { calendarAt } from "./calendar.js";


export const DAILY = ["before-dawn", "before-dawn-festival", "festival-crowd", "barkai", "great-gate", "morning-service", "water-libation", "rosh-hashanah-shofar", "shabbat-bread", "sukkot-circuit", "sukkot-seven-circuits", "first-fruits", "afternoon-service", "afternoon-pesach-eve", "afternoon-pesach-eve-friday", "evening", "night-watch", "water-drawing"];
export const NAME_OF = { "before-dawn-festival": "before-dawn", "afternoon-pesach-eve": "afternoon-service", "afternoon-pesach-eve-friday": "afternoon-service" };
const FESTIVE = ["before-dawn-festival", "festival-crowd", "water-libation", "rosh-hashanah-shofar", "sukkot-circuit", "sukkot-seven-circuits", "first-fruits", "water-drawing"];
export const LEAD = 20000; // ms: set down a little before the start, to see it begin
const VIEW = new Map(ROUTINES.filter((r) => r.view).map((r) => [r.id, r.view]));
const NOON = 12 * 3600000;

function on(key, ids) {
  const from = dayStart(key), to = dayStart(key + 1);
  return compileDay(key).active.filter((r) => ids.includes(r.id) && r.start >= from && r.start < to).sort((a, b) => a.start - b.start)
    .map((r) => ({ id: r.id, name: NAME_OF[r.id] ?? r.id, at: r.start - LEAD, start: r.start, end: r.end, view: VIEW.get(r.id) ?? null }));
}
/** The first day after `key` (within `limit` days) whose calendar at noon passes `test`. */
function nextDay(key, limit, test) {
  for (let k = key + 1; k <= key + limit; k += 1) if (test(calendarAt(dayStart(k) + NOON))) return k;
  return null;
}

/** The moments of the day that instant `t` falls in, in order. */
export const dayMoments = (t) => on(dayKey(t), DAILY);

/**
 * What lies ahead of instant `t`: `shabbat`, the next Shabbat's showbread; `festival`, the first moment of the next festival
 * day that has one of its own (Rosh Hashanah or a pilgrim festival), with that festival's id. Slower than `dayMoments`
 * (it compiles those days), so the page asks for it after the day's list is shown.
 */
export function aheadMoments(t) {
  const key = dayKey(t);
  const sk = nextDay(key, 7, (c) => c.weekday === 6);
  const fk = nextDay(key, 400, (c) => c.pilgrimage || c.festivals.some((f) => f.id === "rosh-hashanah"));
  const shabbat = sk === null ? null : on(sk, ["shabbat-bread"])[0] ?? null;
  const fest = fk === null ? null : on(fk, FESTIVE)[0] ?? null;
  return { shabbat, festival: fest && { ...fest, festival: calendarAt(fest.start).festivals[0]?.id ?? null } };
}
