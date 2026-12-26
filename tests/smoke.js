import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (let name of ["web", "xhs", "fallback"]) {
    let p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    let errors = [],
      requests = [];
    p.on("request", (r) => requests.push(r.url()));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    if (name === "fallback")
      await p.addInitScript(() => {
        let old = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl" ? null : old.call(this, type, ...args);
        };
      });
    let t = Date.now();
    await p.goto(
      "http://127.0.0.1:3123/" + (name === "xhs" ? name : "web") + "/",
    );
    await p.waitForSelector("#start:enabled");
    console.log(name, "ready ms", Date.now() - t);
    await p.tap("#start");
    await p.keyboard.down("ArrowRight");
    await p.waitForSelector("#overlay:not([hidden])", { timeout: 90000 });
    console.log(
      await p.locator("#title").innerText(),
      await p.locator("#stats").innerText(),
    );
    assert.equal(await p.locator("#title").innerText(), "本次事故报告");
    await p.keyboard.up("ArrowRight");
    await p.tap("#primary");
    assert(await p.isVisible("#hud"));
    await p.tap("#pause");
    await p.tap("#back");
    assert(await p.isVisible("#home"));
    console.log({ errors, requests });
    assert(
      errors.length === 0 &&
        requests.every((r) => r.startsWith("http://127.0.0.1:3123/")),
    );
    await p.close();
  }
} finally {
  await b.close();
}
