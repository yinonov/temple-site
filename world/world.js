// The world at an instant: the sky, the calendar, everyone on the Mount, what is said and heard, and what is going
// on. This is the only thing the scene, the sound and the page read. It is a pure function of the instant.
import { sunPosition, solarDay, dayKey, seasonalTime } from "./sky.js";
import { calendarAt } from "./calendar.js";
import { CAST } from "./cast.js";
import { compileDay, personAt } from "./schedule.js";
import { ROUTINES } from "./routines.js";

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sstep = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

/** Lighting inputs derived from the real sun: `dawn` 0 (night) to 1 (full day), the sun's altitude and azimuth. */
export function lightAt(t) {
  const { altitude, azimuth } = sunPosition(t);
  return { dawn: sstep(-18, 8, altitude), sun: altitude, azimuth };
}

/** Whether the great gate stands open, from the day's marks (opened at sunrise, shut at sunset). */
function gateAt(t, day) {
  let open = 0;
  for (const m of day.marks) {
    if (m.t > t) break;
    if (m.name === "gateOpen") open = clamp((t - m.t) / 8000);
    if (m.name === "gateClose") open = 1 - clamp((t - m.t) / 8000);
  }
  return open;
}

/**
 * The world at instant `t`. With `{ eye: { x, z }, radius }` the same world is returned and `people` keeps full
 * records only for those within `radius` metres of the eye (ground distance). Everyone included matches the full
 * evaluation. The frame loop asks for the full world, so who is on the Mount does not depend on where one visitor stands.
 */
export function worldAt(t, query) {
  const world = worldFull(t);
  const radius = query?.radius;
  const eye = query?.eye;
  if (!eye || !Number.isFinite(radius)) return world;
  const people = {}, r2 = radius * radius;
  for (const [id, p] of Object.entries(world.people)) {
    const dx = p.pos[0] - eye.x, dz = p.pos[2] - eye.z;
    if (dx * dx + dz * dz <= r2) people[id] = p;
  }
  return { ...world, people };
}

function worldFull(t) {
  const key = dayKey(t);
  const day = compileDay(key);
  const sun = solarDay(key);
  const light = lightAt(t);
  const calendar = calendarAt(t);
  const people = {};
  for (const c of CAST) people[c.id] = personAt(c.id, t);
  const routines = day.active.filter((r) => r.start <= t && t < r.end);
  // The fire flares when the ashes have just been cleared.
  const cleared = day.sounds.find((s) => s.id === "embers" && s.t <= t && t - s.t < 600000);
  const wheel = day.sounds.some((s) => s.id === "wheel" && s.t <= t && t - s.t < 6000) ? 1 : 0;
  // When the great gate last opened (its sound is what carries to Jericho).
  const opened = day.marks.filter((m) => m.name === "gateOpen" && m.t <= t).at(-1)?.t ?? null;
  return {
    t,
    gateOpenedAt: opened,
    sun,
    light,
    time: seasonalTime(t),
    calendar,
    people,
    routines,
    // What the festivals change in the scene: willows at the altar on Sukkot, the lamp stands up from its second day
    // and lit on the nights of the water-drawing, Chanukah lamps at night.
    festive: {
      willows: calendar.festivals.some((f) => f.id === "sukkot"),
      stands: calendar.month === 7 && calendar.day >= 16 && calendar.day <= 21,
      lit: routines.some((r) => r.id === "water-drawing"),
      chanukah: routines.some((r) => r.id === "chanukah-day") && light.dawn < 0.55,
    },
    env: { dawn: light.dawn, sun: light.sun, azimuth: light.azimuth, embers: cleared ? 1 : 0.55, wheel, gate: gateAt(t, day), reach: 0, smell: 0, hush: light.dawn < 0.3 || calendar.festivals.some((f) => f.id === "yom-kippur") ? 1 : 0.3, zoom: 1 },
  };
}

/** Sounds that start in (a, b]. */
export function soundsBetween(a, b) {
  const out = new Map();
  for (const key of new Set([dayKey(a), dayKey(b)])) for (const s of compileDay(key).sounds) if (s.t > a && s.t <= b) out.set(`${s.t}:${s.id}:${s.who}`, s);
  return [...out.values()];
}

// Where a visitor can be set down when nothing running has a view of its own: places from which the court or the
// Mount can be seen. Each is { eye: [x, z], look: [x, z] }.
const VANTAGES = [
  { eye: [-2.5, -30], look: [-13.75, -50] }, // the court's south, toward the altar
  { eye: [2, -85], look: [-20, -70] }, // the court's north, west of the gatehouse, toward the porch
  { eye: [42, -45], look: [50, -58.5] }, // the women's court from the south west, toward where people gather
  { eye: [42, -72], look: [50, -58.5] }, // the women's court from the north
  { eye: [0, 62.5], look: [0, 87.5] }, // the outer court, south
  { eye: [50, 75], look: [0, 87.5] }, // the outer court, south east
  { eye: [90, 25], look: [118.75, 25] }, // the outer court, east
  { eye: [-90, 37.5], look: [-118.75, 37.5] }, // the outer court, west
];
const yawOf = ([ex, ez], [lx, lz]) => Math.atan2(-(lx - ex), -(lz - ez));

/** How much life a vantage looks at: people within 4-35 m and 40 degrees of where it faces (moving ones count more). */
function lifeFrom(v, people) {
  const yaw = yawOf(v.eye, v.look);
  let n = 0;
  for (const p of Object.values(people)) {
    if (!p.visible) continue;
    const dx = p.pos[0] - v.eye[0], dz = p.pos[2] - v.eye[1], d = Math.hypot(dx, dz);
    if (d < 4 || d > 35) continue;
    const off = Math.atan2(Math.sin(Math.atan2(-dx, -dz) - yaw), Math.cos(Math.atan2(-dx, -dz) - yaw));
    if (Math.abs(off) < 0.7) n += p.moving ? 1.5 : 1;
  }
  return n;
}

/** How many different kinds of work are being done within 15 m of a vantage's eye (spec 008: arrive where the court is busiest). */
function varietyAt(v, people) {
  const kinds = new Set();
  for (const p of Object.values(people)) if (p.visible && p.kind && Math.hypot(p.pos[0] - v.eye[0], p.pos[2] - v.eye[1]) <= 15) kinds.add(p.kind);
  return kinds.size;
}
const VARIETY_WEIGHT = 8;

/**
 * Where to set down a visitor arriving at t: facing the most recently begun routine that has a view, or else the
 * vantage that looks at the most life right now. A pure function of the instant, so everyone arrives at the same view.
 */
export function arrivalAt(t) {
  const w = worldAt(t);
  const running = w.routines.filter((r) => ROUTINES.find((x) => x.id === r.id)?.view).sort((a, b) => b.start - a.start);
  // What is going on has a bonus (it is what the visitor came for), but not over a crowd it cannot see.
  const options = VANTAGES.map((v) => ({ v, score: lifeFrom(v, w.people) + VARIETY_WEIGHT * varietyAt(v, w.people) }));
  // Every running routine with a view is a candidate, the most recent first (so ties go to the newest).
  for (const r of running) { const v = ROUTINES.find((x) => x.id === r.id).view; options.push({ v, score: lifeFrom(v, w.people) + 3 + VARIETY_WEIGHT * varietyAt(v, w.people) }); }
  const view = options.reduce((best, c) => (c.score > best.score ? c : best)).v;
  const [ex, ez] = view.eye;
  return { x: ex, z: ez, yaw: yawOf(view.eye, view.look) };
}
