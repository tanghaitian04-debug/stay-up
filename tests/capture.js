import { open } from "./open.js";
let [p, b] = await open("dist", 2);
async function snap(name) {
  await p.screenshot({ path: "output/shots/" + name + ".png" });
}
try {
  await p.evaluate(() => lab.stop());
  await snap("01-home");
  await p.evaluate(() => {
    document.querySelector("main").hidden = true;
    lab.camera.position.set(0.07, 1.58, 1.33);
    lab.camera.lookAt(0, 1.43, 0);
    lab.draw(true);
  });
  await snap("02-portrait");
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForTimeout(350);
  await p.evaluate(() => {
    lab.camera.aspect = 844 / 390;
    lab.camera.fov = 45;
    lab.camera.updateProjectionMatrix();
    lab.camera.position.set(0, 1.51, 3.64);
    lab.camera.lookAt(0, 1.12, -0.6);
    lab.draw(true);
  });
  await snap("03-metro");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(350);
  await p.evaluate(() => {
    document.querySelector("main").hidden = false;
    lab.begin(true, 17);
  });
  for (let [i, n] of [
    [225, "04-play"],
    [268, "05-lean"],
    [293, "06-spill"],
    [327, "07-chain"],
    [450, "08-report"],
  ]) {
    console.log(
      n,
      await p.evaluate((i) => {
        while ((window.j || 0) < i) {
          window.j = (window.j || 0) + 1;
          lab.tick(j < 226 ? 0 : -1);
        }
        lab.draw();
        let { g, state } = lab.data;
        return [state, g.angle, g.fallen, g.elapsed, g.left];
      }, i),
    );
    await snap(n);
  }
  console.log(
    await p.evaluate(() => {
      lab.begin(true, 19);
      for (let i = 0; i < 1900; i++) {
        let { g } = lab.data;
        lab.tick(-g.angle * 2.3 - g.v * 0.46);
      }
      lab.draw();
      return lab.data;
    }),
  );
  await snap("09-win");
} finally {
  await b.close();
}
