import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "../shared/ipc";
import type { WorkspaceBridge } from "../shared/ipc";

const platform: WorkspaceBridge["platform"] =
  process.platform === "darwin"
    ? "macos"
    : process.platform === "win32"
      ? "windows"
      : "other";

const bridge: WorkspaceBridge = {
  platform,
  copyText: (text) => ipcRenderer.invoke(IPC_CHANNELS.clipboardWrite, text),
  controlWindow: (action) =>
    ipcRenderer.invoke(IPC_CHANNELS.windowControl, action),
  setWindowBackgroundColor: (color) =>
    ipcRenderer.invoke(IPC_CHANNELS.backgroundSet, color),
  checkServerHealth: (address) => ipcRenderer.invoke(IPC_CHANNELS.healthCheck, address),
  updateApplicationIcon: (png) =>
    ipcRenderer.invoke(IPC_CHANNELS.appIconSet, png),
  openThemeDocumentation: () => ipcRenderer.invoke(IPC_CHANNELS.themeOpenDocs),
};

contextBridge.exposeInMainWorld("workspace", bridge);
