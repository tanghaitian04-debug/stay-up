import { open } from "./open.js";
let [p, b] = await open();
try {
  await p.evaluate(() => lab.stop());
  for (let i = 0; i < 110; i++) {
    await p.evaluate((i) => {
      if (i === 12) lab.begin(true, 17);
      for (
        let j = 0;
        j < (lab.data.state === "fall" && lab.data.g.elapsed < 0.43 ? 3 : 6);
        j++
      )
        lab.tick(i < 50 ? 0 : -1);
      lab.draw();
    }, i);
    await p.screenshot({
      type: "jpeg",
      quality: 88,
      path: "frames/" + String(i).padStart(3, "0") + ".jpg",
    });
  }
} finally {
  await b.close();
}
