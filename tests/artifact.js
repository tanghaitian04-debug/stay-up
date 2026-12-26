import { parse } from "acorn";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
for (let path of ["xhs/", "web/"]) {
  let read = (f) => readFileSync(path + f, "utf8");
  let js = read("app.js"),
    html = read("index.html"),
    css = read("style.css");
  parse(js, { ecmaVersion: 2017, sourceType: "script" });
  assert(
    !/(https?:\/\/|\bfetch\(|XMLHttpRequest|WebSocket|EventSource|RTCPeerConnection|navigator\.|new (Shared)?Worker|DeviceMotionEvent|DeviceOrientationEvent|requestFullscreen|\beval\(|new Function\(|WebAssembly|window\.(open|prompt)\(|location\.href|<iframe|<object|<form|<base|type="module"|\bon\w+=")/i.test(
      [html, js, css].join("\n"),
    ),
  );
  if (path === "xhs/")
    assert(!/localStorage|sessionStorage|indexedDB/.test(js));
  for (let m of html.matchAll(/(?:src|href)="([^"]+)"/g))
    assert(m[1].startsWith("./") && existsSync(path + m[1]));
  assert(
    html.includes('<script src="./app.js"></script>') &&
      !js.includes("window.lab="),
  );
  console.log(path, "ES2017 classic, local paths, API scan PASS");
}
