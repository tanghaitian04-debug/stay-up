import { clamp } from "./render.js";
export const dt = 1 / 60;
export function reset(seed) {
  return {
    seed,
    t: 0,
    angle: 0,
    v: 0,
    input: 0,
    acc: 0,
    jerk: 0,
    com: 0,
    base: 0.17,
    fatigue: 0,
    friction: 1,
    cupWeight: 0.32,
    recovery: 0,
    risk: 0,
    max: 0,
    saves: 0,
    danger: false,
  };
}
export function step(g, target, force) {
  let h = dt,
    t = (g.t += h);
  g.jerk = (force - g.acc) / h;
  g.acc = force;
  g.input += (target - g.input) * 0.15;
  let a = g.angle,
    r = Math.abs(a),
    v = g.v;
  g.fatigue = t / 120;
  g.com = 0.88 * Math.sin(a) - 0.01 * g.cupWeight;
  g.base = 0.16 + 0.045 * clamp((r - 0.28) * 6, 0, 1);
  g.recovery = -clamp(g.com / g.base) * (0.89 - g.fatigue * 0.44) * g.friction;
  let torque =
    4.2 * Math.sin(a) +
    g.recovery -
    2.21 * v +
    force +
    Math.sin(2.8 * t) * 0.065 -
    0.08 * g.cupWeight +
    g.input * 3.9 * g.friction * (1 - 0.18 * g.fatigue);
  if (t < 3) torque -= a * 3;
  g.v = clamp(v + h * torque, -2, 2);
  g.angle += g.v * h;
  g.max = Math.max(g.max, Math.abs(g.angle));
  if (r > 0.32) g.danger = true;
  if (g.danger && r < 0.13) {
    g.saves++;
    g.danger = false;
  }
  g.risk = Math.max(
    0,
    g.risk +
      h *
        (r > 0.52 && Math.abs(g.com) > g.base && v * a > 0
          ? 1 + Math.abs(v)
          : -2),
  );
  return g.risk > 0.24 || r > 0.77;
}
export function controls(el, active) {
  let id = null,
    x0 = 0,
    last = 0,
    val = 0,
    key = 0;
  function begin(i, x) {
    if (id !== null || !active()) return;
    id = i;
    x0 = last = x;
    val = 0;
  }
  function move(i, x) {
    if (id !== i) return;
    let max = Math.min(98, innerWidth * 0.23);
    if (x < 9 || x > innerWidth - 9) x0 = x - clamp((x - x0) / max) * max;
    if ((x - last) * (x - x0) < 0) x0 += (x - x0) * 0.08;
    last = x;
    x0 = x - clamp((x - x0) / max) * max;
    let d = x - x0;
    val =
      Math.sign(d) * Math.pow(Math.max(0, (Math.abs(d) - 4) / (max - 4)), 1.18);
  }
  function up(i) {
    if (i === id) {
      id = null;
      val = 0;
    }
  }
  if (window.PointerEvent) {
    el.onpointerdown = (e) => {
      begin(e.pointerId, e.clientX);
      if (id === e.pointerId && el.setPointerCapture) el.setPointerCapture(id);
    };
    el.onpointermove = (e) => move(e.pointerId, e.clientX);
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => up(e.pointerId);
  } else {
    for (let [type, fn] of [
      ["start", begin],
      ["move", move],
      ["end", up],
      ["cancel", up],
    ])
      el.addEventListener(
        "touch" + type,
        (e) => {
          e.preventDefault();
          for (let i = 0; i < e.changedTouches.length; i++) {
            let t = e.changedTouches[i];
            fn(t.identifier, t.clientX);
          }
        },
        { passive: false },
      );
  }
  function dir(e) {
    return /^(ArrowLeft|KeyA)$/.test(e.code)
      ? -1
      : /^(ArrowRight|KeyD)$/.test(e.code)
        ? 1
        : 0;
  }
  window.onkeydown = (e) => {
    if (active() && dir(e)) key = dir(e);
  };
  window.onkeyup = (e) => {
    if (key === dir(e)) key = 0;
  };
  return {
    read: () => key || val,
    clear() {
      up(id);
      key = 0;
    },
  };
}
