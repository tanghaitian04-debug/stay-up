import { V, clamp } from "./render.js";
import { dt } from "./balance.js";
const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 3],
  [0, 2],
  [1, 3],
  [2, 4],
  [8, 14],
  [5, 11],
  [8, 11],
  [14, 5],
];
for (let j of [5, 11])
  links.push(
    [j, 0],
    [j, 1],
    [j, j + 1],
    [j + 1, j + 2],
    [j + 3, 2],
    [j + 3, 3],
    [j + 3, j + 4],
    [j + 4, j + 5],
    [j, j + 3],
  );
export const world = (a, i) => a.base.localToWorld(a.pts[i].clone());
const radii = [
  0.15, 0.145, 0.16, 0.117, 0.181, 0.09, 0.09, 0.09, 0.09, 0.075, 0.067, 0.09,
  0.09, 0.09, 0.09, 0.075, 0.067,
];
export function fall(a, speed, back) {
  let q = a.pts.map((p, i) => {
    let pos = world(a, i);
    return {
      pos,
      prev: pos
        .clone()
        .sub(
          V(speed * (0.04 + pos.y * 0.69), 0, back * pos.y).multiplyScalar(dt),
        ),
      r: radii[i] * a.size,
    };
  });
  let constraints = links.map(([i, j]) => [
    i,
    j,
    q[i].pos.distanceTo(q[j].pos),
  ]);
  a.rag = { q, constraints, age: 0, still: 0, sleep: false };
  a.state = "Falling";
}
const delta = V(),
  velocity = V();
function solve(p, q, length, strength = 1) {
  delta.subVectors(p, q);
  let d = delta.length();
  if (d < 0.00001) return;
  delta.multiplyScalar(0.5 * strength * (1 - length / d));
  p.sub(delta);
  q.add(delta);
}
function wall(p, r) {
  p.x = clamp(p.x, r - 1.43, 1.43 - r);
  p.z = clamp(p.z, -11.6 + r, 3.7 - r);
  for (let s of [-1, 1]) {
    let x = p.x - s * 0.91,
      z = p.z + 1.05,
      d = Math.hypot(x, z);
    if (d < r + 0.03 && d > 0.00001) {
      p.x += x * ((r + 0.03) / d - 1);
      p.z += z * ((r + 0.03) / d - 1);
    }
  }
  if (Math.abs(p.x) > 1 - r && p.z < -0.97 && p.y < 0.48 + r) p.y = 0.48 + r;
  p.y = Math.max(p.y, r);
}
export function simulate(a) {
  let rag = a.rag,
    { q, constraints } = rag;
  if (rag.sleep) return;
  rag.age += dt;
  let energy = 0;
  for (let b of q) {
    let p = b.pos;
    velocity.subVectors(p, b.prev).multiplyScalar(0.991).clampLength(0, 0.113);
    if (p.y <= b.r + 0.002) {
      velocity.x *= 0.75;
      velocity.z *= 0.75;
      velocity.y = Math.max(0, -velocity.y * 0.12);
    }
    energy += velocity.lengthSq();
    b.prev.copy(p);
    p.add(velocity);
    p.y -= 9.81 * dt * dt;
  }
  for (let it = 0; it < 9; it++) {
    for (let [i, j, l] of constraints) solve(q[i].pos, q[j].pos, l);
    for (let j of [5, 11]) {
      for (let i of [j, j + 3]) {
        let l = i == j ? 0.49 : 0.256;
        if (q[i].pos.distanceTo(q[i + 2].pos) < l)
          solve(q[i].pos, q[i + 2].pos, l);
        let mid = q[i + 1].pos;
        let forward = delta
          .subVectors(q[4].pos, q[0].pos)
          .cross(velocity.subVectors(q[8].pos, q[14].pos))
          .normalize();
        let bend =
          velocity
            .lerpVectors(q[i].pos, q[i + 2].pos, 0.5)
            .sub(mid)
            .dot(forward) * (i == j ? 1 : -1);
        if (bend > 0.015)
          mid.addScaledVector(forward, (i == j ? 1 : -1) * bend * 0.46);
      }
    }
    for (let b of q) wall(b.pos, b.r);
  }
  for (let i = 0; i < 17; i++)
    a.pts[i].copy(a.base.worldToLocal(q[i].pos.clone()));
  rag.still = energy < 0.00012 ? rag.still + 1 : 0;
  rag.sleep = rag.still > 18;
}
export function collide(people, rng, onFall, onHit) {
  for (let a of people) {
    if (!a.rag || a.rag.sleep) continue;
    for (let other of people) {
      if (
        a === other ||
        (other.rag && a.id > other.id) ||
        Math.abs(a.z - other.z) > 2
      )
        continue;
      let impact = 0,
        s = Math.sign(other.x - a.x) || 1;
      for (let j of [0, 2, 4, 6, 12]) {
        let p = other.rag ? other.rag.q[j].pos : world(other, j);
        for (let i of [0, 2, 4, 8, 10, 14, 16]) {
          let b = a.rag.q[i],
            d = b.pos.distanceTo(p),
            r = b.r + radii[j] * other.size;
          if (d >= r || d < 0.0001) continue;
          let n = delta.subVectors(b.pos, p).normalize();
          impact = Math.max(
            impact,
            Math.max(0, -velocity.subVectors(b.pos, b.prev).dot(n) / dt) +
              (r - d) * 8,
          );
          b.pos.addScaledVector(n, (r - d) * (other.rag ? 0.45 : 0.8));
          if (other.rag) {
            p.addScaledVector(n, -(r - d) * 0.45);
            other.rag.sleep = false;
          }
        }
      }
      if (impact > 0.12 && !other.rag) {
        if (!other.hit) onHit(other, impact);
        other.hit = 1;
        other.shock = (other.shock || 0) * 0.72 + impact;
        if (other.id != 7 && other.id != 8 && other.shock > other.threshold) {
          fall(other, s * (1 + Math.min(1.7, impact)), -1 - rng() * 1.35);
          onFall(other);
        }
      }
    }
  }
}
