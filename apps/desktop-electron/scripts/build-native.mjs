import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const path = (relative) =>
  fileURLToPath(new URL(`../${relative}`, import.meta.url));

await build({
  entryPoints: [path("src/main/main.ts"), path("src/preload/index.ts")],
  outdir: path("dist-electron"),
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  format: "cjs",
  external: ["electron"],
});
