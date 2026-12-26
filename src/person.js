import { joint, V, loft, oval, box, ring, rod, Y, clamp } from "./render.js";
const ink = 0x201c2a,
  white = 0xf4f6fa,
  tieBlue = 0x1559b2;
// id 0 pelvis, 1 waist, 2 chest, 3 neck, 4 head. Each side has hip,knee,ankle,shoulder,elbow,palm.
export function person(id, x, z, size, shirt, pants, hair, skin, style) {
  let base = joint();
  base.batch = true;
  base.position.set(x, 0, z);
  base.scale.setScalar(size);
  base.bound = V(x, 0.96, z);
  let hero = !id,
    n = hero ? 20 : id < 3 ? 10 : 7,
    b = Array.from({ length: 17 }, () => joint(base));
  let hip = b[0],
    waist = b[1],
    chest = b[2],
    head = b[4],
    eyes = [],
    brows = [],
    pupils = [];
  oval(hip, pants, 0, -0.023, 0, 0.181, 0.123, 0.123, n);
  loft(
    waist,
    shirt,
    [
      [-0.135, 0.156],
      [-0.1, 0.166],
      [-0.075, 0.168],
      [0, 0.164],
      [0.074, 0.159],
      [0.16, 0.168],
      [0.203, 0.156],
    ],
    0.714,
    n,
  );
  rod(hip, ink, 0, 0.022, 0, 0.172, 0.05).scale.z = 0.123;
  box(hip, 0xced6d4, 0, 0.02, 0.126, 0.069, 0.04, 0.009, 1);
  loft(
    chest,
    shirt,
    [
      [-0.05, 0.161],
      [0.01, 0.165],
      [0.128, 0.196],
      [0.204, 0.203],
      [0.24, 0.164],
      [0.263, 0.075],
    ],
    0.665,
    n,
  );
  rod(b[3], skin, 0, 0.02, 0, 0.071, 0.146);
  let tie = joint(chest, 0.005, 0.215, 0.151),
    badge = joint(chest, 0.105, 0.125, 0.118);
  if (hero || id == 6 || id == 2) {
    for (let s of [-1, 1])
      box(
        chest,
        white,
        0.058 * s,
        0.227,
        0.101,
        0.081,
        0.094,
        0.034,
      ).rotation.z = 0.56 * s;
    oval(chest, hero ? tieBlue : 0x972644, 0, 0.21, 0.134, 0.033, 0.035, 0.027);
    loft(
      tie,
      hero ? tieBlue : 0xa33632,
      [
        [-0.408, 0.001],
        [-0.37, 0.045],
        [-0.095, 0.029],
        [0, 0.018],
      ],
      0.24,
    );
    for (let i = 0; i < 4; i++)
      oval(
        chest,
        0xa9bed2,
        0.025,
        0.13 - 0.052 * i,
        0.132 - 0.006 * i,
        0.007,
        0.007,
        0.004,
        6,
      );
  }
  if (hero) {
    box(badge, 0x60778f, 0, -0.056, 0, 0.083, 0.116, 0.012);
    box(badge, white, 0, -0.06, 0.01, 0.071, 0.09, 0.006);
    box(badge, tieBlue, 0, -0.033, 0.015, 0.07, 0.019, 0.005);
    oval(badge, 0xe69270, 0, -0.066, 0.017, 0.014, 0.014, 0.006, 6);
    box(badge, ink, 0, -0.091, 0.016, 0.041, 0.005, 0.005);
  }
  let cheek = 0xe28b71;
  head.scale.x = 1 + 0.07 * Math.sin(id * 5);
  loft(
    head,
    skin,
    [
      [-0.158, 0],
      [-0.15, 0.061],
      [-0.128, 0.098],
      [-0.086, 0.127],
      [-0.018, 0.147],
      [0.065, 0.15],
      [0.117, 0.129],
      [0.153, 0.077],
      [0.16, 0],
    ],
    0.946,
    n + 4,
  );
  oval(head, hair, 0, 0.079, -0.024, 0.164, 0.129, 0.15, n);
  oval(head, hair, 0, 0.02, -0.084, 0.152, 0.141, 0.086, n);
  for (let i = -3; i <= 3; i++) {
    let t = i * 0.038;
    let a = oval(
      head,
      hair,
      t,
      0.14 - 0.025 * Math.abs(i) + 0.012 * Math.sin(i * 3.7 + id),
      0.091 - 0.006 * i * i,
      0.049,
      0.073 + 0.014 * Math.cos(i + id),
      0.055,
      hero ? 12 : 7,
    );
    a.rotation.z = style == 2 ? -0.2 * i : -0.67 + 0.15 * Math.sin(i);
  }
  if (style == 1) oval(head, hair, 0, 0.148, -0.14, 0.092, 0.091, 0.086);
  if (style == 2) oval(head, hair, 0, -0.07, -0.09, 0.18, 0.225, 0.127);
  if (style == 3) oval(head, shirt, 0, 0.135, 0.086, 0.18, 0.041, 0.16);
  for (let s of [-1, 1]) {
    oval(head, skin, s * 0.145, -0.026, 0, 0.04, 0.055, 0.031, n);
    oval(head, cheek, s * 0.155, -0.025, 0.022, 0.019, 0.034, 0.011, 8);
    oval(
      head,
      hair,
      s * 0.137,
      0.057,
      0.033,
      0.023,
      0.084,
      0.047,
      8,
    ).rotation.x = -0.15;
    let e = joint(head, s * 0.062, -0.014, 0.122);
    e.rotation.y = 0.32 * s;
    eyes.push(e);
    oval(
      head,
      0xbe786a,
      s * 0.063,
      -0.044,
      0.118,
      0.039,
      0.01,
      0.009,
      8,
    ).rotation.y = 0.4 * s;
    oval(e, ink, 0, 0.004, 0, 0.041, 0.035, 0.014, n);
    oval(e, 0xfffaf4, 0, 0, 0.002, 0.041, 0.034, 0.016, n);
    let pupil = joint(e, 0, 0, 0.015);
    pupils.push(pupil);
    oval(pupil, 0x321f20, 0, 0, 0, 0.019, 0.026, 0.009, n);
    oval(pupil, 0x100f1a, 0, 0, 0.006, 0.012, 0.019, 0.006, 8);
    oval(pupil, white, -0.006, 0.009, 0.012, 0.005, 0.006, 0.003, 6, 2);
    let br = joint(head, s * 0.063, 0.036, 0.133);
    br.rotation.y = 0.36 * s;
    brows.push(br);
    oval(br, hair, 0, 0, 0, 0.047, 0.011, 0.009, 8);
    if (id == 2 || id == 4 || id == 6)
      ring(head, ink, s * 0.064, -0.015, 0.147, 0.05, 0.005);
    let j = s < 0 ? 5 : 11;
    loft(
      b[j],
      pants,
      [
        [-0.037, 0.051],
        [0.033, 0.073],
        [0.25, 0.084],
        [0.38, 0.094],
        [0.435, 0.07],
      ],
      1,
      n,
    );
    loft(
      b[j + 1],
      pants,
      [
        [-0.019, 0.061],
        [0.05, 0.069],
        [0.199, 0.071],
        [0.36, 0.069],
        [0.435, 0.056],
      ],
      1,
      n,
    );
    oval(b[j + 2], ink, 0, -0.028, 0.052, 0.08, 0.064, 0.155, n);
    oval(b[j + 2], 0x10101a, 0, -0.065, 0.058, 0.083, 0.03, 0.153, 10);
    oval(b[j + 2], 0x403340, 0, 0.001, 0.071, 0.07, 0.036, 0.07, 8);
    oval(b[j + 3], shirt, 0, 0.004, 0, 0.075, 0.066, 0.078, n);
    loft(
      b[j + 4],
      shirt,
      [
        [-0.042, 0.042],
        [0, 0.061],
        [0.17, 0.069],
        [0.277, 0.074],
        [0.32, 0.045],
      ],
      0.99,
      n,
    );
    loft(
      b[j + 5],
      shirt,
      [
        [0.023, 0.051],
        [0.083, 0.05],
        [0.216, 0.062],
        [0.281, 0.06],
        [0.309, 0.046],
      ],
      1,
      n,
    );
    rod(b[j + 5], hero ? 0xdce4f1 : shirt, 0, 0.055, 0, 0.056, 0.055);
    if (hero && s > 0) {
      rod(b[j + 5], ink, 0, 0.01, 0, 0.049, 0.033);
      oval(b[j + 5], 0x78bbd0, 0.04, 0.011, 0.023, 0.023, 0.026, 0.022, 10, 1);
    }
    let palm = joint(base);
    b.push(palm);
    oval(palm, skin, 0, -0.034, 0, 0.043, 0.064, 0.048, n);
    oval(
      palm,
      skin,
      -s * 0.03,
      -0.031,
      0.037,
      0.024,
      0.048,
      0.021,
      8,
    ).rotation.z = -s * 0.45;
    if (hero)
      for (let k = 0; k < 4; k++)
        oval(
          palm,
          skin,
          0,
          -0.084 + 0.006 * Math.abs(k - 1),
          0.033 - k * 0.021,
          0.025,
          0.041,
          0.013,
          8,
        );
  }
  oval(head, skin, 0, -0.04, 0.134, 0.024, 0.044, 0.021, n);
  oval(head, 0xf59a73, 0, -0.056, 0.148, 0.029, 0.02, 0.021, n);
  let mouth = joint(head, 0, -0.101, 0.11);
  oval(mouth, 0x54232a, 0, 0, 0, 0.039, 0.022, 0.012, n);
  oval(mouth, 0xe66b68, 0, -0.011, 0.009, 0.023, 0.009, 0.005, 8);
  let pts = Array.from({ length: 17 }, () => V());
  return {
    id,
    x,
    z,
    size,
    base,
    b,
    eyes,
    brows,
    pupils,
    mouth,
    tie,
    badge,
    pts,
    look: 0,
    fear: 0,
    blink: 1 + id * 0.37,
    state: "Idle",
    offset: 0,
  };
}
const axis = V();
export function pose(a, dt, t, angle, velocity, mood, gaze, down) {
  let { b, pts: p } = a;
  for (let i = 0; i < 17; i++) b[i].position.copy(p[i]);
  function point(i, j) {
    b[i].quaternion.setFromUnitVectors(
      Y,
      axis.subVectors(p[j], p[i]).normalize(),
    );
  }
  point(0, 1);
  point(1, 2);
  point(2, 3);
  point(3, 4);
  for (let j of [5, 11]) {
    point(j + 1, j);
    b[j].quaternion.copy(b[j + 1].quaternion);
    b[j].position.copy(p[j + 1]);
    b[j + 1].position.copy(p[j + 2]);
    b[j + 1].quaternion.setFromUnitVectors(
      Y,
      axis.subVectors(p[j + 1], p[j + 2]).normalize(),
    );
    point(j + 4, j + 3);
    point(j + 5, j + 4);
    let palm = b[j == 5 ? 17 : 18];
    palm.position.copy(p[j + 5]);
    palm.quaternion.copy(b[j + 5].quaternion);
    palm.rotateX(0.23);
    b[j + 2].rotation.set(
      a.rag ? b[j + 1].rotation.x * 0.35 : 0,
      j == 5 ? -0.14 : 0.14,
      a.rag ? b[j + 1].rotation.z * 0.6 : 0,
    );
  }
  a.fear += (mood - a.fear) * Math.min(1, dt * 10);
  a.look += (gaze - a.look) * Math.min(1, dt * 6);
  let f = a.fear;
  b[4].rotation.set(
    down + 0.026 * Math.sin(2 * t),
    a.look * 0.4,
    a.rag ? b[3].rotation.z * 0.77 : -angle * 0.52 + velocity * 0.13,
    "ZXY",
  );
  a.blink -= dt;
  if (a.blink < 0) a.blink = 2.4 + 1.3 * Math.sin(t * 42 + a.id);
  a.eyes.forEach((e, i) => {
    e.scale.y = a.blink < 0.105 ? 0.08 : 0.71 + f * 0.58;
    a.pupils[i].position.x = 0.014 * a.look;
    a.pupils[i].position.y = -down * 0.021;
    a.pupils[i].scale.setScalar(1 - 0.36 * f);
    let br = a.brows[i];
    br.position.y = 0.029 + 0.031 * f + (i ? 0.008 : 0) * Math.cos(t * 2);
    br.rotation.z = (i ? 1 : -1) * (-0.09 - 0.36 * f + 0.35 * Math.sin(f * 5));
  });
  a.mouth.rotation.z = 0.12 * Math.cos(t * 1.7);
  a.mouth.scale.set(1 - 0.31 * f, 0.24 + 1.34 * f * f, 1);
  a.mouth.position.x = 0.013 * Math.sin(t * 1.8);
  a.tie.rotation.set(
    -0.055 - 0.12 * Math.abs(velocity),
    0,
    clamp(angle * 0.8 - velocity * 0.34 + 0.07 * Math.sin(t * 4)),
  );
  a.badge.position.z = 0.138;
  a.badge.rotation.z = angle * 0.66 - 0.43 * velocity;
}
