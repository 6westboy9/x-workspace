// Dev orchestration: esbuild watch for main/preload, Vite for the renderer, then Electron.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { context } from "esbuild";
import { createServer } from "vite";
import electronPath from "electron";

const require = createRequire(import.meta.url);
const packageRoot = fileURLToPath(new URL("../", import.meta.url));
const path = (...parts) =>
  fileURLToPath(new URL(parts.join("/"), new URL("../", import.meta.url)));
const port = 1430;

// macOS takes the Dock name from the bundle, and the stock Electron.app always
// reports "Electron". Run from a cached clone renamed to X Workspace instead.
function devExecutable() {
  if (process.platform !== "darwin") return electronPath;
  const { version } = require("electron/package.json");
  const cacheRoot = join(
    packageRoot,
    "node_modules",
    ".cache",
    "workspace-electron-dev",
    "display-name-v1",
    version,
  );
  const appPath = join(cacheRoot, "X Workspace.app");
  const executable = join(appPath, "Contents", "MacOS", "Electron");
  if (existsSync(executable)) return executable;

  mkdirSync(cacheRoot, { recursive: true });
  const staging = join(cacheRoot, `.staging-${process.pid}-${Date.now()}.app`);
  const source = resolve(dirname(electronPath), "..", "..");
  try {
    try {
      execFileSync("cp", ["-c", "-R", source, staging], { stdio: "inherit" });
    } catch {
      cpSync(source, staging, { recursive: true, verbatimSymlinks: true });
    }
    const plist = join(staging, "Contents", "Info.plist");
    for (const [key, value] of [
      ["CFBundleName", "X Workspace"],
      ["CFBundleDisplayName", "X Workspace"],
      ["CFBundleIdentifier", "dev.xworkspace.desktop.dev"],
    ])
      execFileSync("plutil", ["-replace", key, "-string", value, plist]);
    // Electron uses its executable name to distinguish development from a
    // packaged app. Only the bundle display name may change here.
    try {
      renameSync(staging, appPath);
    } catch {
      // Another dev session may have published the same bundle first.
      rmSync(staging, { recursive: true, force: true });
      if (!existsSync(executable))
        throw new Error(`无法创建 Electron 开发 bundle：${appPath}`);
    }
    return executable;
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

const bundle = await context({
  entryPoints: [
    path("src", "main", "main.ts"),
    path("src", "preload", "index.ts"),
  ],
  outdir: path("dist-electron"),
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  format: "cjs",
  external: ["electron"],
});

const server = await createServer({ configFile: path("vite.config.ts") });

let app;
async function shutdown() {
  app?.kill();
  await bundle.dispose();
  await server.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

try {
  await bundle.watch();
  await server.listen();
  const url = new URL(
    server.resolvedUrls?.local[0] ?? `http://localhost:${port}`,
  );
  const env = { ...process.env, ELECTRON_RENDERER_URL: url.origin };
  // A parent shell may export this and silently turn Electron into plain Node.
  delete env.ELECTRON_RUN_AS_NODE;
  app = spawn(devExecutable(), ["."], {
    cwd: packageRoot,
    stdio: "inherit",
    env,
  });
  app.on("exit", () => process.exit(0));
} catch (error) {
  console.error(error);
  await shutdown();
}
