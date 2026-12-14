// The Temple Mount's outline (decision `mount-outline`, 2026-12-10; docs/decisions-log.md). Pure numbers, no drawing.
//
// The Mishnah gives the Mount as five hundred cubits square (Middot 2:1). The platform Herod built round it is an oblong,
// longer north to south, whose walls still stand: about 280 m on the south, 315 m on the north, 485 m on the west and
// 470 m on the east. Following Ritmeyer, the square is the older Mount inside Herod's: its east side is on the east wall,
// its south-east corner at the slight bend Warren recorded in that wall some 75 m north of the south-east angle.
// Here the square keeps its five hundred cubits of 0.6 m (300 m, as everything in the Temple is built in that cubit), and
// the oblong is drawn at the same proportion to it as the real walls bear to Ritmeyer's square of 262.5 m: every length
// times 300 / 262.5. The oblong's walls are drawn square to each other (the real west wall leans out to the north); a
// simplification, recorded in the decisions log.
//
// Coordinates: metres, x east, z south, the paving at y 0. Each side is the centre line of the parapet that runs along the
// platform's edge (scene/temple.js), 1.5 m wide; the enclosure wall's face is 0.75 m further out (scene/enclosure.js).

/** The five-hundred-cubit square of Middot 2:1, the older Mount. The courts are placed in it (world/places.js). */
export const SQUARE = Object.freeze({ west: -150, east: 150, north: -150, south: 150 });
/** Herod's platform: each side's parapet centre line. */
export const MOUNT = Object.freeze({ west: -190, east: 150, north: -301, south: 236 });
/** Half the parapet's width; the enclosure wall's outer face is this far beyond a side. */
export const PARAPET_HALF = 0.75;
/** The outer face of the enclosure wall on each side. */
export const FACE = Object.freeze({ west: MOUNT.west - PARAPET_HALF, east: MOUNT.east + PARAPET_HALF, north: MOUNT.north - PARAPET_HALF, south: MOUNT.south + PARAPET_HALF });
/** The middle of the platform, and its half sizes. */
export const MOUNT_CENTRE = Object.freeze([(MOUNT.west + MOUNT.east) / 2, (MOUNT.north + MOUNT.south) / 2]);
export const MOUNT_HALF = Object.freeze([(MOUNT.east - MOUNT.west) / 2, (MOUNT.south - MOUNT.north) / 2]);

/**
 * How far (x, z) is outside the platform's parapet lines, as the larger of the distances past any one side: negative
 * inside (the distance to the nearest side), positive outside. It is the old `max(|x|, |z|) - 150` of the square Mount.
 */
export const outsideBy = (x, z) => Math.max(MOUNT.west - x, x - MOUNT.east, MOUNT.north - z, z - MOUNT.south);
/** Whether (x, z) is on the platform with `margin` metres to spare inside the parapet lines (negative: that far outside). */
export const onMount = (x, z, margin = 0) => outsideBy(x, z) < -margin;

/**
 * The paved street along the foot of the south wall, where the two Huldah gates open (Middot 1:3: two gates on the
 * south, used for coming in and going out). Archaeology shows a paved street and stairs along that wall; its height
 * here, its width and its stone edge are ours. `y` is the paving, `z0`/`z1` its north and south edges, `x0`/`x1` its ends.
 */
export const SOUTH_STREET = { y: -16, z0: FACE.south, z1: FACE.south + 14, x0: FACE.west, x1: FACE.east };
/** The street along the west wall's foot, the valley's floor there: Robinson's Arch rose some 17 m over it. Width ours. */
export const WEST_STREET = { y: -21, x0: FACE.west - 10, x1: FACE.west, z0: MOUNT.north, z1: MOUNT.south };
/**
 * The bridge to the west portico (Ant 15.410). Its first arch survives as Wilson's Arch, 130 m north of Robinson's along
 * the wall, spanning 13 m; both scaled with the Mount. Width, piers, tiers, parapets and the doorway (10 by 20 cubits,
 * Middot 2:3) are ours. `z` middle, `w` width, `span` opening, `pier` thickness, `door` width and height.
 */
export const BRIDGE = Object.freeze({ z: MOUNT.south - 23 - 151, w: 14.6, span: 14.9, pier: 4.4, door: [6, 12] });
/** The bridge's span along the west wall, [z0, z1], with its doorway's frame: where the wall's pilasters stand back. */
export const BRIDGE_SPAN = Object.freeze([BRIDGE.z - BRIDGE.w / 2 - 1, BRIDGE.z + BRIDGE.w / 2 + 1]);

/** The Xystus: below the Temple's western gates (War 6.325), the old wall's end (5.144), under the Hasmoneans' house
 * (2.344), south of the bridge's west end. Size, floor and colonnades ours (docs/decisions-log.md). */
export const XYSTUS = { x0: -352, x1: -302, z0: 78, z1: 122, floor: -3 };
/** The Hasmoneans' house, on the slope over the Xystus to the west (War 2.344). Its size and form are ours. */
export const HASMONEAN = { x0: -394, x1: -359, z0: 80, z1: 115 };
/** The council house, on the old wall's line (War 5.144): the Herodian hall dug up by Wilson's Arch. Size ours. */
export const COUNCIL = { x0: -226, x1: -202, z0: 74, z1: 96 };
/** Whether (x, z) is in the Xystus's cut, `pad` metres past its edges. */
export const inXystus = (x, z, pad = 0) => x > XYSTUS.x0 - pad && x < XYSTUS.x1 + pad && z > XYSTUS.z0 - pad && z < XYSTUS.z1 + pad;
/** The Double Gate and the Triple Gate: their middles on the south wall (scaled with the Mount) and their doorways. */
export const HULDAH = [
  { id: "double", x: -93, doors: 2 },
  { id: "triple", x: 21, doors: 3 },
];
/** Whether (x, z) is under the street, or under the platform close enough to the south wall that the land must stay low there. */
export const underSouthStreet = (x, z) => x > SOUTH_STREET.x0 - 2 && x < SOUTH_STREET.x1 + 2 && z > MOUNT.south - 20 && z < SOUTH_STREET.z1;
/** A Huldah doorway's clear opening (metres), the pier between two, and the frame round each. Ours. */
export const HULDAH_DOOR = { w: 4.2, h: 6.6, pier: 2.2, frame: 0.7, out: 0.45 };
/** The doorways of one gate: [x0, x1] of each opening, from west to east. */
export function huldahDoorways(gate) {
  const D = HULDAH_DOOR, total = gate.doors * D.w + (gate.doors - 1) * D.pier;
  return Array.from({ length: gate.doors }, (_, i) => {
    const x0 = gate.x - total / 2 + i * (D.w + D.pier);
    return [x0, x0 + D.w];
  });
}
/** The whole width of each gate on the wall, frames and threshold included: [x0, x1]. */
export const HULDAH_SPANS = HULDAH.map((gate) => { const d = huldahDoorways(gate), m = HULDAH_DOOR.frame + 0.6; return [d[0][0] - m, d.at(-1)[1] + m]; });

/**
 * The stairs that came up from the lower ground south of the Mount to the street before each Huldah gate. Before the
 * Double Gate they survive: some 61 m wide (here times 300 / 262.5, like the Mount), with risers of 7 to 10 inches and
 * treads, long and short in turn, of 12 to 35 inches. Before the Triple Gate they are mostly gone, so that flight's width
 * is ours. Thirty risers of 0.2 m, the long and short treads 0.9 and 0.35 m, the plaza at their foot and the low cheek
 * walls are ours (docs/decisions-log.md, "The southern stairs"). `x0`/`x1` each flight's sides, `z0` its top (the street's
 * south edge), `z1` its foot; `foot` the plaza's paving; `plaza` the paved ground at the foot, [x0, x1, z0, z1].
 */
export const SOUTH_STEPS = Object.freeze((() => {
  const rise = 0.2, risers = 30, treads = Array.from({ length: risers - 1 }, (_, i) => (i % 2 ? 0.35 : 0.9));
  const z0 = SOUTH_STREET.z1, z1 = z0 + treads.reduce((a, b) => a + b, 0), foot = SOUTH_STREET.y - risers * rise;
  const flight = (id, x0, x1) => Object.freeze({ id, x0, x1, z0, z1, foot, plaza: Object.freeze([x0 - 8, x1 + 8, z1, z1 + 14]) });
  const w = 61 * 300 / 262.5;
  return { rise, risers, treads: Object.freeze(treads), cheek: 1.2, z0, z1, foot,
    flights: Object.freeze([flight("double", -93 - w / 2, -93 + w / 2), flight("triple", 21 - 16, 21 + 16)]) };
})());
/** The height of the stairs' surface at `z` (the street above them, the plaza below). */
export function southStepY(z) {
  const S = SOUTH_STEPS;
  if (z <= S.z0) return SOUTH_STREET.y;
  let at = S.z0;
  for (let i = 0; i < S.treads.length; i += 1) { at += S.treads[i]; if (z <= at) return SOUTH_STREET.y - (i + 1) * S.rise; }
  return S.foot;
}
/** The flight whose stairs or cheek walls (x, z) is on, `pad` metres past their sides and ends, or null. */
export const southFlightAt = (x, z, pad = 0) => SOUTH_STEPS.flights.find((f) => x > f.x0 - SOUTH_STEPS.cheek - pad && x < f.x1 + SOUTH_STEPS.cheek + pad && z > f.z0 - pad && z < f.z1 + pad) ?? null;
/** The plaza whose paving (x, z) is on, `pad` metres past its edges, or null. */
export const southPlazaAt = (x, z, pad = 0) => SOUTH_STEPS.flights.find(({ plaza: [x0, x1, z0, z1] }) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad) ?? null;
/** Where the ground south of the street lies lower: the Ophel falling away below the gates, `[x0, x1]` with its ramps. */
export const OPHEL = Object.freeze({ drop: 6.6, west: [-175, -140], east: [55, 100], ramp: 8 });

/**
 * The Mount's three other gates (Middot 1:3): Kiponus on the west, Taddi on the north, and the east gate, on whose
 * front the city of Shushan was portrayed. Each opens in the enclosure wall's outer face as a dark doorway (the passage
 * behind it is not built), on a landing with a stair down to the ground beside it. `side` is the wall, `at` the gate's
 * middle along it (z for east and west, x for north), `sill` the threshold's height, `w` and `h` the opening, `head`
 * what spans it, `stair` which way the stair runs down along the wall (+1 toward the side's `t`, -1 against it, 0 both).
 * - East: on the Sanctuary's axis (Middot 2:4), at the platform's level so the axis can be seen through it, ten cubits
 *   by twenty as Middot 2:3 gives the gates there; its picture of Shushan is not drawn, since nothing says what it showed.
 * - Kiponus: where Barclay's Gate survives in the west wall, about 80 m north of the south-west corner (scaled with the
 *   Mount, as Robinson's Arch is), low in the wall, at its 5.6 m width; the sill's height and the opening's are ours.
 * - The second western gate to the suburb (Josephus, Antiquities 15.410: four gates on the west, two of them to the
 *   suburb): where Warren's Gate survives in the west wall, about 46 m north of Wilson's Arch (scaled with the Mount),
 *   Kiponus's twin in size; its sill, two metres higher than Kiponus's as the surviving sills are, is ours in its
 *   exact height. Middot counts one gate on the west; this one is Josephus's and the wall's.
 * - Taddi: on the north wall, under two stones leaning on each other (Middot 2:3), which is the one gate there without
 *   a lintel. Its place on that wall and its size are ours; it stands a step above the ground there, as it "served for nothing".
 */
export const MOUNT_GATES = Object.freeze([
  Object.freeze({ id: "shushan", side: "east", at: -58.5, sill: 0.12, w: 6, h: 12, head: "lintel", lintel: 1.5, stair: 0 }),
  Object.freeze({ id: "kiponus", side: "west", at: MOUNT.south - 91, sill: -14, w: 5.6, h: 8.4, head: "lintel", lintel: 2.1, stair: -1 }),
  Object.freeze({ id: "taddi", side: "north", at: -2.25, sill: -10.5, w: 4.2, h: 4.5, head: "gable", stair: 0 }),
  Object.freeze({ id: "warren", side: "west", at: BRIDGE.z - 46 * (300 / 262.5), sill: -12, w: 5.6, h: 8.4, head: "lintel", lintel: 2.1, stair: -1 }),
]);
/** A Mount gate's frame round its opening, how proud the frame stands, and its landing's depth out from the wall. Ours. */
export const MOUNT_GATE_FRAME = Object.freeze({ f: 0.8, out: 0.5, landing: 4, step: { rise: 0.3, run: 0.45 } });
/**
 * Each side's frame, as scene/enclosure.js turns the wall: the outward normal `n` and the direction `t` along the face
 * (right-handed with up: t, up, n), and `s(x, z)`, a point's distance along `t`.
 */
export const SIDE_FRAME = Object.freeze({
  south: { n: [0, 0, 1], t: [1, 0, 0], face: FACE.south },
  east: { n: [1, 0, 0], t: [0, 0, -1], face: FACE.east },
  north: { n: [0, 0, -1], t: [-1, 0, 0], face: FACE.north },
  west: { n: [-1, 0, 0], t: [0, 0, 1], face: FACE.west },
});
/** A gate's middle as a distance along its side's `t`. */
export const gateS = (gate) => (gate.side === "north" ? -gate.at : gate.side === "east" ? -gate.at : gate.at);
/** Half the width a gate takes on its wall, frame and lintel included, and the landing's half width. */
export const gateHalf = (gate) => gate.w / 2 + MOUNT_GATE_FRAME.f + 0.6;
