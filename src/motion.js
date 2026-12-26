import { clamp, V } from "./render.js";
const { sin, cos, abs, sqrt } = Math;
export function stand(a, t, r, v, alert = 0) {
  let p = a.pts,
    id = a.id,
    seated = id == 7,
    side = Math.sign(a.x),
    stress = clamp((abs(r) - 0.08) * 2.2, 0, 1),
    lift = stress * stress,
    breath = sin(t * 2.8 + id) * 0.006;
  let x = 0.68 * sin(r) + 0.013 * sin(t * 2 + id),
    y = 0.891 - 0.43 * (1 - cos(r)) - 0.09 * lift + breath,
    z = 0.018 * sin(t * 1.9 + id) + 0.025 * v;
  if (seated) {
    x = 0;
    y = 0.56;
    z = 0;
  }
  p[0].set(x, y, z);
  for (let i = 1; i < 5; i++) {
    let len = [0, 0.155, 0.091, 0.267, 0.188][i],
      u = r * [0, 0.82, 1.08, 1.29, 0.73][i];
    p[i]
      .copy(p[i - 1])
      .add(V(len * sin(u), len * cos(u), i == 4 ? 0.02 : 0.006 * v));
  }
  for (let j of [5, 11]) {
    let s = j == 5 ? -1 : 1,
      step = lift * Math.max(0, sin(t * 18 + s * 1.57));
    p[j].set(x + s * 0.09, y - 0.016, z);
    p[j + 2].set(
      s * (0.156 + 0.058 * lift),
      0.095 + step * 0.055,
      seated ? 0.47 : s * 0.035 + step * 0.064,
    );
    let knee = p[j + 1].lerpVectors(p[j], p[j + 2], 0.5);
    knee.z += sqrt(
      Math.max(0.002, 0.404 ** 2 - p[j].distanceToSquared(p[j + 2]) * 0.25),
    );
    if (seated) knee.set(x + 0.1 * s, 0.49, 0.419);
    let shoulder = p[j + 3].copy(p[3]);
    shoulder.x += s * 0.192 * cos(r);
    shoulder.y -= 0.085 + s * 0.192 * sin(r) + 0.016 * cos(t * 2 + s + id);
    let reach =
      alert * 1.28 +
      stress * (s > 0 ? 1.91 : 0.46) +
      0.17 +
      0.056 * sin(2 * t + s + id);
    let flex = 0.34 + stress * 0.53;
    if ((!id && s < 0) || (id == 1 && s < 0)) flex = 1.98 + stress * 0.22;
    if (id == 8 && s == 1) reach = 2.6;
    if (seated) flex = 1.54;
    let elbow = p[j + 4]
      .copy(shoulder)
      .add(V(s * 0.297 * sin(reach), -0.297 * cos(reach), 0.033));
    let hand = p[j + 5]
      .copy(elbow)
      .add(
        V(
          s * (0.058 * sin(reach) - 0.022 - (!id && s < 0 ? 0.13 * stress : 0)),
          -0.277 * cos(flex) * cos(reach),
          0.277 * sin(flex),
        ),
      );
    if (stress + alert > 0.2 && s > 0)
      hand.lerp(
        elbow.clone().add(V(0.265 * sin(reach), -0.27 * cos(reach), 0.06)),
        clamp(stress + alert, 0, 1),
      );
    if (id == 1 && s < 0) hand.set(x - 0.068, 1.222, 0.303);
    if (id == 8 && s == 1) hand.set(0.29, 1.79, 0.04);
    hand.sub(elbow).setLength(0.277).add(elbow);
  }
}
