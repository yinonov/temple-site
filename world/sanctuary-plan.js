


















import { cubits, metres } from "./units.js";

const AXIS = -58.5; // the house's axis, as places.js HEICHAL
const FRONT = -49.8; // the Sanctuary's inner face of the front wall (places.js SANCTUARY_FRONT)
const HALL_HALF = cubits(10); // the Sanctuary is twenty cubits wide

/** The face of the house the porch stands against, and the porch's own front wall (five cubits, its inner face). */
export const PORCH_BACK = metres(FRONT + cubits(6));
export const PORCH_INNER = metres(PORCH_BACK + cubits(11));
export const PORCH_FRONT = metres(PORCH_BACK + cubits(16));

/** The porch hall: eleven cubits deep, along the house's seventy cubits less a cubit of wall at each end (ours). */
export const PORCH_HALL = { x0: PORCH_BACK, x1: PORCH_INNER, z0: metres(AXIS - cubits(34)), z1: metres(AXIS + cubits(34)) };

/** The Sanctuary's north wall at the floor: six cubits, and the cubit the lowest cell gives up (Middot 4:4). */
export const NORTH_WALL = { z0: metres(AXIS - HALL_HALF - cubits(7)), z1: metres(AXIS - HALL_HALF) };

/** The lowest cell at the north-east corner: five cubits wide (Middot 4:4), twelve long and eight high (ours). */
export const CELL = { x0: metres(FRONT - cubits(12)), x1: FRONT, z0: metres(NORTH_WALL.z0 - cubits(5)), z1: NORTH_WALL.z0, h: cubits(8) };

/** The wicket through the front wall, two and a half cubits wide and five high (ours), on the cell's middle line. */
const CELL_MID = metres((CELL.z0 + CELL.z1) / 2);
export const WICKET = { x0: FRONT, x1: PORCH_BACK, z0: metres(CELL_MID - cubits(1.25)), z1: metres(CELL_MID + cubits(1.25)), h: cubits(5) };

/** The southern wicket, the same size on the mirror line, and shut (Middot 4:2, Ezekiel 44:2). */
export const SOUTH_WICKET = { x0: FRONT, x1: PORCH_BACK, z0: metres(2 * AXIS - WICKET.z1), z1: metres(2 * AXIS - WICKET.z0), h: WICKET.h };

/** The opening from the cell into the Sanctuary (Middot 4:3), through the seven cubits of wall, near the corner (ours). */
export const CELL_DOOR = { x0: metres(FRONT - cubits(5)), x1: metres(FRONT - cubits(2.5)), z0: NORTH_WALL.z0, z1: NORTH_WALL.z1, h: cubits(5) };

/** The wicket's leaf stands open into the passage, against its north side (ours): its thickness, from the porch face. */
export const WICKET_LEAF = { x0: metres(PORCH_BACK - (WICKET.z1 - WICKET.z0) - 0.05), x1: metres(PORCH_BACK - 0.05), z0: WICKET.z0, z1: metres(WICKET.z0 + 0.14) };

const inRect = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** On the porch floor: the porch hall, the wicket's passage, the cell, or the opening into the Sanctuary. */
export const onPorchLevel = (x, z) => inRect(PORCH_HALL, x, z) || inRect(WICKET, x, z) || inRect(CELL, x, z) || inRect(CELL_DOOR, x, z);

/** The way by the wicket, behind the house's front face: the passage, the cell and the opening. The Sanctuary may be
 *  entered from here while the great gate is still shut, as the priest who opens it does (Tamid 3:7). */
export const inWicketWay = (x, z) => inRect(WICKET, x, z) || inRect(CELL, x, z) || inRect(CELL_DOOR, x, z);
