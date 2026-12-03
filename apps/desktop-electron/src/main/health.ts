import type { HealthResult } from "@workspace/ui/health";

const TIMEOUT_MS = 5000;
const MAX_BYTES = 16 * 1024;
const BASE_URL_ERROR =
  "X_WORKSPACE_API_BASE_URL must be an HTTP(S) base URL without credentials, query or fragment";
const UNREACHABLE_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "EHOSTUNREACH",
  "EAI_AGAIN",
  "UND_ERR_SOCKET",
]);

export function healthEndpoint(base: string): URL {
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw new Error(BASE_URL_ERROR);
  }
  if (
    !/^https?:\/\//i.test(base) ||
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.href.includes("?") ||
    url.href.includes("#")
  ) {
    throw new Error(BASE_URL_ERROR);
  }
  return new URL(`${url.href.replace(/\/+$/, "")}/api/v1/health`);
}

export async function checkServerHealth(endpoint: URL): Promise<HealthResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      redirect: "manual",
      signal: controller.signal,
    });
    if (!response.ok) return { status: "unhealthy" };
    const declared = Number(response.headers.get("content-length") ?? "0");
    if (declared > MAX_BYTES) return { status: "invalid_response" };
    if (!response.body) return { status: "invalid_response" };
    const bytes = await readCapped(response.body, MAX_BYTES);
    if (!bytes) return { status: "invalid_response" };
    let body: unknown;
    try {
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return { status: "invalid_response" };
    }
    const status = (body as { status?: unknown })?.status;
    return { status: status === "UP" ? "up" : "unhealthy" };
  } catch (error) {
    if (isAbort(error)) return { status: "timeout" };
    if (isUnreachable(error)) return { status: "unreachable" };
    return { status: "invalid_response" };
  } finally {
    clearTimeout(timer);
  }
}

async function readCapped(
  stream: ReadableStream<Uint8Array>,
  max: number,
): Promise<Uint8Array | null> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    received += value.byteLength;
    if (received > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

function isAbort(error: unknown): boolean {
  return (
    error instanceof Object && "name" in error && error.name === "AbortError"
  );
}

function isUnreachable(error: unknown): boolean {
  const cause = (error as { cause?: { code?: string } } | undefined)?.cause;
  return typeof cause?.code === "string" && UNREACHABLE_CODES.has(cause.code);
}
