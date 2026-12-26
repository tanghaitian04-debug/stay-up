import { joint, box, rod, ring, sign, oval } from "./render.js";
export function metro() {
  let a = joint(),
    handles = [],
    doors = [],
    milk = 0xe4e3db,
    navy = 0x243751,
    steel = 0xb3c2ca,
    light = 0xfff7d7,
    blue = 0x287fc1,
    gold = 0xffae24;
  a.batch = true;
  box(a, 0x475263, 0, -0.06, -4, 3.4, 0.12, 17, 4);
  box(a, milk, 0, 2.53, -4, 3.4, 0.1, 17);
  for (let i = -12; i <= 4; i += 2)
    box(a, 0x35475a, 0, 0.0002, i, 3.4, 0.001, 0.008);
  for (let s of [-1, 1]) {
    const x = s * 1.61;
    box(a, milk, x, 1.22, -4, 0.08, 2.52, 17);
    box(a, navy, s * 1.56, 0.11, -4, 0.08, 0.22, 17);
    box(a, 0xb7c4c7, s * 1.29, 2.33, -4, 0.75, 0.28, 17).rotation.z = -s * 0.24;
    box(a, navy, s * 0.76, 2.46, -4, 0.39, 0.08, 17);
    box(a, light, s * 0.76, 2.416, -4, 0.31, 0.02, 17, 2);
    for (let j = 0; j < 5; j++)
      box(a, 0x6c7982, s * (0.2 + j * 0.041), 2.478, -4, 0.022, 0.01, 17);
    rod(a, steel, s * 0.63, 2.13, -4, 0.026, 16, 1).rotation.x = Math.PI / 2;
    for (let z = -11; z < 3; z += 0.72) {
      let b = joint(a, s * 0.63, 2.13, z);
      handles.push(b);
      rod(b, navy, 0, -0.085, 0, 0.019, 0.17);
      ring(b, gold, 0, -0.225, 0, 0.071, 0.014).rotation.y = s * 0.32;
    }
    for (let z of [-10, -5, 0]) {
      rod(a, steel, s * 0.91, 1.2, z - 1.05, 0.026, 2.4, 1);
      rod(a, steel, s * 0.63, 2.29, z - 0.4, 0.021, 0.34, 1);
      box(a, navy, x * 0.969, 1.23, z, 0.035, 2.34, 1.87);
      for (let d of [-1, 1]) {
        let door = joint(a, s * 1.525, 0, z + d * 0.438);
        doors.push([door, d, door.position.z]);
        box(door, milk, 0, 1.11, 0, 0.045, 2.21, 0.852);
        box(door, navy, -s * 0.03, 1.43, 0, 0.022, 0.95, 0.65);
        box(door, 0x152941, -s * 0.045, 1.43, 0, 0.012, 0.89, 0.59, 3);
        box(door, gold, -s * 0.05, 0.83, 0, 0.01, 0.07, 0.84);
        for (let i = -3; i <= 3; i++)
          box(
            door,
            navy,
            -s * 0.061,
            0.83,
            i * 0.118,
            0.01,
            0.07,
            0.04,
          ).rotation.x = 0.44;
      }
      box(a, navy, s * 1.54, 1.46, z + 2.5, 0.09, 0.96, 2.58);
      box(a, 0x12263c, s * 1.48, 1.46, z + 2.5, 0.02, 0.9, 2.49, 3);
      box(a, steel, s * 1.31, 0.32, z + 2.5, 0.59, 0.17, 2.88, 1);
      for (let i = -2; i <= 2; i++) {
        let t = z + 2.5 + i * 0.56;
        oval(a, blue, s * 1.28, 0.427, t, 0.34, 0.075, 0.304, 8);
        oval(a, 0x317cc1, s * 1.51, 0.69, t, 0.085, 0.37, 0.305, 8).rotation.z =
          -s * 0.15;
      }
      box(a, 0x069a9b, s * 1.45, 2.13, z + 2.5, 0.03, 0.056, 2.61);
      for (let i = -4; i <= 4; i++)
        rod(
          a,
          light,
          s * 1.42,
          2.13,
          z + 2.5 + i * 0.28,
          0.04,
          0.02,
          2,
        ).rotation.z = 1.571;
    }
    sign(
      a,
      s * 1.42,
      2.09,
      -2.5,
      2.4,
      0.24,
      "01   云 港   ● ━━ ● ━━ ●   平 安 路",
      "#097d87",
      "white",
      -s * 1.571,
    );
    sign(
      a,
      s * 1.41,
      1.46,
      -3.18,
      1.01,
      0.35,
      s > 0 ? "早 八 加 油 ！" : "今天，慢一点。",
      s > 0 ? "#ffb128" : "#2165b9",
      "white",
      -s * 1.571,
    );
  }
  box(a, milk, 0, 1.2, -12, 3.3, 2.5, 0.12);
  box(a, navy, 0, 1.05, -11.9, 1.65, 2.16, 0.12);
  box(a, 0x638295, 0, 1.02, -11.82, 1.34, 2, 0.1);
  box(a, milk, 0, 2.32, -2.33, 1.8, 0.38, 0.12);
  sign(
    a,
    0,
    2.3,
    -2.25,
    1.68,
    0.25,
    "➜  下一站   平安路",
    "#112638",
    "#9affe1",
  );
  let lamp = joint(a);
  box(lamp, 0x63ffb5, 0, 2.14, -2.24, 1.65, 0.034, 0.05, 2);
  return (swing, open) => {
    handles.forEach(
      (b, i) => (b.rotation.z = swing * (1 + 0.09 * Math.sin(i))),
    );
    doors.forEach(([b, d, z]) => (b.position.z = z + d * 0.82 * open));
    lamp.visible = open > 0;
  };
}
