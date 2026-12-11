// What the rise to the view from above must do, judged on the record the page keeps of it (`state().rise` in main.js;
// spec 020). Nothing here reads a wall clock: the same page passes or fails on a slow machine and on a fast one. The
// five real seconds of spec 011 SC-003 are measured on graphics hardware, in `perf:app`.

/** The rise's budget in milliseconds (spec 011, SC-003). The one place the number lives in the checks. */
export const BUDGET_MS = 5000;

/**
 * The problems of one rise, in words; an empty list is a pass.
 * `rise`: `{ scheduled, cut, phase, frames, late, darkest }` or null. `roofed`: the visitor stood under a roof, so the
 * rise must be a cut through the dark. `where` names the starting place in the messages.
 */
export function riseVerdict(rise, { roofed = false, where = "there" } = {}) {
  if (!rise || rise.phase !== "above") return [`the view from above was not reached from ${where} in one action (${rise?.phase ?? "no rise"})`];
  const problems = [];
  if (!(rise.scheduled < BUDGET_MS)) problems.push(`the rise from ${where} is scheduled at ${rise.scheduled} ms, over the ${BUDGET_MS} ms budget`);
  // A flown rise arrives on the first frame drawn at or after its end. A cut may hold one more: its dark frame.
  if (rise.late > (roofed ? 1 : 0)) problems.push(`the view from above arrived ${rise.late} frame(s) late from ${where}`);
  if (rise.darkest !== (roofed ? 1 : 0)) problems.push(`rising from ${where}, the screen darkened to ${rise.darkest}`);
  return problems;
}
