import { open } from "./open.js";
let [p, b] = await open();
console.log(
  await p.evaluate(() => {
    lab.stop();
    let r = [];
    for (let seed = 1; seed < 45; seed++) {
      lab.begin(true, seed);
      for (let j = 1; j <= 327; j++) lab.tick(j < 226 ? 0 : -1);
      let { g } = lab.data;
      if (g.fallen >= 2) r.push([seed, g.fallen]);
    }
    return r;
  }),
);
await b.close();
