import { app, BrowserWindow, dialog, Menu } from "electron";
import { createMainWindow, loadRenderer } from "./window";
import { healthEndpoint } from "./health";
import { registerIpc } from "./ipc";

const DEV_BASE_URL = "http://127.0.0.1:8080";
let activeWindow: BrowserWindow | null = null;

function main(): void {
  installMenu();
  const endpoint = healthEndpoint(resolveBaseUrl());
  registerIpc(() => activeWindow, endpoint);
  openWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) openWindow();
  });
}

// A packaged build must not guess a server: an unconfigured or malformed base URL exits.
function resolveBaseUrl(): string {
  const configured = process.env.X_WORKSPACE_API_BASE_URL?.trim();
  if (configured) return configured;
  if (app.isPackaged)
    throw new Error(
      "缺少 X_WORKSPACE_API_BASE_URL，请在启动前设置服务端地址。",
    );
  return DEV_BASE_URL;
}

function reportStartupError(error: unknown): void {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`X Workspace 无法启动：${reason}`);
  dialog.showErrorBox("X Workspace 无法启动", reason);
  app.exit(1);
}

function installMenu(): void {
  if (process.platform !== "darwin") {
    Menu.setApplicationMenu(null);
    return;
  }
  // Role menus keep clipboard and quit shortcuts working on macOS.
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([{ role: "appMenu" }, { role: "editMenu" }]),
  );
}

function openWindow(): void {
  const window = createMainWindow();
  activeWindow = window;
  window.on("closed", () => {
    if (activeWindow === window) activeWindow = null;
  });
  void loadRenderer(window).catch(reportStartupError);
}

app.whenReady().then(main).catch(reportStartupError);
app.on("window-all-closed", () => app.quit());
