// Brow cant, jaw opening, gaze height and head pitch for the ten acting beats
const poses = [
  [0.08, 0.14, 0, 0.05],
  [-0.12, 0.11, 0, 0],
  [0.44, 0.32, 0.001, -0.035],
  [-0.4, 0.91, 0.005, -0.11],
  [-0.16, 0.36, 0, 0.025],
  [0.34, 0.51, -0.005, 0.1],
  [-0.48, 1.36, 0.004, -0.09],
  [-0.61, 1.63, 0.008, -0.14],
  [0.29, 0.22, -0.006, 0.15],
  [-0.1, 0.32, 0, -0.055],
];
export function act(a, g, state) {
  let r = Math.abs(g.angle),
    v = Math.abs(g.v);
  let i = a.rag
    ? a.rag.age > 1.18
      ? 8
      : 7
    : state == "win"
      ? 9
      : r > 0.49
        ? 6
        : r > 0.33
          ? 5
          : v > 0.51
            ? 3
            : r > 0.18
              ? 4
              : Math.abs(g.acc) > 0.34
                ? 2
                : g.t > 2 && g.t < 4
                  ? 1
                  : 0;
  a.expression = i;
  let vals = a.face || (a.face = poses[0].slice());
  for (let j = 0; j < 4; j++) vals[j] += (poses[i][j] - vals[j]) * 0.13;
  a.mouth.scale.y = vals[1];
  a.mouth.rotation.z = i === 8 ? 0.31 : 0;
  a.b[4].rotation.x += vals[3];
  a.eyes.forEach((e, j) => {
    a.brows[j].rotation.z += (j ? 1 : -1) * vals[0] * 0.75;
    a.pupils[j].position.y += vals[2];
  });
}
