


import { compileDay } from "./schedule.js";
import { ROUTINES } from "./routines.js";
import { dayKey, dayStart } from "./sky.js";
import { calendarAt } from "./calendar.js";
import { STOPS, ACTS } from "./stops.js";


export const DAILY = ["before-dawn", "before-dawn-festival", "festival-crowd", "barkai", "tamid-lamb", "great-gate", "morning-service", "tamid-altar", "water-libation", "rosh-hashanah-shofar", "shabbat-bread", "sukkot-circuit", "sukkot-seven-circuits", "first-fruits", "afternoon-service", "afternoon-pesach-eve", "afternoon-pesach-eve-friday", "evening", "night-watch", "water-drawing"];
export const NAME_OF = { "before-dawn-festival": "before-dawn", "afternoon-pesach-eve": "afternoon-service", "afternoon-pesach-eve-friday": "afternoon-service" };
const FESTIVE = ["before-dawn-festival", "festival-crowd", "water-libation", "rosh-hashanah-shofar", "sukkot-circuit", "sukkot-seven-circuits", "first-fruits", "water-drawing"];

export const LEAD = 20000;
const VIEW = new Map(ROUTINES.filter((r) => r.view).map((r) => [r.id, r.view]));
const NOON = 12 * 3600000;

function on(key, ids) {
  const from = dayStart(key), to = dayStart(key + 1);
  const { active } = compileDay(key);
  return active.filter((r) => ids.includes(r.id) && r.start >= from && r.start < to).sort((a, b) => a.start - b.start).map((r) => {
    const s = STOPS[r.id], of = s && (s.of ? active.find((a) => a.id === s.of && dayKey(a.start) === key) : r);
    return { id: r.id, name: NAME_OF[r.id] ?? r.id, at: of ? of.start + s.min * 60000 : r.start - LEAD, start: r.start, end: r.end, view: of ? s : VIEW.get(r.id) ?? null, act: of && s.of ? s.id : null };
  });
}

export function nextAct(id, t) {
  const n = ACTS[ACTS.findIndex((a) => a.id === id) + 1], r = n && on(dayKey(t), [n.of])[0];
  return r ? { act: n.id, at: r.start + n.min * 60000, view: n, start: r.start } : null;
}

export const offerAfter = (id) => ACTS.find((a) => a.id === id)?.offer ?? Infinity;

function nextDay(key, limit, test) {
  for (let k = key + 1; k <= key + limit; k += 1) if (test(calendarAt(dayStart(k) + NOON))) return k;
  return null;
}


export const dayMoments = (t) => on(dayKey(t), DAILY);






export function aheadMoments(t) {
  const key = dayKey(t);
  const sk = nextDay(key, 7, (c) => c.weekday === 6);
  const fk = nextDay(key, 400, (c) => c.pilgrimage || c.festivals.some((f) => f.id === "rosh-hashanah"));
  const shabbat = sk === null ? null : on(sk, ["shabbat-bread"])[0] ?? null;
  const fest = fk === null ? null : on(fk, FESTIVE)[0] ?? null;
  return { shabbat, festival: fest && { ...fest, festival: calendarAt(fest.start).festivals[0]?.id ?? null } };
}
