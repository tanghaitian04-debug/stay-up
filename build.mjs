import { build } from "esbuild";
import fs from "node:fs";
for (let dir of process.argv.includes("--lab") ? ["dist"] : ["web", "xhs"]) {
  fs.cpSync("public", dir, { recursive: true });
  await build({
    entryPoints: ["src/main.js"],
    bundle: true,
    minify: dir !== "dist",
    format: "iife",
    target: ["chrome61", "es2017"],
    define: { TEST: String(dir === "dist"), XHS: String(dir === "xhs") },
    banner: {
      js:
        "/*!\n" + fs.readFileSync("node_modules/three/LICENSE", "utf8") + "*/",
    },
    outfile: dir + "/app.js",
  });
}
