import { syncNativeBackground } from "./window-background";

export { themeDocumentationURL } from "./theme-links";

// Approved Aidesk configuration, captured 2026-10-17. Numeric values live in tokens.css.
export const presetOptions = [
  {
    value: "default",
    label: "Default",
  },
  {
    value: "caffeine",
    label: "Caffeine",
  },
  {
    value: "claude",
    label: "Claude",
  },
  {
    value: "corporate",
    label: "Corporate",
  },
  {
    value: "material-design",
    label: "Material Design",
  },
  {
    value: "modern-minimal",
    label: "Modern Minimal",
  },
  {
    value: "nature",
    label: "Nature",
  },
  {
    value: "slack",
    label: "Slack",
  },
] as const;
export const fontOptions = [
  {
    value: "geist",
    label: "Geist",
    variable: "--font-geist-sans",
    group: "sans",
  },
  {
    value: "dm-sans",
    label: "DM Sans",
    variable: "--font-dm-sans",
    group: "sans",
  },
  {
    value: "figtree",
    label: "Figtree",
    variable: "--font-figtree",
    group: "sans",
  },
  {
    value: "inter",
    label: "Inter",
    variable: "--font-inter",
    group: "sans",
  },
  {
    value: "noto-sans",
    label: "Noto Sans",
    variable: "--font-noto-sans",
    group: "sans",
  },
  {
    value: "nunito-sans",
    label: "Nunito Sans",
    variable: "--font-nunito-sans",
    group: "sans",
  },
  {
    value: "outfit",
    label: "Outfit",
    variable: "--font-outfit",
    group: "sans",
  },
  {
    value: "public-sans",
    label: "Public Sans",
    variable: "--font-public-sans",
    group: "sans",
  },
  {
    value: "raleway",
    label: "Raleway",
    variable: "--font-raleway",
    group: "sans",
  },
  {
    value: "roboto",
    label: "Roboto",
    variable: "--font-roboto",
    group: "sans",
  },
  {
    value: "geist-mono",
    label: "Geist Mono",
    variable: "--font-geist-mono",
    group: "mono",
  },
  {
    value: "jetbrains-mono",
    label: "JetBrains Mono",
    variable: "--font-jetbrains-mono",
    group: "mono",
  },
  {
    value: "lora",
    label: "Lora",
    variable: "--font-lora",
    group: "serif",
  },
  {
    value: "merriweather",
    label: "Merriweather",
    variable: "--font-merriweather",
    group: "serif",
  },
  {
    value: "noto-serif",
    label: "Noto Serif",
    variable: "--font-noto-serif",
    group: "serif",
  },
  {
    value: "playfair-display",
    label: "Playfair Display",
    variable: "--font-playfair-display",
    group: "serif",
  },
  {
    value: "roboto-slab",
    label: "Roboto Slab",
    variable: "--font-roboto-slab",
    group: "serif",
  },
  {
    value: "geist-pixel",
    label: "Geist Pixel",
    variable: "--font-geist-pixel-square",
    group: "mono",
  },
] as const;

export type Theme = "light" | "dark";
export interface ThemeConfiguration {
  mode: Theme | "system";
  themePreset: (typeof presetOptions)[number]["value"];
  font: (typeof fontOptions)[number]["value"];
  radius: "none" | "sm" | "md" | "lg";
  scale: "sm" | "md" | "lg";
}
export const initialSettings: ThemeConfiguration = {
  mode: "system",
  themePreset: "default",
  font: "public-sans",
  radius: "md",
  scale: "md",
};
export const themeStorageKey = "workspace.theme.settings.v1";
type ThemeStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
export function normalizeSettings(value: unknown): ThemeConfiguration {
  if (!isRecord(value)) return { ...initialSettings };
  return {
    mode:
      value.mode === "light" || value.mode === "dark" ? value.mode : "system",
    themePreset:
      presetOptions.find((p) => p.value === value.themePreset)?.value ??
      "default",
    font:
      fontOptions.find((f) => f.value === value.font)?.value ?? "public-sans",
    radius:
      value.radius === "none" || value.radius === "sm" || value.radius === "lg"
        ? value.radius
        : "md",
    scale: value.scale === "sm" || value.scale === "lg" ? value.scale : "md",
  };
}
export function readSettings(
  store?: ThemeStorage,
  key = themeStorageKey,
): ThemeConfiguration {
  try {
    const storage = store ?? localStorage;
    let saved: unknown;
    try {
      saved = JSON.parse(storage.getItem(key) ?? "null");
    } catch {
      /* Try legacy mode below. */
    }
    if (isRecord(saved)) return normalizeSettings(saved);
    const legacy =
      key === themeStorageKey ? storage.getItem("workspace.theme") : null;
    return {
      ...initialSettings,
      ...(legacy === "light" || legacy === "dark" ? { mode: legacy } : {}),
    };
  } catch {
    return { ...initialSettings };
  }
}
export function saveSettings(
  settings: ThemeConfiguration,
  store?: ThemeStorage,
  key = themeStorageKey,
) {
  try {
    const storage = store ?? localStorage;
    storage.setItem(key, JSON.stringify(settings));
    if (key === themeStorageKey) storage.removeItem("workspace.theme");
  } catch {
    /* Current-session state still works if storage is blocked or full. */
  }
}
export function resolveTheme(
  mode: ThemeConfiguration["mode"],
  systemDark: boolean,
): Theme {
  return mode === "system" ? (systemDark ? "dark" : "light") : mode;
}
export function settingsChanged(settings: ThemeConfiguration) {
  return (Object.keys(initialSettings) as (keyof ThemeConfiguration)[]).some(
    (key) => settings[key] !== initialSettings[key],
  );
}
export function applyThemeSettings(
  settings: ThemeConfiguration,
  systemDark = matchMedia("(prefers-color-scheme: dark)").matches,
) {
  const root = document.documentElement;
  const theme = resolveTheme(settings.mode, systemDark);
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  root.dataset.themePreset = settings.themePreset;
  root.dataset.themeFont = settings.font;
  root.dataset.themeRadius = settings.radius;
  root.dataset.themeScale = settings.scale;
  syncNativeBackground();
  return theme;
}
