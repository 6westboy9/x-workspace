import { workspaceGeometry } from "./workspace-geometry";

type ThemeIcons = { palette: string; favicon: string; application: Uint8Array };
let cached: ThemeIcons | undefined;

export function renderThemeIcons(): ThemeIcons {
  // Resolve theme colors in the document; standalone SVGs cannot inherit its variables.
  const probe = document.createElement("span");
  document.body.append(probe);
  const colors = ["--primary", "--primary-foreground"].map((token) => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  });
  probe.remove();
  const palette = colors.join("|");
  if (cached?.palette === palette) return cached;
  const draw = (size: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d", { colorSpace: "srgb" });
    if (!context) throw new Error("Canvas 2D is unavailable");
    context.scale(size / 1024, size / 1024);
    const { board, offset, scale, path } = workspaceGeometry;
    context.fillStyle = colors[0];
    context.beginPath();
    context.roundRect(board.x, board.y, board.width, board.height, board.rx);
    context.fill();
    context.translate(offset, offset);
    context.scale(scale, scale);
    context.fillStyle = colors[1];
    context.fill(new Path2D(path));
    return canvas.toDataURL("image/png");
  };
  cached = {
    palette,
    favicon: draw(32),
    application: Uint8Array.from(atob(draw(256).split(",")[1]), (c) =>
      c.charCodeAt(0),
    ),
  };
  return cached;
}

export function syncThemeFavicon() {
  const link = document.querySelector<HTMLLinkElement>(
    "link[data-workspace-favicon]",
  );
  if (!link) return;
  try {
    const icon = renderThemeIcons();
    if (link.href !== icon.favicon) {
      link.type = "image/png";
      link.href = icon.favicon;
    }
  } catch (error) {
    console.error("Workspace favicon update failed", error);
  }
}
