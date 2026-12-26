import { open } from "./open.js";
let [p, b] = await open();
try {
  await p.evaluate(() => lab.stop());
  await p.screenshot({ path: "checks/home.png" });
  console.log(
    await p.evaluate(() => {
      lab.begin(true, 12);
      for (let i = 0; i < 180; i++) lab.tick(0);
      lab.draw();
      return lab.data;
    }),
  );
  await p.screenshot({ path: "checks/play.png" });
  console.log(
    await p.evaluate(() => {
      let a = [];
      for (let i = 0; i < 20; i++) {
        lab.begin(true, i + 1);
        for (let j = 0; j < 220; j++) lab.tick(i % 2 ? 1 : -1);
        let { g } = lab.data;
        a.push([g.fallen, g.dropped, g.left]);
      }
      lab.draw();
      return a;
    }),
  );
} finally {
  await b.close();
}
