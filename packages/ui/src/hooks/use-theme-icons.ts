import { useEffect } from "react";
import { useTheme } from "../app/theme-provider";
import { renderThemeIcons, syncThemeFavicon } from "../lib/theme-icons";
import type { ShellRuntime } from "../runtime";

export function useThemeIcons(runtime: ShellRuntime) {
  const { theme, settings } = useTheme();
  useEffect(() => {
    // Passive effects run after the provider has applied the root theme in layout.
    syncThemeFavicon();
    if (!runtime.updateApplicationIcon) return;
    try {
      void runtime
        .updateApplicationIcon(renderThemeIcons().application)
        .catch((error) =>
          console.error("Workspace application icon update failed", error),
        );
    } catch (error) {
      console.error("Workspace application icon rendering failed", error);
    }
  }, [theme, settings.themePreset, runtime]);
}
