import { open } from "./open.js";
import assert from "node:assert/strict";
let [p, b] = await open();
try {
  await p.evaluate(() => {
    lab.stop();
    lab.begin(true, 12);
    for (let i = 0; i < 110; i++) lab.tick(0);
    lab.draw();
    window.ext = document
      .querySelector("canvas")
      .getContext("webgl")
      .getExtension("WEBGL_lose_context");
    ext.loseContext();
  });
  await p.waitForFunction(() => lab.data.state === "paused");
  await p.evaluate(() => {
    document
      .querySelector("canvas")
      .addEventListener("webglcontextrestored", () => (window.restored = true));
    ext.restoreContext();
  });
  await p.waitForFunction(() => window.restored);
  await p.tap("#primary");
  let r = await p.evaluate(() => {
    lab.draw();
    return lab.data;
  });
  console.log(r.state, r.g.t, r.perf);
  assert(r.state === "play" && Math.abs(r.g.t - 110 / 60) < 0.01);
} finally {
  await b.close();
}
