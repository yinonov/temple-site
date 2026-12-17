














export const SQUARE = Object.freeze({ west: -150, east: 150, north: -150, south: 150 });

export const MOUNT = Object.freeze({ west: -190, east: 150, north: -301, south: 236 });

export const PARAPET_HALF = 0.75;

export const FACE = Object.freeze({ west: MOUNT.west - PARAPET_HALF, east: MOUNT.east + PARAPET_HALF, north: MOUNT.north - PARAPET_HALF, south: MOUNT.south + PARAPET_HALF });

export const MOUNT_CENTRE = Object.freeze([(MOUNT.west + MOUNT.east) / 2, (MOUNT.north + MOUNT.south) / 2]);
export const MOUNT_HALF = Object.freeze([(MOUNT.east - MOUNT.west) / 2, (MOUNT.south - MOUNT.north) / 2]);





export const outsideBy = (x, z) => Math.max(MOUNT.west - x, x - MOUNT.east, MOUNT.north - z, z - MOUNT.south);

export const onMount = (x, z, margin = 0) => outsideBy(x, z) < -margin;






export const SOUTH_STREET = { y: -16, z0: FACE.south, z1: FACE.south + 14, x0: FACE.west, x1: FACE.east };

export const WEST_STREET = { y: -21, x0: FACE.west - 10, x1: FACE.west, z0: MOUNT.north, z1: MOUNT.south };





export const BRIDGE = Object.freeze({ z: MOUNT.south - 23 - 151, w: 14.6, span: 14.9, pier: 4.4, door: [6, 12] });

export const BRIDGE_SPAN = Object.freeze([BRIDGE.z - BRIDGE.w / 2 - 1, BRIDGE.z + BRIDGE.w / 2 + 1]);



export const XYSTUS = { x0: -352, x1: -302, z0: 78, z1: 122, floor: -3 };

export const HASMONEAN = { x0: -394, x1: -359, z0: 80, z1: 115 };

export const COUNCIL = { x0: -226, x1: -202, z0: 74, z1: 96 };

export const inXystus = (x, z, pad = 0) => x > XYSTUS.x0 - pad && x < XYSTUS.x1 + pad && z > XYSTUS.z0 - pad && z < XYSTUS.z1 + pad;

export const HULDAH = [
  { id: "double", x: -93, doors: 2 },
  { id: "triple", x: 21, doors: 3 },
];

export const underSouthStreet = (x, z) => x > SOUTH_STREET.x0 - 2 && x < SOUTH_STREET.x1 + 2 && z > MOUNT.south - 20 && z < SOUTH_STREET.z1;

export const HULDAH_DOOR = { w: 4.2, h: 6.6, pier: 2.2, frame: 0.7, out: 0.45 };

export function huldahDoorways(gate) {
  const D = HULDAH_DOOR, total = gate.doors * D.w + (gate.doors - 1) * D.pier;
  return Array.from({ length: gate.doors }, (_, i) => {
    const x0 = gate.x - total / 2 + i * (D.w + D.pier);
    return [x0, x0 + D.w];
  });
}

export const HULDAH_SPANS = HULDAH.map((gate) => { const d = huldahDoorways(gate), m = HULDAH_DOOR.frame + 0.6; return [d[0][0] - m, d.at(-1)[1] + m]; });









export const SOUTH_STEPS = Object.freeze((() => {
  const rise = 0.2, risers = 30, treads = Array.from({ length: risers - 1 }, (_, i) => (i % 2 ? 0.35 : 0.9));
  const z0 = SOUTH_STREET.z1, z1 = z0 + treads.reduce((a, b) => a + b, 0), foot = SOUTH_STREET.y - risers * rise;
  const flight = (id, x0, x1) => Object.freeze({ id, x0, x1, z0, z1, foot, plaza: Object.freeze([x0 - 8, x1 + 8, z1, z1 + 14]) });
  const w = 61 * 300 / 262.5;
  const flights = Object.freeze([flight("double", -93 - w / 2, -93 + w / 2), flight("triple", 21 - 16, 21 + 16)]);

  const court = Object.freeze([flights[0].plaza[1], flights[1].plaza[0], z0, z1 + 14]);
  return { rise, risers, treads: Object.freeze(treads), cheek: 1.2, z0, z1, foot, flights, court };
})());






export const SOUTH_BATHS = Object.freeze((() => {
  const z = SOUTH_STEPS.z0, mid = (SOUTH_STEPS.court[0] + SOUTH_STEPS.court[1]) / 2;
  return { house: Object.freeze([mid - 17, mid + 17, z + 0.2, z + 9]), h: 4.2,
    pools: Object.freeze([-11.5, 0, 11.5].map((dx) => Object.freeze([mid + dx - 3, mid + dx + 3, z + 20, z + 27]))) };
})());

export function southStepY(z) {
  const S = SOUTH_STEPS;
  if (z <= S.z0) return SOUTH_STREET.y;
  let at = S.z0;
  for (let i = 0; i < S.treads.length; i += 1) { at += S.treads[i]; if (z <= at) return SOUTH_STREET.y - (i + 1) * S.rise; }
  return S.foot;
}

export const southFlightAt = (x, z, pad = 0) => SOUTH_STEPS.flights.find((f) => x > f.x0 - SOUTH_STEPS.cheek - pad && x < f.x1 + SOUTH_STEPS.cheek + pad && z > f.z0 - pad && z < f.z1 + pad) ?? null;

export const southPlazaAt = (x, z, pad = 0) => {
  const on = ([x0, x1, z0, z1]) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad;
  return SOUTH_STEPS.flights.find((f) => on(f.plaza)) ?? (on(SOUTH_STEPS.court) ? SOUTH_STEPS.flights[0] : null);
};

export const OPHEL = Object.freeze({ drop: 6.6, west: [-175, -140], east: [55, 100], ramp: 8 });


















export const MOUNT_GATES = Object.freeze([
  Object.freeze({ id: "shushan", side: "east", at: -58.5, sill: 0.12, w: 6, h: 12, head: "lintel", lintel: 1.5, stair: 0, towers: 4.5 }),
  Object.freeze({ id: "kiponus", side: "west", at: MOUNT.south - 91, sill: -14, w: 5.6, h: 8.4, head: "lintel", lintel: 2.1, stair: -1 }),
  Object.freeze({ id: "taddi", side: "north", at: -2.25, sill: -10.5, w: 4.2, h: 4.5, head: "gable", stair: 0 }),
  Object.freeze({ id: "warren", side: "west", at: BRIDGE.z - 46 * (300 / 262.5), sill: -12, w: 5.6, h: 8.4, head: "lintel", lintel: 2.1, stair: -1 }),
]);

export const MOUNT_GATE_FRAME = Object.freeze({ f: 0.8, out: 0.5, landing: 4, step: { rise: 0.3, run: 0.45 } });




export const SIDE_FRAME = Object.freeze({
  south: { n: [0, 0, 1], t: [1, 0, 0], face: FACE.south },
  east: { n: [1, 0, 0], t: [0, 0, -1], face: FACE.east },
  north: { n: [0, 0, -1], t: [-1, 0, 0], face: FACE.north },
  west: { n: [-1, 0, 0], t: [0, 0, 1], face: FACE.west },
});

export const gateS = (gate) => (gate.side === "north" ? -gate.at : gate.side === "east" ? -gate.at : gate.at);

export const gateHalf = (gate) => gate.w / 2 + MOUNT_GATE_FRAME.f + 0.6 + (gate.towers ?? 0);
