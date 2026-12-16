






import { dayKey } from "./sky.js";
import { hash } from "./schedule.js";
import { F } from "./places.js";
import { COURTYARD } from "../scene/courtyard.js";
import { groundY } from "../story/ground.js";
import { WEST_STREET } from "./mount.js";
import { SILOAM } from "./siloam.js";
import { BETHESDA } from "./north.js";
import { UPPER_MARKET } from "./city-plan.js";

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const seedOf = (id) => Math.floor(hash("emitter", id) * 1e6);
const WINTER = new Set([8, 9, 10, 11, 12, 13]);

/**
 * The wind at the visitor's height: calm at night and dawn, rising through the afternoon, rougher in winter; each day has its
 * own temper. (Moved here from soundscape.js so that the cloth and the wind's sound agree.)
 */
export function windLevel(world, y = 0) {
  const { time, calendar: cal } = world;
  const day = time.part === "day";
  const hourly = day ? 0.22 + 0.3 * clamp((time.hour - 3) / 6) - 0.12 * clamp((2 - time.hour) / 2) : 0.18;
  return clamp(hourly * (WINTER.has(cal.month) ? 1.35 : 1) * (0.75 + 0.5 * hash(dayKey(world.t), "wind")) * (y > 10 ? 1.25 : 1));
}

/** What `activeWhen` reads: the sky and calendar at an instant (never the wall clock). */
export function contextOf(world, y = 0) {
  const { env, time, calendar: cal } = world;
  return { dawn: env.dawn, sunDeg: env.sun, lit: sstep(0.2, 2.4, env.sun), day: time.part === "day", hour: time.hour, month: cal.month, holy: cal.holy, hush: env.hush === 1, embers: env.embers, wind: windLevel(world, y) };
}


const lampLit = (c) => 1 - sstep(0.6, 0.9, c.dawn);

const birdsOn = (c) => sstep(0.15, 0.45, c.dawn) * (c.day ? 1 - 0.7 * sstep(0.4, 3, c.hour) : 1);

const trading = (c) => (c.day && !c.holy ? sstep(0.3, 1.2, c.hour) * (1 - 0.35 * sstep(5, 6.5, c.hour) * (1 - sstep(8, 9.5, c.hour))) * (1 - sstep(10.5, 11.8, c.hour)) : 0);

const dustOn = (c) => c.lit * (1 - 0.7 * sstep(20, 60, c.sunDeg));

const lamps = COURTYARD.dressing.filter((d) => d.prop === "lamp-stand");
const banners = COURTYARD.dressing.filter((d) => d.prop === "banner");
const flameAt = ([x, z]) => [x, F + 1.66, z]; // the top of a lamp stand's bowl (1.6 m, build_dressing.py)

/** @type {Array<{ id: string, kind: "sound" | "flame" | "smoke" | "dust" | "bird", at: number[], seed: number, activeWhen: (c: object) => number, voice?: string, gain?: number, refDistance?: number, rolloff?: number }>} */
export const EMITTERS = [
  ...lamps.flatMap((d, i) => [
    { id: `lamp-flame-${i + 1}`, kind: "flame", at: flameAt(d.at), seed: seedOf(`lamp-flame-${i + 1}`), activeWhen: lampLit },
    { id: `lamp-smoke-${i + 1}`, kind: "smoke", at: flameAt(d.at), seed: seedOf(`lamp-smoke-${i + 1}`), activeWhen: lampLit },
  ]),

  { id: "dust-shaft", kind: "dust", at: [-10, F + 3.75, -45], seed: seedOf("dust-shaft"), activeWhen: dustOn },

  { id: "dawn-flock", kind: "bird", at: [-20, F + 27.5, -50], seed: seedOf("dawn-flock"), activeWhen: birdsOn },

  { id: "laver-water", kind: "sound", voice: "water", at: [-28.125, F + 0.95, -45], seed: seedOf("laver-water"), gain: 0.55, refDistance: 2.5, rolloff: 1.5, activeWhen: () => 1 },
  ...banners.map((d, i) => ({ id: `cloth-wind-${i + 1}`, kind: "sound", voice: "cloth", at: [d.at[0], F + 2.6, d.at[1]], seed: seedOf(`cloth-wind-${i + 1}`), gain: 0.5, refDistance: 3, rolloff: 1.3, activeWhen: (c) => clamp(c.wind * 2.2) })),
  { id: "birds-sw", kind: "sound", voice: "birds", at: [-41.875, F + 11.25, -27.5], seed: seedOf("birds-sw"), gain: 0.5, refDistance: 6, rolloff: 1.1, activeWhen: birdsOn },
  { id: "birds-se", kind: "sound", voice: "birds", at: [0.625, F + 11.25, -21.25], seed: seedOf("birds-se"), gain: 0.5, refDistance: 6, rolloff: 1.1, activeWhen: birdsOn },


  { id: "siloam-water", kind: "sound", voice: "pool", at: [(SILOAM.x0 + SILOAM.x1) / 2, SILOAM.water + 0.5, SILOAM.z0 + 4], seed: seedOf("siloam-water"), gain: 0.9, refDistance: 10, rolloff: 1, activeWhen: () => 1 },
  { id: "bethesda-water", kind: "sound", voice: "pool", at: [(BETHESDA.south.x0 + BETHESDA.south.x1) / 2, BETHESDA.waterSouth + 0.5, (BETHESDA.south.z0 + BETHESDA.south.z1) / 2], seed: seedOf("bethesda-water"), gain: 0.6, refDistance: 10, rolloff: 1, activeWhen: () => 1 },


  { id: "pens-flock", kind: "sound", voice: "flock", at: [-40, groundY(-40, -318) + 1.2, -318], seed: seedOf("pens-flock"), gain: 0.8, refDistance: 8, rolloff: 1, activeWhen: (c) => (c.day ? 1 : 0.2) },

  { id: "west-street", kind: "sound", voice: "market", at: [WEST_STREET.x0 + 5, WEST_STREET.y + 1.6, 40], seed: seedOf("west-street"), gain: 0.7, refDistance: 12, rolloff: 1, activeWhen: trading },
  { id: "upper-market", kind: "sound", voice: "market", at: [(UPPER_MARKET.x0 + UPPER_MARKET.x1) / 2, groundY((UPPER_MARKET.x0 + UPPER_MARKET.x1) / 2, (UPPER_MARKET.z0 + UPPER_MARKET.z1) / 2) + 1.6, (UPPER_MARKET.z0 + UPPER_MARKET.z1) / 2], seed: seedOf("upper-market"), gain: 0.9, refDistance: 18, rolloff: 1, activeWhen: trading },
];



export const WORK_POSES = new Set(["rake", "carry", "trim", "push", "wash"]);
export const PRAYER_POSES = new Set(["raise", "bow"]);
export const DYNAMIC_SLOTS = 2;
export const DYNAMIC = {
  work: { voice: "work", gain: 0.6, refDistance: 3, rolloff: 1.4, seedBase: seedOf("work") },
  murmur: { voice: "murmur", gain: 0.5, refDistance: 3, rolloff: 1.2, seedBase: seedOf("murmur") },
};
