export type ShellPlatform = "browser" | "macos" | "windows" | "other";

export type WindowAction = "minimize" | "toggleMaximize" | "close";

export type ShellRuntime = {
  platform: ShellPlatform;
  copyText?: (text: string) => Promise<void>;
  updateApplicationIcon?: (png: Uint8Array) => Promise<void>;
  openThemeDocumentation?: () => Promise<void> | void;
  controlWindow(action: WindowAction): Promise<void> | void;
};
