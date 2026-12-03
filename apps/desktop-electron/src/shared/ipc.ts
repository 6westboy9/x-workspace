import type { HealthResult } from "@workspace/ui/health";
import type { ShellPlatform, WindowAction } from "@workspace/ui/runtime";

export const IPC_CHANNELS = {
  clipboardWrite: "workspace:clipboard:write",
  windowControl: "workspace:window:control",
  backgroundSet: "workspace:window:background:set",
  themeOpenDocs: "workspace:theme:open-docs",
  appIconSet: "workspace:app-icon:set",
  healthCheck: "workspace:health:check",
} as const;

export type WorkspacePlatform = Exclude<ShellPlatform, "browser">;

// Implemented by src/preload and consumed by src/renderer/lib/runtime.ts.
export interface WorkspaceBridge {
  platform: WorkspacePlatform;
  copyText(text: string): Promise<void>;
  controlWindow(action: WindowAction): Promise<void>;
  setWindowBackgroundColor(color: string): Promise<void>;
  checkServerHealth(address?: string): Promise<HealthResult>;
  updateApplicationIcon(png: Uint8Array): Promise<void>;
  openThemeDocumentation(): Promise<void>;
}
