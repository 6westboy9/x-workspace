type NativeBackgroundSync = (hex: string) => void;

let sync: NativeBackgroundSync | null = null;

export function registerNativeBackgroundSync(
  next: NativeBackgroundSync | null,
) {
  sync = next;
}

// Tokens use lab()/oklch(); canvas converts any CSS color to sRGB bytes for the native layer.
export function resolveBackgroundHex(): string | null {
  const el = document.body ?? document.documentElement;
  const raw = getComputedStyle(el).backgroundColor;
  if (!raw || raw === "rgba(0, 0, 0, 0)" || raw === "transparent") return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { colorSpace: "srgb" });
    if (!ctx) return null;
    ctx.fillStyle = raw;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a !== 255) return null;
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  } catch {
    return null;
  }
}

export function syncNativeBackground() {
  const hex = resolveBackgroundHex();
  if (hex)
    try {
      sync?.(hex);
    } catch {
      /* Theme application must never break because of the native sync. */
    }
}
