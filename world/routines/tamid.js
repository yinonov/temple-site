










import { PLACES, RAMP, route, routeLength } from "../places.js";
import { DOOR_OUT } from "../beit-hamoked.js";


const WALK = 1.15 * 60;
const say = (he, gloss, facts) => ({ he, gloss, facts });

const kept = (cal) => !cal.festivals.some((f) => f.id === "yom-kippur");

export const highDay = (cal) => cal.weekday === 6 || cal.pilgrimage;
const plainDay = (cal) => !highDay(cal);


export const NINE = Array.from({ length: 9 }, (_, i) => `t${i}`), LEADER = "t9", UP = "t10";

export const LOADS = ["head-leg", "arms", "rump-leg", "breast-neck", "flanks", "inwards", "flour", "cakes", "wine"];






function walk(who, at, from, stops, sourced, days) {
  const steps = [], when = [];
  let t = at, here = from;
  for (const [place, dur, { till, via, ...opt } = {}] of stops) {

    if (via) {
      t += Math.hypot(via[0] - here[0], via[1] - here[1]) / WALK; here = via;
      steps.push({ who, at: t, dur: 0, place: via, pose: "stand", sourced, ...(days ? { days } : {}), ...opt, hidden: false, straight: true });
    }
    const to = Array.isArray(place) ? place : PLACES[place].at;
    if (here) t += routeLength(opt.straight ? [here, to] : route(here, to)) / WALK;
    when.push(t);
    const stay = till === undefined ? dur : Math.max(0, till - t);
    steps.push({ who, at: t, dur: stay, place, pose: "stand", sourced, ...(days ? { days } : {}), ...opt });
    t += stay; here = to;
  }
  return { steps, when, end: t };
}


const STALL = PLACES.lambs.at, WATER = [-33.1, -89.9], EDGE = [-27.6, -90.3], GONE = PLACES.lambsGone.at;

const before = ([x, z]) => [x + 1.3, z];

const GATE = 12;
const START = [-30.5, -91.2], BY_STALL = [-59.5, -92.55];
const fetched = walk(LEADER, 0, null, [[START, 0.7, { enter: "hearthSide", face: DOOR_OUT }], [BY_STALL, 0.3, { face: STALL }]], "tamid-3-3-lamb");

const BESIDE = [-31.75, -91.0];
const arrive = walk(LEADER, fetched.end, BY_STALL, [[BESIDE, 0]]).end, DRINK = arrive + 0.35, LEAVE = DRINK + 3.3;
const led = walk(LEADER, fetched.end, BY_STALL, [
  [BESIDE, 0, { till: LEAVE, face: WATER, item: "rope", pose: "lead" }],
  [before(EDGE), 0, { till: GATE + 0.2, face: [-60, -90.3], item: "rope", pose: "lead" }],
], "tamid-3-5-lead");
const lamb = walk("lamb", fetched.end - 0.7 - 0.01, null, [
  [STALL, 0, { till: fetched.end - 0.03, enter: "lambs", face: DOOR_OUT }], [[-57.9, -92.7], 0, { straight: true }],
  [WATER, 0, { till: LEAVE, face: [-20, -89.9] }], [EDGE, 0, { till: GATE + 0.22, exit: "lambsGone", face: [-20, -90.3] }],
], "tamid-3-5-lead");


const ABOUT = [
  { at: [-31.98, -89.9], item: "cup", pose: "carry", sourced: "tamid-3-4-cup" },
  { at: [-32.9, -91.45], item: "torch", pose: "torch", sourced: "tamid-3-4-torches" }, { at: [-34.4, -91.2], item: "torch", pose: "torch", sourced: "tamid-3-4-torches" },
  { at: [-33.4, -90.75], face: [-33.35, -89.9], sourced: "tamid-3-4-torches" },
  ...[[-35.3, -90.9], [-35.7, -89.7], [-35.2, -88.5], [-34.1, -87.7], [-35.5, -92.0]].map((at) => ({ at, sourced: "tamid-3-5-lead" })),
];
const FOLLOW = NINE.map((_, i) => [-29.6 - Math.floor(i / 2) * 1.15, i % 2 ? -91.1 : -89.5]);

const RINSE_DOOR = [-31.8, -92.7], RINSE_IN = [-31.8, -94.6], inRinse = (i) => [-33.4 + (i % 4) * 0.95, -95.3 - Math.floor(i / 4) * 0.7];
const about = NINE.flatMap((who, i) => {
  const { at, sourced, ...held } = ABOUT[i];
  return walk(who, 0, null, [
    [at, LEAVE + 0.25 + i * 0.03, { enter: "hearthSide", face: WATER, ...held }],
    [FOLLOW[i], 0, { till: GATE + 0.4, face: [-20, -90.3], ...held }],

    [RINSE_DOOR, 0, held], [inRinse(i), 0, { via: RINSE_IN, till: 21.5, straight: true, hidden: true, ...held }],
  ], sourced).steps;
});
export const TAMID_LAMB = {
  id: "tamid-lamb",

  view: { eye: [-30.8, -87.2], look: [-33.4, -90.2] },
  anchor: { at: "sunrise", min: -17 },
  days: kept,
  note: "tamid-3-3-lamb",
  steps: [
    { who: "memuneh", at: 0, dur: 11, place: [-29.0, -88.4], pose: "point", face: DOOR_OUT, sourced: "tamid-3-3-lamb" },
    { who: "memuneh", at: 0.15, dur: 0.5, say: say("צאו והביאו טלה מלשכת הטלאים", { he: "צאו והביאו כבש מלשכת הכבשים", en: "Go out and bring a lamb from the Chamber of the Lambs" }, ["tamid-3-3-lamb"]), sourced: "tamid-3-3-lamb" },
    { who: "memuneh", at: 11.3, dur: 26, place: [-26.1, -86.9], pose: "stand", face: [-31, -88.6], sourced: "imagined" },

    { who: { group: "p", from: 12, count: 4 }, at: 0, dur: 35, place: "courtSouth", pose: "stand", wander: 4, sourced: "imagined" },
    ...fetched.steps, ...led.steps, ...lamb.steps, ...about,
    ...walk(LEADER, led.end + 0.12, before(EDGE), [[RINSE_DOOR, 0], [inRinse(9), 0, { via: RINSE_IN, till: 21.5, straight: true, hidden: true }]], "imagined").steps,
    { who: "lamb", at: DRINK, dur: 3, pose: "drink", sourced: "tamid-3-4-cup" },
    { who: "t0", at: DRINK - 0.15, dur: 3.25, pose: "kneel", sourced: "tamid-3-4-cup" },
    { who: "t3", at: DRINK + 0.2, dur: 2.7, pose: "examine", sourced: "tamid-3-4-torches" },
    { who: "lamb", at: GATE + 0.24, dur: 0.02, place: "lambsGone", straight: true, fade: true, exit: "lambsGone", sourced: "imagined" },
  ].map((s) => (s.hidden || s.sourced === "imagined" ? { ...s, idle: true } : s)), // it ends when they have gone in
};


const ROW = (i) => [-26.5 - i, -88.3], ROW_UNTIL = 3.4;
const FOOT = [-15.6, -31.1];

export const LAID = LOADS.map((item, i) => {
  const x = i % 2 ? -15.9 : -17.6, z = RAMP.zFoot - 8.2 + Math.floor(i / 2) * 1.7;
  return { item, at: [x, z], from: [x + 0.7, z + 0.1] };
});

const GAZIT_DOOR = [0.6, -24.3], GAZIT_IN = [0.6, -21.7], inGazit = (i) => [-2.6 + (i % 5) * 1.5, -21.7 + Math.floor(i / 5)];

export const DOWN = [], RISE = [];

const nudge = ([x, z]) => [x + 0.02, z];
const carried = NINE.flatMap((who, i) => {
  const { at: face, from } = LAID[i], hold = { item: LOADS[i], pose: "carry" };
  const w = walk(who, i * 0.09, inRinse(i), [
    [RINSE_DOOR, 0, { via: RINSE_IN, ...hold, straight: true }], [ROW(i), 0, { ...hold, face: [ROW(i)[0], -60], till: ROW_UNTIL + i * 0.065 }],
    [FOOT, 0, hold], [from, 0.05, { ...hold, straight: true, face }], [nudge(from), 0.1, { straight: true, face }],
    [FOOT, 0, { straight: true }], [GAZIT_DOOR, 0], [inGazit(i), 0, { via: GAZIT_IN, till: 73 + i * 0.05, straight: true, hidden: true }],
  ], "tamid-4-3-row");
  DOWN.push(w.when[4]);
  return [...w.steps, { who, at: w.when[3], dur: 0.15, pose: "set", sourced: "tamid-4-3-ramp" }];
});

const ROWS = [4, 3, 2, 1, 0];
const salt = walk(LEADER, 0.9, inRinse(9), [
  [RINSE_DOOR, 0, { via: RINSE_IN, item: "salt", straight: true }], [ROW(9), 0, { item: "salt", face: [ROW(9)[0], -60], till: ROW_UNTIL + 0.8 }],
  [FOOT, 0, { item: "salt", till: Math.max(...DOWN) + 0.15, face: [-16.7, -40] }],
  ...ROWS.map((r) => [[-16.7, LAID[r * 2].at[1] + 0.6], 0.13, { item: "salt", straight: true, face: [-16.7, -60], pose: "salt" }]),
  [FOOT, 0, { item: "salt", straight: true }], [GAZIT_DOOR, 0], [inGazit(9), 0, { via: GAZIT_IN, till: 97, straight: true, hidden: true, exit: "hearthSide" }],
], "tamid-4-3-ramp");

export const SALTED = ROWS.map((_, r) => salt.when[3 + ROWS.indexOf(r)] + 0.06);
const TO_SHEMA = salt.when[8];
export const TAMID_RAMP = {
  id: "tamid-ramp",
  anchor: { at: "sunrise", min: 5 },
  days: kept,
  note: "tamid-4-3-ramp",
  steps: [
    ...carried, ...salt.steps.slice(0, -1), { ...salt.steps.at(-1), idle: true },
    { who: "memuneh", at: TO_SHEMA, dur: 1.4, place: [-3.4, -25.4], pose: "point", face: GAZIT_DOOR, sourced: "tamid-5-1-bless" },
    { who: "memuneh", at: TO_SHEMA + 0.2, dur: 0.6, say: say("ברכו ברכה אחת", { he: "אמרו ברכה אחת", en: "Say one blessing" }, ["tamid-5-1-bless"]), sourced: "tamid-5-1-bless" },
  ].map((s) => (s.hidden ? { ...s, idle: true } : s)), // the hour in the chamber does not keep the routine running
};



export const FIRE = [-11.4, -56.1], HAND = [-12.5, -55.2], PYRE = [-10.2, -58.4];

export const HORN = [-21.3, -51.0], POURER = [-20.75, -51.55], DEPUTY = [-19.4, -51.75];

export const FAT_TABLES = [[-20.8, -41.4], [-20.8, -44.4]];
export const BEN_ARZA = [1.2, -58.5];
const wayUp = [-12.3, -44], top = [-13, -51.9], wayDown = [-10.2, -31.1], AFTER = (i) => [-7.6 + (i % 4) * 1.35, -33.5 - Math.floor(i / 4) * 1.4];
const END = 25.5;
const load = (i) => ({ item: LOADS[i], pose: "carry", straight: true });

function goUp(i, last, days) {
  const { at: face, from } = LAID[i], hold = load(i);
  const w = walk(`t${i}`, 0.1 * i, inGazit(i), [
    [GAZIT_DOOR, 0, { via: GAZIT_IN, straight: true }], [FOOT, 0, { till: 0.72 + i * 0.36 }], [from, 0.05, { straight: true, face }], [nudge(from), 0.08, { ...hold, face }], [wayUp, 0, hold], ...last,
  ], "tamid-5-2-up", days);
  RISE[i] = w.when[3];
  return { ...w, steps: [...w.steps, { who: `t${i}`, at: w.when[2], dur: 0.15, pose: "set", sourced: "tamid-5-2-up", ...(days ? { days } : {}) }] };
}
const rest = (i) => [AFTER(i), 0, { till: END, face: [-13.8, -52], exit: "hearthSide" }], bare = { straight: true };
const parts = NINE.slice(0, 8).map((_, i) => goUp(i, [[HAND, 0.05, { ...load(i), face: FIRE }], [nudge(HAND), 0.03, { ...bare, face: FIRE }], [[-10.2, -51.6], 0, bare], [wayDown, 0, bare], rest(i)]));

export const GIVEN = parts.map((w) => w.when[6]), THROWN = GIVEN.map((g) => g + 0.1);

export const TRUMPETS = Math.max(...THROWN) + 1.2, POUR = TRUMPETS + 1.7, WAVE = POUR + 0.1, SONG = POUR + 0.2;

export const WINE_GIVEN = POUR - 0.3;
const wine = [
  goUp(8, [[top, 0, load(8)], [POURER, 0, { ...load(8), face: HORN, till: POUR + 1.4 }], [top, 0, load(8)], [wayDown, 0, load(8)], rest(8)], plainDay),
  goUp(8, [[top, 0, load(8)], [[-19.9, -52.35], 0, { ...load(8), face: POURER, till: WINE_GIVEN }], [[-19.88, -52.35], 0, { ...bare, face: HORN, till: POUR + 1.4 }], [top, 0, bare], [wayDown, 0, bare], rest(8)], highDay),
];

const thrower = (who, days) => GIVEN.flatMap((g, k) => [
  { who, at: g, dur: 0.1, item: LOADS[k], pose: "carry", days, sourced: "tamid-7-3-limbs" }, { who, at: THROWN[k] - 0.015, dur: 0.07, pose: "throw", days, sourced: "tamid-7-3-limbs" },
]);
const blowers = ["p13", "p14"].flatMap((who, i) => {
  const [x, z] = FAT_TABLES[0], corner = [-21.6, -31.0], horn = { item: "trumpet" };
  return [...walk(who, 1.5, PLACES.courtSouth.at, [
    [corner, 0, horn], [[x + 0.1 + i * 0.95, z + 1.3], 0, { ...horn, straight: true, face: [-20, -30], till: TRUMPETS + 0.7 }],
    [corner, 0, { ...horn, straight: true }], [[BEN_ARZA[0], BEN_ARZA[1] + (i ? 1.05 : -1.05)], 0, { ...horn, face: [-13.75, -58.5], till: SONG + 18.1 }],
  ], "tamid-7-3-trumpets").steps, { who, at: TRUMPETS, dur: 0.075, pose: "trumpet", sourced: "tamid-7-3-trumpets" }];
});
export const TAMID_ALTAR = {
  id: "tamid-altar",

  view: { eye: [-23.2, -31.8], look: [-18.4, -45] },

  pull: { min: 8, score: 80 },
  anchor: { at: "sunrise", min: 78 },
  days: kept,
  note: "tamid-7-3-limbs",
  steps: [
    ...parts.flatMap((w) => w.steps), ...wine.flatMap((w) => w.steps),
    ...walk(UP, 0.05, null, [[FIRE, 0, { till: Math.max(...THROWN) + 0.4, enter: "rampFoot", face: PYRE }], [top, 0, bare], [wayDown, 0, bare], rest(9)], "tamid-5-2-up", plainDay).steps,
    ...thrower(UP, plainDay), ...thrower("hp", highDay),

    ...walk("sg", 1.2, null, [[DEPUTY, 0, { till: POUR + 1.4, enter: "nicanor", item: "cloths", face: [-13.8, -58.5] }], [top, 0, { ...bare, item: "cloths" }], ["priestsCourt", 14, { exit: "nicanor" }]], "tamid-7-3-wine", plainDay).steps,
    { who: "sg", at: WAVE, dur: 0.3, pose: "wave", sourced: "tamid-7-3-wine" },
    { who: "t8", at: POUR, dur: 0.8, pose: "pour", days: plainDay, sourced: "tamid-7-3-wine" }, { who: "hp", at: POUR, dur: 0.8, pose: "pour", days: highDay, sourced: "tamid-7-3-wine" },
    ...blowers, { who: "p13", at: TRUMPETS, dur: 0.3, sound: "trumpet", say: say("תקעו והריעו ותקעו", { he: "תקיעה, תרועה, תקיעה", en: "A long blast, a trill, a long blast" }, ["tamid-7-3-trumpets"]), sourced: "tamid-7-3-trumpets" },
  ],
};
