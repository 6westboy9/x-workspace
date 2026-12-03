/// <reference types="vite/client" />
import type { WorkspaceBridge } from "../shared/ipc";

declare global {
  interface Window {
    // Absent when the renderer runs outside Electron, e.g. in a plain browser check.
    workspace?: WorkspaceBridge;
  }
}

export {};
