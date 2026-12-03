import {
  createContext,
  useContext,
  useLayoutEffect,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  applyThemeSettings,
  initialSettings,
  readSettings,
  saveSettings,
  resolveTheme,
  settingsChanged,
  type Theme,
  type ThemeConfiguration,
} from "../lib/theme-settings";

// Compatibility helpers apply a mode without discarding the other preferences.
export function readTheme(): Theme {
  return resolveTheme(
    readSettings().mode,
    matchMedia("(prefers-color-scheme: dark)").matches,
  );
}
export function applyTheme(theme: Theme) {
  applyThemeSettings({ ...readSettings(), mode: theme });
}
export function initializeTheme() {
  const settings = readSettings();
  applyThemeSettings(settings);
}
type ThemeContextValue = {
  theme: Theme;
  settings: ThemeConfiguration;
  updateSettings: (next: Partial<ThemeConfiguration>) => void;
  reset: () => void;
  changed: boolean;
  toggle: () => void;
};
const ThemeContext = createContext<ThemeContextValue | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(readSettings);
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const theme = resolveTheme(settings.mode, systemDark);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const change = () => setSystemDark(media.matches);
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useLayoutEffect(() => {
    applyThemeSettings(settings, systemDark);
    saveSettings(settings);
  }, [settings, systemDark]);
  const updateSettings = (next: Partial<ThemeConfiguration>) =>
    setSettings((old) => ({ ...old, ...next }));
  return (
    <ThemeContext.Provider
      value={{
        theme,
        settings,
        updateSettings,
        reset: () => setSettings({ ...initialSettings }),
        changed: settingsChanged(settings),
        toggle: () =>
          updateSettings({ mode: theme === "dark" ? "light" : "dark" }),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("ThemeProvider is required");
  return context;
}
