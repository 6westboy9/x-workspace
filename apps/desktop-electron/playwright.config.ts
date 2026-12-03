import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

// Workers reload this config; inherit one run ID so artifacts stay together.
const runId =
  (process.env.X_WORKSPACE_E2E_RUN_ID ??= `${Date.now()}-${randomUUID()}`);
const output = fileURLToPath(
  new URL(`./test-results/electron-${runId}/`, import.meta.url),
);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  // Each test launches its own Electron app, so keep them sequential.
  workers: 1,
  outputDir: output,
});
