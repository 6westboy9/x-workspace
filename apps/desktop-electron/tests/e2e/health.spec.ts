import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { checkServerHealth, healthEndpoint } from "../../src/main/health";

test("accepts absolute service bases but rejects unsafe or ambiguous URLs", () => {
  expect(healthEndpoint("https://example.test/gateway///").href).toBe(
    "https://example.test/gateway/api/v1/health",
  );
  for (const base of [
    "example.test",
    "https:example.test",
    "file:///tmp",
    "https://user:password@example.test",
    "https://example.test/?",
    "https://example.test/#",
  ]) {
    expect(() => healthEndpoint(base)).toThrow("X_WORKSPACE_API_BASE_URL");
  }
});

test("bounds the response and does not follow health redirects", async () => {
  let hits = 0;
  const server = createServer((request, response) => {
    switch (request.url) {
      case "/up/api/v1/health":
        hits++;
        response.end('{"status":"UP"}');
        break;
      case "/down/api/v1/health":
        response.writeHead(503).end('{"status":"DOWN"}');
        break;
      case "/redirect/api/v1/health":
        response.writeHead(302, { Location: "/up/api/v1/health" }).end();
        break;
      case "/oversized/api/v1/health":
        response.write(" ".repeat(17 * 1024));
        response.end('{"status":"UP"}');
        break;
      default:
        response.end("not JSON");
    }
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    const check = (prefix: string) =>
      checkServerHealth(healthEndpoint(`${base}/${prefix}`));
    await expect(check("up")).resolves.toEqual({ status: "up" });
    await expect(check("down")).resolves.toEqual({ status: "unhealthy" });
    await expect(check("redirect")).resolves.toEqual({ status: "unhealthy" });
    await expect(check("oversized")).resolves.toEqual({
      status: "invalid_response",
    });
    await expect(check("invalid")).resolves.toEqual({
      status: "invalid_response",
    });
    expect(hits).toBe(1);
  } finally {
    await new Promise<void>((done) => server.close(() => done()));
  }
  await expect(checkServerHealth(healthEndpoint(base))).resolves.toEqual({
    status: "unreachable",
  });
});
