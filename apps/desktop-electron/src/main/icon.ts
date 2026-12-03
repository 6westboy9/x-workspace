import { app, nativeImage } from "electron";

const MAX_BYTES = 128 * 1024;
const ICON_SIZE = 256;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function setApplicationIcon(png: Uint8Array): void {
  if (png.byteLength > MAX_BYTES) throw new Error("payload_too_large");
  if (!hasPngSignature(png)) throw new Error("invalid_png");
  const width = readUint32(png, 16);
  const height = readUint32(png, 20);
  if (width !== ICON_SIZE || height !== ICON_SIZE)
    throw new Error("invalid_dimensions");
  if (process.platform !== "darwin") throw new Error("unsupported_platform");
  const image = nativeImage.createFromBuffer(Buffer.from(png));
  if (image.isEmpty()) throw new Error("invalid_png");
  const size = image.getSize();
  if (size.width !== ICON_SIZE || size.height !== ICON_SIZE)
    throw new Error("invalid_dimensions");
  // The Dock icon is process-wide and in memory; bundle resources stay untouched.
  if (!app.dock) throw new Error("native_unavailable");
  app.dock.setIcon(image);
}

function hasPngSignature(png: Uint8Array): boolean {
  if (png.byteLength < 24) return false;
  return PNG_SIGNATURE.every((byte, index) => png[index] === byte);
}

function readUint32(png: Uint8Array, offset: number): number {
  return (
    ((png[offset] ?? 0) << 24) |
    ((png[offset + 1] ?? 0) << 16) |
    ((png[offset + 2] ?? 0) << 8) |
    (png[offset + 3] ?? 0)
  );
}
