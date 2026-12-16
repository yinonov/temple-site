



import { dayKey, solarDay, atHour } from "./sky.js";
import { compileDay, hash } from "./schedule.js";
import { CAST_BY_ID } from "./cast.js";
import { zoneOf, LAMP_STANDS, ALTAR } from "./places.js";
import { BEAT, SECTION, REST } from "./song.js";
import { EMITTERS, DYNAMIC, DYNAMIC_SLOTS, WORK_POSES, PRAYER_POSES, contextOf, windLevel } from "./emitters.js";
import { SPACES, spaceOf, occlusion } from "./acoustics.js";
import { MOUNT } from "./mount.js";

const MIN = 60000;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const near = (d, ref) => clamp(ref / Math.max(ref, d)); // 1 within `ref` metres, then falling off as 1/d
const dist = (a, me) => Math.hypot(a[0] - me.x, a[2] - me.z);
const ear = (me) => [me.x, me.y ?? 1.6, me.z];
/** Inside the Mount's walls. No one walks there shod: "he may not enter the Temple Mount with his staff or his shoes" (Berakhot 9:5). */
const onMount = ([x, , z]) => x > MOUNT.west && x < MOUNT.east && z > MOUNT.north && z < MOUNT.south;



const PENS = [[-40, -13, -318], [-12, -13, -322]]; // outside the north wall of Herod's oblong (world/mount.js), on the ground there (story/ground.js)
const DOVES = [[-60, 12, 199], [60, 12, 199], [113, 12, -40], [-153, 12, 40]]; // the Royal Stoa's north row, the east and west porticoes
const ROOF = [[-50, 46, -40], [-36, 50, -54], [-46, 44, -58]]; // over the Sanctuary, never over the Holy of Holies
const OLIVES = [[640, 40, -120], [610, 36, 90]]; // the ridge's near slope (story/ground.js)
export const CITY = [-420, 20, 160];
export const SITES = [...PENS, ...DOVES, ...ROOF, ...OLIVES, CITY];

/** Months of the Hebrew year when the swifts are here (Adar to Tammuz) and when the crickets sing (Iyar to Tishrei). */
const SWIFTS = new Set([12, 13, 1, 2, 3, 4]);
const CRICKETS = new Set([2, 3, 4, 5, 6, 7]);

/**
 * When the animals are still: through the morning offering and the afternoon one (an hour before to well after), all
 * morning on Shabbat and festival days, from midday on the eve of Pesach, and on Yom Kippur. No call is ever timed to
 * the slaughter.
 */
export function animalsStill(t, cal) {
  if (cal.festivals.some((f) => f.id === "yom-kippur")) return true;
  const key = dayKey(t), day = solarDay(key);
  if (cal.month === 1 && cal.day === 14 && t >= atHour(day, 5)) return true;

  const active = compileDay(key).active.filter((r) => r.start >= day.dawn - 3 * 3600000 && r.start < day.sunset);
  const morning = active.find((r) => r.id === "morning-service")?.start ?? day.sunrise;
  const festive = cal.holy || cal.festivals.length > 0;
  if (t >= day.dawn && t < (festive ? atHour(day, 6) : morning + 110 * MIN)) return true;
  const afternoon = active.find((r) => r.id.startsWith("afternoon"))?.start;
  return afternoon !== undefined && t >= afternoon - 75 * MIN && t < afternoon + 40 * MIN;
}

/**
 * The calls of animals, birds and the city, as data. Each has sites, a slot length in seconds and a chance per slot
 * and site; `ground` marks beasts (never heard from the court); `when` says whether it can be heard at all; `ref` is
 * how near (metres) it is at full level.
 */
export const CALLS = [
  { id: "bleat", ground: true, sites: PENS, every: 9, chance: 0.3, level: 0.55, ref: 25, when: (c) => !c.still && !c.hush },

  { id: "low", ground: true, sites: "ox", every: 12, chance: 0.35, level: 0.8, ref: 10, when: () => true },
  { id: "coo", sites: DOVES, every: 7, chance: 0.25, level: 0.5, ref: 18, when: (c) => c.day && c.hour > 0.3 && c.hour < 11.5 },
  { id: "swift", sites: ROOF, every: 5, chance: 0.45, level: 0.45, ref: 30, when: (c) => c.day && SWIFTS.has(c.month) && (c.hour < 2.5 || c.hour > 9) },
  { id: "jackal", sites: OLIVES, every: 80, chance: 0.3, level: 0.5, ref: 400, when: (c) => !c.day && (c.hour < 3.5 || c.hour > 8.5) },
  { id: "hammer", sites: [CITY], every: 3, chance: 0.3, level: 0.4, ref: 420, when: (c) => c.day && !c.holy && c.hour > 0.5 && c.hour < 10.5 },

  { id: "chirp", sites: DOVES, every: 6, chance: 0.3, level: 0.4, ref: 15, when: (c) => c.day && c.hour > 0.2 && (c.hour < 5 || c.hour > 8) },

  { id: "donkey", ground: true, sites: [CITY], every: 45, chance: 0.35, level: 0.5, ref: 420, when: (c) => c.day && !c.holy && c.hour > 0.5 && c.hour < 11 },
];

function context(world, t) {
  const { time, calendar: cal } = world;
  return { day: time.part === "day", hour: time.hour, month: cal.month, holy: cal.holy, hush: world.env.hush === 1, still: animalsStill(t, cal) };
}

const human = (id) => { const look = CAST_BY_ID.get(id)?.look; return look && look !== "ox"; };

/**
 * The beds at an instant: continuous sounds with a place and a level, in fixed slots (wind, city, crickets, three
 * fires, three crowd voices, three walkers). `me` is the listener ({x, y, z}).
 */
export function soundscapeAt(world, me) {
  const { env, calendar: cal, time, people } = world;
  const day = time.part === "day";

  const space = spaceOf(me.x, me.y ?? 1.6, me.z), room = SPACES[space], at = ear(me);

  const wind = windLevel(world, me.y) * room.wind;

  const city = day && !cal.holy ? 0.16 * env.dawn : 0;
  const crickets = !day && CRICKETS.has(cal.month) ? 0.14 : 0;



  const fires = [{ pos: [ALTAR.x, ALTAR.top + 1, ALTAR.z], level: env.embers }];
  const officer = people.officer;
  if (officer?.visible && world.routines.some((r) => r.id === "officer-rounds")) fires.push({ pos: [officer.pos[0], officer.pos[1] + 2, officer.pos[2]], level: 0.35 });
  if (world.festive.lit) {
    const lamp = LAMP_STANDS.map(([x, z]) => [x, 22, z]).sort((a, b) => dist(a, me) - dist(b, me))[0];
    fires.push({ pos: lamp, level: 1.4 });
  }
  const fire = fires.map((f) => ({ pos: f.pos, level: clamp(f.level * near(dist(f.pos, me), 6)), occ: occlusion(at, f.pos) }));



  const cells = new Map();
  let present = 0;
  const walkers = [];
  for (const p of Object.values(people)) {
    if (!p.visible || !human(p.id)) continue;
    if (!CAST_BY_ID.get(p.id).passer) present += 1; // the Mount's own crowd; passers below it are the city's
    const d = dist(p.pos, me);
    if (p.moving && d < 18) walkers.push({ id: p.id, pos: p.pos, d });
    if (d > 70) continue;
    const k = `${Math.floor(p.pos[0] / 14)},${Math.floor(p.pos[2] / 14)}`;
    const c = cells.get(k) ?? { n: 0, x: 0, y: 0, z: 0 };
    c.n += 1; c.x += p.pos[0]; c.y += p.pos[1]; c.z += p.pos[2];
    cells.set(k, c);
  }
  const talk = env.hush === 1 ? 0.35 : 1;
  const crowd = [...cells.values()]
    .map((c) => { const pos = [c.x / c.n, c.y / c.n + 1.6, c.z / c.n]; return { pos, n: c.n, level: clamp(talk * 0.22 * c.n ** 0.6 * near(dist(pos, me), 8)) }; })
    .sort((a, b) => b.level - a.level)
    .slice(0, 3)
    .map((c) => ({ ...c, occ: occlusion(at, c.pos) }));

  const steps = walkers.sort((a, b) => a.d - b.d).slice(0, 3)
    .map((w) => ({ pos: w.pos, level: clamp(0.5 * near(w.d, 2)), bare: onMount(w.pos), occ: occlusion(at, [w.pos[0], w.pos[1] + 0.2, w.pos[2]]) }));


  const throng = clamp(talk * 0.3 * (present / 170) ** 1.3 * (space === "hall" || space === "chamber" ? 0.45 : onMount(at) ? 1 : 0.6));
  const total = crowd.reduce((s, c) => s + c.level, 0);
  return {
    space: { name: space, ...room },
    own: onMount(at) ? "bare" : "step",
    wind: { level: wind, bright: day ? 0.6 + 0.4 * env.dawn : 0.4 },
    city: { pos: CITY, level: city, occ: occlusion(at, CITY) },
    crickets: { level: crickets },
    fire,
    crowd,
    throng: { level: throng },
    steps,
    song: musicNow(world, me),
    summary: {
      song: musicNow(world, me), space,
      wind: +wind.toFixed(3), city: +city.toFixed(3), crickets, fire: +Math.max(...fire.map((f) => f.level)).toFixed(3), fires: fire.length,
      crowd: +total.toFixed(3), throng: +throng.toFixed(3), present, walkers: steps.length, still: animalsStill(world.t, cal),
    },
  };
}


/**
 * The positioned sound sources at an instant, as { id, voice, at, seed, refDistance, rolloff, level } with `level` 0 to 1
 * for the sound being on at all (not for distance: the listener's panners attenuate by `refDistance` and `rolloff`, see
 * emitters.js). Fixed ones come from the data; people at work and at prayer are heard where they stand, the nearest two of each
 * (`at` is null in a slot nobody fills, with level 0). Pure: the same world and listener give the same list.
 */
export function emittersAt(world, me, { radius = Infinity } = {}) {
  const c = contextOf(world, me.y), at = ear(me);
  const hear = (p) => !p || !Number.isFinite(radius) || Math.hypot(p[0] - me.x, p[2] - me.z) <= radius;

  const beasts = animalsStill(world.t, world.calendar) || c.hush ? 0 : 1;
  const out = EMITTERS.filter((e) => e.kind === "sound").map((e) => {
    const level = hear(e.at) ? +(e.gain * clamp(e.activeWhen(c)) * (e.voice === "flock" ? beasts : 1)).toFixed(3) : 0;
    return { id: e.id, voice: e.voice, at: e.at, seed: e.seed, refDistance: e.refDistance, rolloff: e.rolloff, level, occ: level > 0 ? occlusion(at, e.at) : 0 };
  });
  const people = Object.values(world.people).filter((p) => p.visible && human(p.id));
  const reach = Number.isFinite(radius) ? Math.min(45, radius) : 45;
  for (const [kind, poses] of [["work", WORK_POSES], ["murmur", PRAYER_POSES]]) {
    const def = DYNAMIC[kind];
    const nearest = people.filter((p) => poses.has(p.pose)).map((p) => ({ p, d: dist(p.pos, me) })).filter((x) => x.d < reach)
      .sort((a, b) => a.d - b.d || (a.p.id < b.p.id ? -1 : 1)).slice(0, DYNAMIC_SLOTS);
    for (let i = 0; i < DYNAMIC_SLOTS; i += 1) {
      const n = nearest[i];
      const p = n ? [n.p.pos[0], n.p.pos[1] + 1.2, n.p.pos[2]] : null;
      out.push({ id: `${kind}-${i + 1}`, voice: def.voice, at: p, seed: def.seedBase + i, refDistance: def.refDistance, rolloff: def.rolloff, level: n ? def.gain : 0, occ: p ? occlusion(at, p) : 0 });
    }
  }
  return out;
}






const MODE = [0, 1, 4, 5, 7, 8, 10]; // semitones above the tonic: the "Phrygian dominant" colour
const TONIC = 146.83; // D3
const pitch = (d, up = 0) => TONIC * 2 ** ((12 * Math.floor(d / 7) + MODE[((d % 7) + 7) % 7] + 12 * up) / 12);

/** The song windows of a day: [from, to) of every routine step that sings, except around the eve of Pesach. */
const windowCache = new Map();
export function songWindows(key) {
  if (!windowCache.has(key)) windowCache.set(key, computeWindows(key));
  return windowCache.get(key);
}
function computeWindows(key) {
  return compileDay(key).sounds
    .filter((s) => s.id === "song" && s.dur >= 10000 && !s.routine.startsWith("afternoon-pesach-eve")) // no music around the Pesach offering
    .map((s) => ({ from: s.t, to: s.t + s.dur, who: s.who, routine: s.routine }));
}

/** One section of the song: the tune of `beats` beats, as { beat, len, d } (d = scale degree from the tonic). */
function tune(beats, r) {
  const notes = [];
  let d = [0, 2, 4][Math.floor(r(0) * 3)], beat = 0, i = 1;
  while (beat < beats - 8) {
    const len = [1, 1, 2, 2, 3][Math.floor(r(i++) * 5)];
    notes.push({ beat, len, d });
    const bias = d > 4 ? -1 : d < -1 ? 1 : 0;
    d = Math.max(-3, Math.min(7, d + [-3, -2, -1, -1, 1, 1, 2][Math.floor(r(i++) * 7)] + bias));
    beat += len;
  }
  notes.push({ beat, len: 2, d: 1 }, { beat: beat + 2, len: 2, d: 0 }, { beat: beat + 4, len: beats - beat - 4, d: 0 }); // the last note ends where the rest begins
  return notes;
}

/** Whether the Levites are singing now, and how loudly it reaches the visitor (0 when they are not). */
function musicNow(world, me) {
  const w = songWindows(dayKey(world.t)).find((x) => x.from <= world.t && world.t < x.to);
  if (!w) return 0;
  const singers = Object.values(world.people).filter((p) => p.visible && /^s\d/.test(p.id));
  if (!singers.length) return 0;
  return +clamp(0.9 * near(Math.hypot(singers[0].pos[0] - me.x, singers[0].pos[2] - me.z), 14)).toFixed(3);
}

/** Notes of the song that start in (a, b], each with its voice, pitch, length and where it comes from. */
export function musicBetween(a, b, world, me) {
  if (!(b > a) || b - a > 10000) return [];
  const key = dayKey(b), out = [];
  const windows = songWindows(key).filter((w) => w.to > a && w.from <= b);
  if (!windows.length) return out; // most of the day: nothing to do
  const singers = Object.values(world.people).filter((p) => p.visible && /^s\d/.test(p.id));
  if (!singers.length) return out;
  const pos = [0, 1, 2].map((k) => singers.reduce((s, p) => s + p.pos[k], 0) / singers.length);
  pos[1] += 1.6;
  const level = clamp(0.9 * near(dist(pos, me), 14));
  if (level < 0.02) return out;
  const occ = occlusion(ear(me), pos);
  const CYCLE = (SECTION + REST) * BEAT;
  for (const w of windows) {
    for (let k = Math.max(0, Math.floor((a - w.from) / CYCLE)); w.from + k * CYCLE <= b; k += 1) {
      const start = w.from + k * CYCLE;
      const beats = Math.min(SECTION, Math.floor((w.to - start) / BEAT) - 1);
      if (beats < 6) continue;
      const r = (n) => hash(key, "song", w.from, k, n);
      const emit = (beat, voice, d, up, len, gain) => {
        const t = start + beat * BEAT;
        if (t > a && t <= b && t < w.to) out.push({ t, voice, freq: +pitch(d, up).toFixed(2), dur: +(len * BEAT / 1000).toFixed(2), level: +(level * gain).toFixed(3), pos, occ });
      };
      for (const n of tune(beats, (j) => r(j))) emit(n.beat, "choir", n.d, 0, n.len, 1);

      for (let beat = 0; beat < beats - 2; beat += 2) emit(beat, "kinnor", [0, 2, 4, 7][Math.floor(r(100 + beat) * 4)], 1, 2, 0.55);
      for (let beat = 0; beat < beats - 2; beat += 8) emit(beat, "nevel", beat % 16 ? 4 : 0, -1, 8, 0.8);
    }
  }
  return out.sort((x, y) => x.t - y.t);
}

/** Calls that start in (a, b], each with where it comes from and how loud it is for `me`. */
export function callsBetween(a, b, world, me) {
  if (!(b > a) || b - a > 10000) return [];
  const ctx = context(world, b);
  const out = [];
  for (const call of CALLS) {
    if (!call.when(ctx)) continue;
    const sites = call.sites === "ox" ? (world.people.ox?.visible ? [[world.people.ox.pos[0], world.people.ox.pos[1] + 1.2, world.people.ox.pos[2]]] : []) : call.sites;
    const span = call.every * 1000;
    for (let slot = Math.floor(a / span); slot * span <= b; slot += 1) {
      sites.forEach((pos, s) => {
        if (hash(call.id, slot, s) >= call.chance) return;
        const t = slot * span + hash(call.id, slot, s, "t") * span;
        if (t <= a || t > b) return;
        if (call.ground && zoneOf(pos[0], pos[2]) === "court") return; // no beast is ever heard in the court
        const level = clamp(call.level * near(dist(pos, me), call.ref));
        if (level > 0.02) out.push({ t, id: call.id, pos, level: +level.toFixed(3), occ: occlusion(ear(me), pos) });
      });
    }
  }
  return out.sort((x, y) => x.t - y.t);
}
