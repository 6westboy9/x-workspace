import { ipcMain, shell, clipboard } from "electron";
import type { BrowserWindow, IpcMainInvokeEvent } from "electron";
import { themeDocumentationURL } from "@workspace/ui/lib/theme-links";
import type { WindowAction } from "@workspace/ui/runtime";
import { IPC_CHANNELS } from "../shared/ipc";
import { checkServerHealth, healthEndpoint } from "./health";
import { setApplicationIcon } from "./icon";
import { minimizeMainWindow } from "./window";

const BACKGROUND_COLOR = /^#[0-9a-fA-F]{6}$/;
const WINDOW_ACTIONS: WindowAction[] = ["minimize", "toggleMaximize", "close"];

export function registerIpc(
  getWindow: () => BrowserWindow | null,
  endpoint: URL,
): void {
  const target = (event: IpcMainInvokeEvent): BrowserWindow => {
    const window = getWindow();
    if (
      !window ||
      event.sender !== window.webContents ||
      event.senderFrame !== window.webContents.mainFrame
    )
      throw new Error("unauthorized_sender");
    return window;
  };

  ipcMain.handle(IPC_CHANNELS.clipboardWrite, (event, text: unknown) => {
    target(event);
    if (typeof text !== "string" || text.length > 1_000_000)
      throw new Error("invalid_clipboard_text");
    return clipboard.writeText(text);
  });

  ipcMain.handle(IPC_CHANNELS.windowControl, (event, action: unknown) => {
    const window = target(event);
    if (!WINDOW_ACTIONS.includes(action as WindowAction))
      throw new Error("invalid_window_action");
    if (action === "minimize") minimizeMainWindow(window);
    else if (action === "close") window.close();
    else if (window.isMaximized()) window.unmaximize();
    else window.maximize();
  });

  ipcMain.handle(IPC_CHANNELS.backgroundSet, (event, color: unknown) => {
    const window = target(event);
    if (typeof color !== "string" || !BACKGROUND_COLOR.test(color))
      throw new Error("invalid_color");
    window.setBackgroundColor(color);
  });

  ipcMain.handle(IPC_CHANNELS.healthCheck, (event, address: unknown) => {
    target(event);
    if (address === undefined || address === "") return checkServerHealth(endpoint);
    if (typeof address !== "string" || address.length > 2048) throw new Error("invalid_service_address");
    return checkServerHealth(healthEndpoint(address));
  });

  ipcMain.handle(IPC_CHANNELS.appIconSet, (event, png: unknown) => {
    target(event);
    if (!(png instanceof Uint8Array)) throw new Error("invalid_png");
    setApplicationIcon(png);
  });

  ipcMain.handle(IPC_CHANNELS.themeOpenDocs, (event) => {
    target(event);
    return shell.openExternal(themeDocumentationURL);
  });
}
