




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
  lead: "lamb", kneel: "lamb", examine: "lamb", torch: "lamb", // about the lamb of the daily offering (routines/tamid.js)
  set: "carry", salt: "offering", throw: "offering", pour: "offering", wave: "offering", trumpet: "song-or-prayer",
  hold: "guard",            // a watchman at a post
};


export function taskKind(step) {
  if (step.kind) return step.kind;
  return KIND_OF_POSE[step.pose] ?? null;
}
