import { open } from "./open.js";
import assert from "node:assert/strict";
let [p, b] = await open();
let errors = [];
p.on("pageerror", (e) => errors.push(e.message));
try {
  await p.evaluate(() => lab.stop());
  for (let [width, height] of [
    [375, 812],
    [390, 844],
    [393, 852],
    [402, 874],
    [430, 932],
    [360, 800],
    [412, 915],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(120);
    let r = await p.evaluate(() => {
      lab.draw();
      let box = document.querySelector("#start").getBoundingClientRect(),
        can = document.querySelector("canvas");
      return [
        can.width,
        can.height,
        box.right <= innerWidth && box.bottom <= innerHeight && box.left >= 0,
        lab.data.perf,
      ];
    });
    console.log(width, height, ...r);
    assert(r[2] && r[3].calls > 0);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  console.log(
    "LOW",
    await p.evaluate(() => {
      lab.low();
      return lab.data.perf;
    }),
  );
  await p.tap("#start");
  let session = await p.context().newCDPSession(p);
  async function touch(type, x) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: 590 }] : [],
    });
    await p.waitForTimeout(180);
  }
  await touch("touchStart", 190);
  await touch("touchMove", 305);
  await p.waitForFunction(() => lab.input.read() > 0.85);
  await touch("touchMove", 80);
  await p.waitForFunction(() => lab.input.read() < -0.85);
  await touch("touchEnd");
  await p.tap("#pause");
  assert.equal(await p.evaluate(() => lab.data.state), "paused");
  await p.tap("#primary");
  await p.tap("#audio");
  assert.equal(await p.getAttribute("#audio", "aria-label"), "开启声音");
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  assert.equal(await p.evaluate(() => lab.data.state), "paused");
  await p.tap("#primary");
  console.log("touch pause mute hidden OK");
  let results = await p.evaluate(() => {
    let out = [];
    for (let i = 1; i <= 20; i++) {
      lab.begin(true, i);
      if (
        lab.data.g.dropped ||
        lab.stuff.stains.some((m) => m.visible) ||
        lab.people.some((a) => a.rag)
      )
        throw Error("reset");
      for (let j = 0; j < 210; j++) lab.tick(i % 2 ? -1 : 1);
      let { g, state } = lab.data;
      if (
        state !== "result" ||
        g.side !== (i % 2 ? -1 : 1) ||
        g.fallen !== lab.people.filter((a) => a.rag).length - 1 ||
        g.dropped !== lab.stuff.objects.filter((o) => o.free).length ||
        g.left !== 0 ||
        lab.people.some((a) => a.pts.some((p) => !Number.isFinite(p.length())))
      )
        throw Error("fall");
      out.push([g.side, g.fallen, g.dropped]);
    }
    lab.begin(true, 6);
    while (lab.data.state === "play") lab.tick(0);
    let idle = lab.data.g.t;
    lab.begin(true, 19);
    for (let j = 0; j < 1900; j++) {
      let { g } = lab.data;
      lab.tick(-g.angle * 2.3 - g.v * 0.46);
    }
    let { g } = lab.data;
    return {
      out,
      idle,
      time: g.t,
      stars: g.stars,
      saves: g.saves,
      left: g.left,
    };
  });
  assert(results.out.some((v) => v[1] >= 2));
  assert(results.idle < 30 && results.time === 30 && results.saves > 0);
  console.log(JSON.stringify(results));
  assert.equal(errors.length, 0);
  await p.tap("#primary");
  assert.equal(await p.evaluate(() => lab.data.state), "play");
  console.log("restart OK");
} finally {
  await b.close();
}
