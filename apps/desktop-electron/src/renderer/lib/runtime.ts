import { createIconQueue } from "@workspace/ui/lib/icon-queue";
import { themeDocumentationURL } from "@workspace/ui/lib/theme-links";
import type { HealthResult } from "@workspace/ui/health";
import type { ShellPlatform, WindowAction } from "@workspace/ui/runtime";

export type { HealthResult };

const bridge = () => window.workspace;

export const desktopPlatform = (): ShellPlatform =>
  bridge()?.platform ?? "browser";

export async function checkServerHealth(address?: string): Promise<HealthResult> {
  const host = bridge();
  if (!host) return { status: "preview" };
  try {
    return await host.checkServerHealth(address);
  } catch {
    return { status: "ipc_error" };
  }
}

// StrictMode remounts effects in development. Share only the initial request.
let initialHealth: Promise<HealthResult> | undefined;
export const getInitialHealth = () => (initialHealth ??= checkServerHealth());

export async function controlWindow(action: WindowAction) {
  await bridge()?.controlWindow(action);
}

export async function openThemeDocumentation() {
  const host = bridge();
  if (host) await host.openThemeDocumentation();
  else window.open(themeDocumentationURL, "_blank", "noopener,noreferrer");
}

// One queue survives StrictMode effects; superseded waiting images are discarded.
export const updateApplicationIcon = createIconQueue(async (png) => {
  const host = bridge();
  if (host) await host.updateApplicationIcon(png);
});

// Theme application must not fail because the native window layer rejected the color.
export function setWindowBackgroundColor(color: string) {
  void bridge()
    ?.setWindowBackgroundColor(color)
    .catch(() => {});
}

export async function copyText(text: string): Promise<void> {
  const host = bridge();
  if (!host) throw new Error("clipboard_unavailable");
  await host.copyText(text);
}
