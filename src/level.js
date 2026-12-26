import { clamp, camera, V } from "./render.js";
export const metroLevel = {
  duration: 30,
  events: [
    [3, 2.7, 0.41, "列车加速"],
    [6, 3.65, -0.95, "前方转弯"],
    [10, 2.55, 1.83, "注意刹车"],
    [14.8, 2.4, -1.41, "连续弯道"],
    [17.45, 2.34, 1.54, "向右晃动"],
    [20.6, 2.4, -1.12, "乘客靠近"],
    [25.2, 3.31, 2.04, "进站急刹"],
  ],
};
export function train(g, sound) {
  let force = 0,
    t = g.t;
  g.warn = "";
  for (let [start, len, power, title] of metroLevel.events) {
    let u = (t - start) / len;
    if (t > start - 0.83 && t < start + 0.74) {
      g.warn = title + (power > 0 ? "  →" : "  ←");
      if (g.last != title) {
        sound(Math.abs(power) > 1.6 ? "brake" : "rail", 0.7);
        g.last = title;
      }
    }
    if (u >= 0 && u < 1) force += power * Math.sin(u * Math.PI);
  }
  return force + (t > 15 && t < 20 ? 0.11 * Math.sin(5 * t + g.seed) : 0);
}
export function view(g, phase, t, ratio, dt) {
  let f = clamp((g.elapsed || 0) * 2.8, 0, 1),
    dir = g.side || 0;
  let y = 1.317 + 0.31 * f,
    z = 3.16 + f * 0.45 + 0.22 * Math.abs(g.angle),
    x = 0.024 * g.acc - dir * 0.51 * f;
  camera.position.set(clamp(x, -0.64, 0.64), y, z);
  camera.fov = Math.max(
    53 + 11 * Math.abs(g.angle) + 7 * f,
    Math.atan(0.218 / ratio) * 114.59,
  );
  camera.aspect = ratio;
  camera.updateProjectionMatrix();
  camera.lookAt(0.75 * g.angle + dir * f * 0.21, 0.95 - 0.33 * f, 0);
}
