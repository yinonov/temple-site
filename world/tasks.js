// What a person is visibly doing, as a label the busy-court test can count (spec 008, SC-002). A routine step may name its
// `kind` itself; if it does not, the kind is read off its pose. Standing about is not a task: it has no kind.
// Pure data and one function; no clock, no chance.

/** The kind of work each pose stands for when a step does not say. */
export const KIND_OF_POSE = {
  carry: "carry",           // wood, or the offering, up the ramp or across the court
  rake: "sweep",            // ash and the court's dust
  push: "gate",             // the doors
  crank: "laver",           // the wheel of the laver
  wash: "laver",            // washing at the laver
  trim: "lamps",            // the lamp stands
  reach: "menorah",         // tending the lamp inside
  raise: "song-or-prayer",  // the Levites' song, the priests' blessing
  play: "song-or-prayer",   // a Levite with his instrument
  bow: "bow",
  point: "direct",          // an officer directing the work
  ask: "direct",
  hold: "guard",            // a watchman at a post
};

/** `step` is a routine step ({ pose, kind? }). Returns the task label, or null for someone merely standing or sleeping. */
export function taskKind(step) {
  if (step.kind) return step.kind;
  return KIND_OF_POSE[step.pose] ?? null;
}
