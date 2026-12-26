import { chromium } from "playwright";
export async function open(dir = "dist", dpr = 1) {
  let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  let p = await b.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: dpr,
    hasTouch: true,
  });
  p.on("pageerror", (e) => console.log("ERROR", e));
  p.on("console", (e) => {
    if (["error", "warning"].includes(e.type()))
      console.log(e.text().slice(0, 300));
  });
  p.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:3123/"))
      console.log("REMOTE", r.url());
  });
  await p.goto("http://127.0.0.1:3123/" + dir + "/index.html");
  return [p, b];
}
