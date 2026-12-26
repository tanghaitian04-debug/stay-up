import { person } from "./person.js";
import { clamp } from "./render.js";
import { stand } from "./motion.js";
export function crowd() {
  return [
    [0, 0, 1, 0xffffff, 0x384257, 0x191b2b, 0xffbb8c, 0],
    [-0.64, -0.32, 0.94, 0xf46652, 0x344568, 0x44273a, 0xffc597, 2],
    [0.65, -0.31, 1.024, 0xc3b29b, 0x554962, 0x3a3031, 0xe89b68, 0],
    [-0.83, -0.91, 1.05, 0x148785, 0x292840, 0x2b1e2b, 0xdf9763, 3],
    [0.86, -0.93, 0.92, 0xffae28, 0x203d68, 0x512d25, 0xffbb98, 3],
    [-0.48, -1.72, 0.9, 0xc85386, 0x393357, 0x301a2b, 0xfca076, 1],
    [0.54, -2.22, 1.07, 0x214472, 0x30304a, 0x271e2c, 0xffbb92, 0],
    [-1.28, -2.83, 0.97, 0xd5e2ce, 0x43618a, 0x4a261d, 0xf7ac79, 2],
    [0.62, -4.08, 0.97, 0x61a66c, 0x304554, 0x432227, 0xe49060, 0],
  ].map((args, i) => {
    let a = person(i, ...args);
    a.base.rotation.y = i == 7 ? 1.47 : -Math.sign(a.x) * (0.18 + i * 0.042);
    return a;
  });
}
export function react(a, g, t, quality, frame) {
  let i = a.id,
    s = Math.sign(a.x),
    near = i <= 2,
    threat = near ? clamp((g.angle * s - 0.09) * 2.9, 0, 1) : 0;
  let walk =
    near && i == 2
      ? 0.145 *
        clamp(Math.sin((g.t - 20) * 0.77), 0, 1) *
        (g.t >= 20 && g.t <= 24 ? 1 : 0)
      : 0;
  a.offset += ((threat * 0.101 - walk) * s - a.offset) * 0.084;
  a.base.position.x = a.x + a.offset;
  let alert = Math.max(a.hit || 0, threat);
  a.state =
    a.hit > 0.55
      ? "Colliding"
      : a.hit > 0
        ? "Recovering"
        : alert > 0.86
          ? "Bracing"
          : alert > 0.55
            ? "Avoiding"
            : alert > 0.35
              ? "Concerned"
              : Math.abs(g.angle) > 0.16
                ? "Observing"
                : "Idle";
  a.hit = Math.max(0, (a.hit || 0) - 0.019);
  if (i > 4 && frame % (quality === 0 ? 4 : 2)) return;
  a.angle =
    0.037 * Math.sin(2 * t + i * 2) +
    g.acc * (0.061 + 0.005 * i) +
    alert * s * 0.22;
  stand(a, t, a.angle, 0, alert);
}
