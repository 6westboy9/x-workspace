import { app, BrowserWindow, shell } from "electron";
import type { BrowserWindowConstructorOptions } from "electron";
import { join } from "node:path";

export const BACKGROUND_FALLBACK = "#09090B";
const minimizedBeforeFirstPaint = new WeakSet<BrowserWindow>();

export function createMainWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 760,
    minHeight: 600,
    title: "X Workspace",
    backgroundColor: BACKGROUND_FALLBACK,
    show: false,
    ...platformWindowStyle(),
    webPreferences: {
      preload: join(__dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  // Native minimize state changes asynchronously; preserve the request even
  // when ready-to-show arrives before that transition completes.
  window.once("ready-to-show", () => {
    const minimizeRequested = minimizedBeforeFirstPaint.delete(window);
    if (!minimizeRequested && !window.isMinimized()) window.show();
  });
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event, target) => {
    if (target !== window.webContents.getURL()) {
      event.preventDefault();
      if (/^https?:/.test(target)) void shell.openExternal(target);
    }
  });
  window.webContents.on("will-redirect", (event) => event.preventDefault());
  return window;
}

export function minimizeMainWindow(window: BrowserWindow): void {
  minimizedBeforeFirstPaint.add(window);
  window.minimize();
}

// macOS keeps the native traffic lights inside the overlay title bar; Windows goes frameless.
function platformWindowStyle(): BrowserWindowConstructorOptions {
  if (process.platform === "darwin")
    return {
      titleBarStyle: "hidden",
      trafficLightPosition: { x: 16, y: 20 },
    };
  if (process.platform === "win32") return { frame: false };
  return {};
}

export function loadRenderer(window: BrowserWindow): Promise<void> {
  const devUrl = app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL;
  if (devUrl) {
    const url = new URL(devUrl);
    if (
      ![
        "http://localhost:1430/",
        "http://127.0.0.1:1430/",
        "http://[::1]:1430/",
      ].includes(url.href)
    ) {
      throw new Error(
        "ELECTRON_RENDERER_URL must point to the local Vite server",
      );
    }
    return window.loadURL(url.href);
  }
  // Packaged layout: <app root>/dist-electron/main and <app root>/dist.
  return window.loadFile(join(__dirname, "..", "..", "dist", "index.html"));
}
