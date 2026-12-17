


















import { cubits, metres } from "./units.js";

const AXIS = -58.5; // the house's axis, as places.js HEICHAL
const FRONT = -49.8; // the Sanctuary's inner face of the front wall (places.js SANCTUARY_FRONT)
const HALL_HALF = cubits(10); // the Sanctuary is twenty cubits wide


export const PORCH_BACK = metres(FRONT + cubits(6));
export const PORCH_INNER = metres(PORCH_BACK + cubits(11));
export const PORCH_FRONT = metres(PORCH_BACK + cubits(16));


export const PORCH_HALL = { x0: PORCH_BACK, x1: PORCH_INNER, z0: metres(AXIS - cubits(34)), z1: metres(AXIS + cubits(34)) };


export const NORTH_WALL = { z0: metres(AXIS - HALL_HALF - cubits(7)), z1: metres(AXIS - HALL_HALF) };


export const CELL = { x0: metres(FRONT - cubits(12)), x1: FRONT, z0: metres(NORTH_WALL.z0 - cubits(5)), z1: NORTH_WALL.z0, h: cubits(8) };


const CELL_MID = metres((CELL.z0 + CELL.z1) / 2);
export const WICKET = { x0: FRONT, x1: PORCH_BACK, z0: metres(CELL_MID - cubits(1.25)), z1: metres(CELL_MID + cubits(1.25)), h: cubits(5) };


export const SOUTH_WICKET = { x0: FRONT, x1: PORCH_BACK, z0: metres(2 * AXIS - WICKET.z1), z1: metres(2 * AXIS - WICKET.z0), h: WICKET.h };


export const CELL_DOOR = { x0: metres(FRONT - cubits(5)), x1: metres(FRONT - cubits(2.5)), z0: NORTH_WALL.z0, z1: NORTH_WALL.z1, h: cubits(5) };


export const WICKET_LEAF = { x0: metres(PORCH_BACK - (WICKET.z1 - WICKET.z0) - 0.05), x1: metres(PORCH_BACK - 0.05), z0: WICKET.z0, z1: metres(WICKET.z0 + 0.14) };

const inRect = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;


export const onPorchLevel = (x, z) => inRect(PORCH_HALL, x, z) || inRect(WICKET, x, z) || inRect(CELL, x, z) || inRect(CELL_DOOR, x, z);



export const inWicketWay = (x, z) => inRect(WICKET, x, z) || inRect(CELL, x, z) || inRect(CELL_DOOR, x, z);
