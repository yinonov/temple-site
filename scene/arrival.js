




export const ARRIVAL_SECONDS = 8;

const ease = (u) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};







export const WELCOME = {
  wide: { pos: [58, 50, 30], look: [-30, 22, -90] },
  tall: { pos: [58, 50, 30], look: [-28, 26, -64] },
};


const OVER = 34, BEHIND = 12;











export function arrivalPose(u, home, from = WELCOME.wide) {
  const t = ease(u);
  const yaw = home.yaw ?? 0;
  const pitch = home.pitch ?? -0.04;
  const cos = Math.cos(pitch);
  const lookTo = [
    home.x - Math.sin(yaw) * cos * 14,
    home.y + Math.sin(pitch) * 14,
    home.z - Math.cos(yaw) * cos * 14,
  ];
  const here = [home.x, home.y, home.z];

  const over = [home.x + Math.sin(yaw) * BEHIND, Math.min(home.y + OVER, Math.max(home.y, from.pos[1])), home.z + Math.cos(yaw) * BEHIND];
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  const pos = from.pos.map((v, i) => a * v + b * over[i] + c * here[i]);

  const k = ease(Math.min(1, u * 1.3));
  const look = from.look.map((v, i) => v + (lookTo[i] - v) * k);
  return { pos, look, done: u >= 1 };
}
