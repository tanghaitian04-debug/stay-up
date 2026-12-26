import { step, reset } from "../src/balance.js";
import { train } from "../src/level.js";
for (let mode = 0; mode < 4; mode++)
  for (let fps of [12, 30, 60, 120]) {
    let g = reset(1),
      acc = 0;
    outer: for (let i = 0; i < fps * 30; i++) {
      acc += 60 / fps;
      while (acc >= 1) {
        acc--;
        if (
          step(
            g,
            [0, -1, 1, -g.angle * 1.65 - g.v * 0.49][mode],
            train(g, () => {}),
          )
        )
          break outer;
      }
    }
    console.log(mode, fps, g.t, g.angle, g.max);
  }
