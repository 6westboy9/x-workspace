import { TemplateApplication } from "@workspace/ui/app/template-application";
import { ThemeProvider } from "@workspace/ui/app/theme-provider";
import { TooltipProvider } from "@workspace/ui/components/ui/tooltip";
import type { HealthAdapter } from "@workspace/ui/health";
import type { ShellRuntime } from "@workspace/ui/runtime";
import {
  controlWindow,
  desktopPlatform,
  checkServerHealth,
  copyText,
  openThemeDocumentation,
  updateApplicationIcon,
} from "./lib/runtime";

const platform = desktopPlatform();
const runtime: ShellRuntime = {
  copyText,
  platform,
  // Electron cannot replace the taskbar icon at runtime, so only macOS gets this capability.
  ...(platform === "macos" ? { updateApplicationIcon } : {}),
  openThemeDocumentation,
  controlWindow,
};
let initialHealth: ReturnType<typeof checkServerHealth> | undefined;
const health: HealthAdapter = {
  getInitialHealth: () => (initialHealth ??= checkServerHealth()),
  checkServerHealth: () => checkServerHealth(),
};

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delay={250}>
        <TemplateApplication
          runtime={runtime}
          health={health}
          serviceSettings={null}
        />
      </TooltipProvider>
    </ThemeProvider>
  );
}
