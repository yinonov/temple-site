// The Chamber of the Hearth (בית המוקד): its plan. No three.js; the scene (`scene/beit-hamoked.js`), the collision and
// the routes (`places.js`) all read the rectangles from here, so the walls a visitor sees are the walls that stop them.
//
// What the Mishnah gives (Middot 1:5–9, Tamid 1:1): third of the north gates; a dome, and a large house; ringed with
// ledges of stone where the elders slept; four chambers like alcoves open to a hall, two in the holy and two in the
// profane, with the ends of flagstones marking the line; two gates, one to the hel and one to the court; a place a cubit
// by a cubit with a marble slab, a ring and the chain of the keys; a way down, lamp-lit, to the immersion room.
// What it does not give: any size but the slab's cubit. Every other number here is ours, and DIMENSIONS says so.
//
// Frame: metres, x east, z south, like the layout. The footprint is `layout.json` `beit-hamoked`.
import { CHAMBER_BY_ID } from "./chambers.js";
import { cubits, metres } from "./units.js";

const C = CHAMBER_BY_ID.get("beit-hamoked");
const [X0, X1, Z0, Z1] = C.rect;

export const WALL = cubits(1); // outer walls
export const SCREEN = cubits(0.5); // the walls between the alcoves and the hall, and between two alcoves
export const BAY = cubits(5); // an alcove's width, east to west
export const ROOM_OPEN = cubits(3); // an alcove's opening to the hall
export const DOOR = { w: cubits(C.door.widthCubits), h: cubits(C.door.heightCubits) };
export const HEIGHT = cubits(16); // wall top above the floor: a cubit over the north colonnade's parapet, which stops at the hall's end walls
export const ROOF = cubits(1); // the flat roof the drum stands on
export const DRUM = cubits(4); // tall enough that a walker in the court sees the dome's shoulder over the cornice, not only its crown
/** How far the hall stands south of the chambers beside it: its thirteen cubits against their seven. Its ends show this much to the court. */
export const PROUD = cubits(6);
export const DOME_INNER = cubits(5.5);
export const DOME_OUTER = cubits(6);
export const LEDGE = { lower: { d: cubits(2), h: cubits(0.5) }, upper: { d: cubits(1), h: cubits(1) } };
export const HEARTH_SIDE = cubits(1.5);
export const SLAB = cubits(1); // Middot 1:9: a cubit by a cubit. The one sourced size in the house.

const IN = { x0: metres(X0 + WALL), x1: metres(X1 - WALL), z0: metres(Z0 + WALL), z1: metres(Z1 - WALL) };
/** The line between holy and profane (Middot 1:6). South of it is the court's side, and holy. Its place is ours. */
export const HOLY_LINE = metres((Z0 + Z1) / 2);
/** "holy" on the court's side of the line, "profane" on the hel's. */
export const sideOf = (z) => (z > HOLY_LINE ? "holy" : "profane");

const hallX0 = metres(IN.x0 + BAY + SCREEN), hallX1 = metres(IN.x1 - BAY - SCREEN);
const CX = metres((hallX0 + hallX1) / 2);
const rect = (x0, x1, z0, z1) => [metres(x0), metres(x1), metres(z0), metres(z1)];

/** The hall under the dome (the טרקלין the alcoves open to). */
export const HALL = { rect: rect(hallX0, hallX1, IN.z0, IN.z1), centre: [CX, HOLY_LINE] };
export const FOOTPRINT = C.rect;

// The four alcoves, as Middot 1:6 names them by corner.
const room = (id, west, north, use, fact) => {
  const x0 = west ? IN.x0 : metres(hallX1 + SCREEN), x1 = metres(x0 + BAY);
  const z0 = north ? IN.z0 : metres(HOLY_LINE + SCREEN / 2), z1 = north ? metres(HOLY_LINE - SCREEN / 2) : IN.z1;
  // The opening is drawn toward the line, half a cubit from it, so the ledge along the outer wall does not stand in it.
  const o0 = north ? metres(z1 - cubits(0.5) - ROOM_OPEN) : metres(z0 + cubits(0.5));
  return { id, use, fact, side: north ? "profane" : "holy", rect: rect(x0, x1, z0, z1), open: [o0, metres(o0 + ROOM_OPEN)], screenX: west ? [metres(x1), hallX0] : [hallX1, metres(x0)] };
};
export const ROOMS = [
  room("sw", true, false, "lambs", "middot-1-6-rooms"),
  room("se", false, false, "showbread", "middot-1-6-rooms"),
  room("ne", false, true, "altar-stones", "middot-1-6-stones"),
  room("nw", true, true, "way-down", "middot-1-6-rooms"),
];
export const ROOM_BY_ID = new Map(ROOMS.map((r) => [r.id, r]));

/** The gate to the court (Middot 1:7), in the south wall under the dome's axis. Open. */
export const COURT_DOOR = { x0: metres(CX - DOOR.w / 2), x1: metres(CX + DOOR.w / 2), z0: IN.z1, z1: Z1 };
/** The gate to the hel (Middot 1:7), on the inside of the north wall. Shut: the court's north wall behind it is not opened. */
export const HEL_DOOR = { x0: COURT_DOOR.x0, x1: COURT_DOOR.x1, z0: Z0, z1: IN.z0 };
/**
 * Where a route turns in at the court door: a step outside, then a step inside. The Sanctuary's north wall is 1.7 m
 * from the hall's face, so the step outside is in the passage between them, 0.6 m off the hall.
 */
export const DOOR_OUT = [CX, metres(Z1 + 0.6)];
export const DOOR_IN = [CX, metres(IN.z1 - 0.6)];
/** Whether a point on the floor is inside the hall's outer walls. */
export const inHall = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;

// The ledges (רובדין): two steps of stone along the north and south walls of the hall, broken at the two gates.
const gap = metres(DOOR.w / 2 + cubits(0.5));
const ledgeRuns = [[hallX0, metres(CX - gap)], [metres(CX + gap), hallX1]];
export const LEDGES = ledgeRuns.flatMap(([x0, x1]) => [
  { side: "profane", lower: rect(x0, x1, IN.z0, IN.z0 + LEDGE.lower.d), upper: rect(x0, x1, IN.z0, IN.z0 + LEDGE.upper.d) },
  { side: "holy", lower: rect(x0, x1, IN.z1 - LEDGE.lower.d, IN.z1), upper: rect(x0, x1, IN.z1 - LEDGE.upper.d, IN.z1) },
]);

/** The fire, under the crown of the dome. The Mishnah puts a fire by the immersion room (Tamid 1:1); this place is ours. */
export const HEARTH = { at: HALL.centre, rect: rect(CX - HEARTH_SIDE / 2, CX + HEARTH_SIDE / 2, HOLY_LINE - HEARTH_SIDE / 2, HOLY_LINE + HEARTH_SIDE / 2) };
/** The marble slab with its ring (Middot 1:9). A cubit square is the Mishnah's; where in the hall it lay is ours. */
const slabAt = [metres(CX - cubits(4)), metres(HOLY_LINE + cubits(1.5))];
export const KEY_SLAB = { at: slabAt, rect: rect(slabAt[0] - SLAB / 2, slabAt[0] + SLAB / 2, slabAt[1] - SLAB / 2, slabAt[1] + SLAB / 2) };

// In the north-western alcove, the head of the way down to the immersion room (Middot 1:6, 1:9). The court floor is
// not cut: a kerb, treads that go into the dark, and a lamp on either hand.
const nw = ROOM_BY_ID.get("nw").rect, ne = ROOM_BY_ID.get("ne").rect;
export const WAY_DOWN = {
  rect: rect(nw[0], nw[0] + cubits(4), nw[2], nw[2] + cubits(2.5)),
  lamps: [[metres(nw[0] + cubits(4) + 0.25), metres(nw[2] + 0.3)], [metres(nw[0] + cubits(4) + 0.25), metres(nw[2] + cubits(2.5) - 0.1)]],
};
/** In the north-eastern alcove, the stones of the altar the Hasmoneans stored away (Middot 1:6). The pile's size is ours. */
export const STONES = { rect: rect(ne[1] - cubits(4), ne[1], ne[2], ne[2] + cubits(3)) };

/** The standing walls, as rectangles [x0, x1, z0, z1]: outer walls with the court door left open, screens with the alcove openings. */
export function hallWalls() {
  const out = [
    rect(X0, X1, Z0, IN.z0), // north, with the shut gate to the hel
    rect(X0, COURT_DOOR.x0, IN.z1, Z1), rect(COURT_DOOR.x1, X1, IN.z1, Z1), // south, either side of the court door
    rect(X0, IN.x0, IN.z0, IN.z1), rect(IN.x1, X1, IN.z0, IN.z1), // west and east
  ];
  for (const r of ROOMS) {
    const [sx0, sx1] = r.screenX, [, , z0, z1] = r.rect;
    out.push(rect(sx0, sx1, z0, r.open[0]), rect(sx0, sx1, r.open[1], z1));
  }
  // between the two alcoves of each end, and the stub of screen the line passes through
  for (const west of [true, false]) {
    const x0 = west ? IN.x0 : hallX1, x1 = west ? hallX0 : IN.x1;
    out.push(rect(x0, x1, HOLY_LINE - SCREEN / 2, HOLY_LINE + SCREEN / 2));
  }
  return out;
}
/** What stands on the floor and is walked around: the ledges, the fire, the kerb of the way down, the stones. The slab is flush. */
export const hallObstacles = () => [...LEDGES.map((l) => l.lower), HEARTH.rect, WAY_DOWN.rect, STONES.rect];

/**
 * Every size and placement in the house, with what it rests on. `basis` is "sourced" (the fact quotes it), "inferred"
 * (follows from a source and our layout) or "imagined" (ours). `world/beit-hamoked.test.js` holds this table to the
 * numbers above, and to facts that exist.
 */
export const DIMENSIONS = [
  { id: "side", what: "on the court's north side, third of its gates", basis: "sourced", fact: "middot-1-5-north-gates" },
  { id: "bay", what: "the bay east of the Sacrifice Gate, up to the salt chamber", basis: "imagined", cubits: [25, 13], value: [metres(X1 - X0), metres(Z1 - Z0)] },
  { id: "inside-wall-line", what: "whole inside the court's wall, not half out on the hel", basis: "imagined", fact: "middot-1-6-rooms" },
  { id: "holy-line", what: "a line between holy and profane, two alcoves on each side", basis: "sourced", fact: "middot-1-6-rooms" },
  { id: "holy-line-place", what: "the line runs east–west through the middle of the house", basis: "imagined", value: HOLY_LINE },
  { id: "rooms", what: "four alcoves at the corners, open to the hall, each by its use", basis: "sourced", fact: "middot-1-6-rooms" },
  { id: "room-size", what: "an alcove five cubits wide with an opening of three", basis: "imagined", cubits: [5, 3], value: [BAY, ROOM_OPEN] },
  { id: "stones", what: "the altar's stones in the north-eastern alcove", basis: "sourced", fact: "middot-1-6-stones" },
  { id: "stones-pile", what: "the pile, its size and the look of the stones", basis: "imagined" },
  { id: "two-gates", what: "two gates, one to the hel and one to the court", basis: "sourced", fact: "middot-1-7-gates" },
  { id: "door-size", what: "the court door three cubits by six; the hel door the same, and shut", basis: "imagined", cubits: [C.door.widthCubits, C.door.heightCubits], value: [DOOR.w, DOOR.h] },
  { id: "dome", what: "a dome over a large house", basis: "sourced", fact: "middot-1-8-hearth" },
  { id: "dome-size", what: "walls of sixteen cubits, a roof of one, a drum of four, a dome of six cubits' radius", basis: "imagined", cubits: [16, 1, 4, 6], value: [HEIGHT, ROOF, DRUM, DOME_OUTER] },
  { id: "face", what: "the court face and the ends: a plinth, piers, a string course, a dentilled cornice, framed windows, the portal and its sill", basis: "imagined" },
  { id: "door-glow", what: "the fire's glow in the open court gate and on the pavement before it", basis: "imagined" },
  { id: "ledges", what: "ledges of stone around it, where the elders slept", basis: "sourced", fact: "middot-1-8-ledges" },
  { id: "ledge-size", what: "two steps, half a cubit and a cubit high, on the north and south walls", basis: "imagined", cubits: [0.5, 1], value: [LEDGE.lower.h, LEDGE.upper.h] },
  { id: "slab", what: "a place a cubit by a cubit, a marble slab, a ring, the chain of the keys", basis: "sourced", fact: "middot-1-9-keys", cubits: [1, 1], value: [SLAB, SLAB] },
  { id: "slab-place", what: "where in the hall the slab lay", basis: "imagined", value: KEY_SLAB.at },
  { id: "chain", what: "the chain is under the slab, which lies shut; only the slab and its ring are drawn", basis: "inferred", fact: "middot-1-9-keys" },  { id: "way-down", what: "a way down from the north-western alcove, lamps burning on either hand", basis: "sourced", fact: "middot-1-9-way-down" },
  { id: "way-down-form", what: "a kerbed stair head; the floor is not cut and the passage is not built", basis: "imagined" },
  { id: "fire", what: "a fire burned for the priests", basis: "sourced", fact: "tamid-1-1-fire" },
  { id: "fire-place", what: "the fire stands under the dome, from the house's name; Tamid 1:1 puts it by the immersion room", basis: "imagined", value: HEARTH.at },
];

/**
 * The fire's light (scene/world-scene.js): a point light on the high and medium tiers, none on low, where the coals and
 * the glow stand in for it. `flicker` is `flameFlicker` of the life clock (0.2 to 1) and `night` is 0 by day and 1 by
 * night, so the light is a function of the instant only.
 */
export const HEARTH_LIGHT = { high: 7, medium: 4.5, low: 0 };
export const hearthGlow = (tier, flicker, night) => (HEARTH_LIGHT[tier] ?? 0) * (0.75 + 0.5 * flicker) * (0.6 + 0.4 * night);
