import { V, joint, rod, box, oval, ring, clamp } from "./render.js";
import { world } from "./ragdoll.js";
import { dt } from "./balance.js";
const brown = 0x783414,
  cream = 0xfff2cd,
  dark = 0x292434;
export function props(people) {
  let root = joint();
  root.batch = true;
  let objects = [];
  function item(owner, node, r, mass, name, x = 0, y = 0, z = 0) {
    let mesh = joint(root);
    objects.push({
      owner: people[owner],
      node,
      r,
      mass,
      name,
      offset: V(x, y, z),
      mesh,
      v: V(),
      spin: V(),
      prev: V(),
    });
    return mesh;
  }
  let cup = item(0, 10, 0.091, 0.32, "cup", -0.038, 0.015, 0.067);
  rod(cup, cream, 0, -0.011, 0, 0.071, 0.158, 5, 0.05);
  ring(cup, cream, 0, 0.074, 0, 0.069, 0.008).rotation.x = 1.571;
  rod(cup, 0xe36928, 0, 0, 0, 0.067, 0.083, 0, 0.059);
  oval(cup, cream, 0, 0, 0.064, 0.024, 0.025, 0.004, 10);
  let lid = item(0, 10, 0.068, 0.015, "lid");
  ring(lid, dark, 0, 0, 0, 0.072, 0.008).rotation.x = 1.571;
  let liquid = joint(root);
  rod(liquid, brown, 0, 0, 0, 0.067, 0.008);
  let phone = item(1, 10, 0.078, 0.18, "phone", 0.012, 0.066, 0.028);
  box(phone, 0x253446, 0, 0, 0, 0.093, 0.167, 0.019);
  box(phone, 0x68cddc, 0, 0, 0.011, 0.082, 0.146, 0.006, 2);
  let bag = item(2, 16, 0.154, 2.3, "case", 0, -0.178, 0);
  box(bag, 0x662f23, 0, 0, 0, 0.326, 0.224, 0.115);
  box(bag, 0xc08550, 0, 0.03, 0.058, 0.33, 0.018, 0.012);
  ring(bag, dark, 0, 0.128, 0, 0.054, 0.012);
  let ear = item(3, 4, 0.117, 0.2, "ear");
  ring(ear, dark, 0, 0.025, 0, 0.174, 0.02);
  for (let s of [-1, 1])
    oval(ear, 0xfaae36, s * 0.17, 0, 0, 0.046, 0.068, 0.066);
  let pack = item(4, 2, 0.21, 1.4, "pack", 0, 0, -0.14);
  oval(pack, 0x295a82, 0, 0, 0, 0.218, 0.267, 0.136);
  let shopping = item(5, 10, 0.17, 0.9, "bag", 0, -0.18, 0);
  box(shopping, 0xf6b657, 0, 0, 0, 0.26, 0.3, 0.157);
  ring(shopping, cream, 0, 0.16, 0, 0.067, 0.009);
  rod(item(6, 10, 0.11, 0.38, "bottle"), 0x50b9c6, 0, 0, 0, 0.049, 0.22);
  box(item(7, 10, 0.14, 0.08, "paper"), 0xdbe0db, 0, 0, 0, 0.31, 0.24, 0.01);
  let badge = item(0, 2, 0.065, 0.04, "badge");
  box(badge, cream, 0, 0, 0, 0.09, 0.118, 0.011);
  box(badge, 0x227dc2, 0, 0.033, 0.007, 0.089, 0.025, 0.01);
  let drops = Array.from({ length: 52 }, () => ({ m: ovalBone(), v: V() })),
    stains = Array.from({ length: 26 }, () => {
      let m = joint(root);
      oval(m, 0x60301b, 0, 0, 0, 1, 0.002, 0.68, 9);
      return m;
    });
  function ovalBone() {
    let m = joint(root);
    oval(m, 0xa24614, 0, 0, 0, 0.021, 0.041, 0.021, 6);
    return m;
  }
  let wave, rate, level, idx, splash, cupTilt, tiltV;
  function reset() {
    wave = rate = idx = splash = cupTilt = tiltV = 0;
    level = 1;
    for (let o of objects) {
      o.free = o.sleep = o.ready = false;
      o.mesh.visible = o.name != "badge";
      o.mesh.rotation.set(0, 0, 0);
      o.v.setScalar(0);
      o.spin.setScalar(0);
    }
    for (let d of drops) d.m.visible = false;
    for (let m of stains) m.visible = false;
    people[0].badge.visible = true;
  }
  function update(g, rng, sound, quality) {
    let h = people[0],
      fall = h.rag,
      ground = false;
    for (let o of objects) {
      let { mesh: m, owner: a, v, r, name } = o,
        p = m.position;
      if (
        (!o.free && a.rag && a.rag.age > 0.058 && name != "ear") ||
        (!o.free && a.rag && a.rag.age > 0.26)
      ) {
        o.free = true;
        g.dropped++;
        m.visible = true;
        if (name == "badge") h.badge.visible = false;
        v.clampLength(0, 4);
        v.y += 1 + rng();
        o.spin.set(rng() * 8, 2, (rng() - 0.5) * 13);
      }
      if (o.free) {
        if (o.sleep) continue;
        v.y -= 9.81 * dt;
        v.multiplyScalar(0.996);
        p.addScaledVector(v, dt);
        m.rotation.x += dt * o.spin.x;
        m.rotation.z += dt * o.spin.z;
        for (let i of ["x", "z"])
          if (Math.abs(p[i]) > (i == "x" ? 1.33 : 6)) {
            p[i] = Math.sign(p[i]) * (i == "x" ? 1.33 : 6);
            v[i] *= -0.46;
          }
        for (let b of people) {
          if (b === a) continue;
          let head = world(b, 2),
            d = p.distanceTo(head);
          if (d < r + 0.18) {
            let n = p.clone().sub(head).normalize();
            p.addScaledVector(n, r + 0.18 - d);
            v.reflect(n).multiplyScalar(0.64);
            b.hit = 0.78;
          }
        }
        if (p.y <= r) {
          p.y = r;
          if (v.y < -0.7)
            sound(name, Math.min(1, -v.y * 0.18 * Math.sqrt(o.mass + 0.3)));
          v.y *= -0.35;
          v.x *= 0.79;
          v.z *= 0.79;
          o.spin.multiplyScalar(0.76);
          if (v.length() < 0.13) o.sleep = true;
          if (name == "cup") ground = true;
        }
      } else {
        o.prev.copy(p);
        p.copy(world(a, o.node)).add(o.offset);
        m.rotation.y = a.base.rotation.y;
        if (name == "badge") p.add(V(0.102, 0.063, 0.15));
        if (name == "cup") {
          tiltV +=
            ((-g.angle * 0.92 - 0.36 * g.v - cupTilt) * 56 - tiltV * 8) * dt;
          cupTilt += tiltV * dt;
          m.rotation.z = cupTilt;
        } else if (name == "lid") {
          p.set(0, 0.091, 0).applyQuaternion(cup.quaternion).add(cup.position);
          m.quaternion.copy(cup.quaternion);
        }
        if (o.ready) v.subVectors(p, o.prev).multiplyScalar(60);
        o.ready = true;
      }
    }
    rate +=
      (-wave * 61 -
        rate * 5 +
        g.acc * 11 +
        g.jerk * 0.48 +
        tiltV * 6 +
        (ground ? 40 : 0)) *
      dt;
    wave = clamp(wave + rate * dt, -0.7, 0.7);
    liquid.visible = level > 0;
    liquid.position
      .set(0, 0.077 - (1 - level) * 0.15, 0)
      .applyQuaternion(cup.quaternion)
      .add(cup.position);
    liquid.rotation.z = wave;
    liquid.scale.x = liquid.scale.z = 0.78 + 0.21 * level;
    let slope = wave - cup.rotation.z,
      excess = Math.abs(Math.sin(slope)) * 0.069 - (0.012 + 0.15 * (1 - level));
    if (objects[0].free) excess = Math.max(excess, 0.09);
    splash -= dt;
    if (excess > 0 && level > 0 && splash < 0) {
      splash = 0.023;
      let loss = Math.min(level, excess * 0.88);
      level -= loss;
      sound("splash", 0.33);
      let d = drops.find((d) => !d.m.visible);
      if (d) {
        d.m.visible = true;
        let sign = Math.sign(slope) || 1;
        d.m.position.copy(liquid.position);
        d.m.position.x += sign * 0.066;
        d.v
          .copy(objects[0].v)
          .multiplyScalar(0.63)
          .add(
            V(
              sign * (0.24 + rng() * 1.16),
              0.66 + rng() * 1.7,
              rng() * 1.6 - 0.91,
            ),
          );
        d.m.scale.setScalar(0.55 + rng() * 0.82);
      }
    }
    g.left = level;
    g.cupWeight = 0.082 + 0.238 * level;
    g.wave = wave;
    g.friction = 1;
    for (let d of drops)
      if (d.m.visible) {
        let p = d.m.position;
        d.v.y -= 9.81 * dt;
        p.addScaledVector(d.v, dt);
        d.m.rotation.z = -Math.atan2(d.v.x, d.v.y);
        if (Math.abs(p.x) > 1.45) {
          p.x = clamp(p.x, -1.44, 1.44);
          d.v.x *= -0.3;
        }
        for (let a of people)
          if (a.id && world(a, 2).distanceTo(p) < 0.28) {
            a.hit = 1;
            g.splashed = true;
            d.v.x *= 0.4;
          }
        if (p.y < 0.01) {
          let m = stains[idx++ % stains.length];
          m.visible = true;
          m.position.set(p.x, 0.004, p.z);
          m.scale.setScalar(0.075 + rng() * 0.138);
          d.m.visible = false;
          sound("wet", 0.18);
        }
      }
    for (let m of stains)
      if (
        m.visible &&
        Math.abs(m.position.z) < 0.16 &&
        Math.abs(Math.abs(m.position.x) - 0.16) < m.scale.x
      )
        g.friction = 0.69;
  }
  return { reset, update, cup, objects, drops, stains };
}
