import { open } from "./open.js";
let [p, b] = await open("web");
try {
  console.log(
    "RAF",
    await p.evaluate(async () => {
      let ts = [];
      for (let i = 0; i < 26; i++)
        ts.push(await new Promise(requestAnimationFrame));
      let a = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b);
      return {
        frames: a.length,
        ms: ts[25] - ts[0],
        fps: 25000 / (ts[25] - ts[0]),
        median: a[12],
        p95: a[23],
        width: document.querySelector("canvas").width,
      };
    }),
  );
} finally {
  await b.close();
}
