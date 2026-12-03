import { expect, test, _electron as electron } from "@playwright/test";
import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";

const appRoot = fileURLToPath(new URL("../..", import.meta.url));

test("boots the packaged renderer layout and probes health through the preload", async ({}, testInfo) => {
  let available = false;
  const requests: string[] = [];
  const service = createServer((request, response) => {
    requests.push(`${request.method} ${request.url}`);
    response.writeHead(available ? 200 : 503, {
      "Content-Type": "application/json",
    });
    response.end(JSON.stringify({ status: available ? "UP" : "DOWN" }));
  });
  const profile = testInfo.outputPath("profile");
  await mkdir(profile, { recursive: true });
  await new Promise<void>((ready) => service.listen(0, "127.0.0.1", ready));
  try {
    const env: Record<string, string> = Object.fromEntries(
      Object.entries(process.env).filter(
        (entry): entry is [string, string] => entry[1] !== undefined,
      ),
    );
    env.X_WORKSPACE_API_BASE_URL = `http://127.0.0.1:${(service.address() as AddressInfo).port}/gateway`;
    delete env.ELECTRON_RUN_AS_NODE;
    delete env.ELECTRON_RENDERER_URL;
    const app = await electron.launch({
      executablePath: process.env.X_WORKSPACE_E2E_ELECTRON_PATH,
      cwd: appRoot,
      args: [".", `--user-data-dir=${profile}`],
      env,
    });
    try {
      const page = await app.firstWindow();
      await expect(page).toHaveTitle("X Workspace");
      expect(page.url()).toMatch(/^file:/);
      const home = page.locator(".project-library-page");
      const rail = page.locator("#template-content aside");
      const settings = rail.getByRole("link", { name: "设置", exact: true });
      const switcher = page.getByRole("button", { name: "切换项目" });
      const settingsBody = page.locator("#template-content .min-h-full.p-4");
      const expectLibrary = async () => {
        await expect(switcher).toHaveText("项目库");
        await expect(page.locator(".app-titlebar h1")).toHaveCount(0);
        await expect(home).toBeVisible();
        await expect(home).toBeEmpty();
        const navigation = rail.getByRole("navigation", { name: "主导航" });
        await expect(navigation.locator('a[href="#/library/inbox"]')).toBeVisible();
        await expect(rail.getByRole("button", { name: "演示入口" })).toBeVisible();
        await expect(
          rail.getByRole("link", { name: "消息组件设置" }),
        ).toBeVisible();
        await expect(
          rail.getByRole("button", { name: "打开个人菜单" }),
        ).toBeVisible();
        await expect(settings).toBeVisible();
      };
      expect(new URL(page.url()).hash).toBe("");
      await expectLibrary();
      await settings.click();
      await expect(page).toHaveURL(/#\/library\/settings\/general$/);
      await expect(settingsBody).toBeVisible();
      await expect(settingsBody).toBeEmpty();
      await switcher.click();
      const menu = page.getByRole("menu");
      await expect(menu.getByRole("menuitem")).toHaveCount(1);
      await menu.getByRole("menuitem", { name: "项目库" }).click();
      await expect(page).toHaveURL(/#\/projects$/);
      await expectLibrary();
      await settings.click();
      await expect(page).toHaveURL(/#\/library\/settings\/general$/);
      await expect(settingsBody).toBeVisible();
      await expect(page.locator(".server-status")).toHaveAttribute(
        "data-status",
        "unhealthy",
      );
      expect(requests).toEqual(["GET /gateway/api/v1/health"]);
      const nativeWindow = await app.browserWindow(page);
      try {
        expect(
          await nativeWindow.evaluate((native) => native.getSize()),
        ).toEqual([1280, 800]);
        expect(
          await nativeWindow.evaluate((native) => native.getMinimumSize()),
        ).toEqual([760, 600]);
      } finally {
        await nativeWindow.dispose();
      }
      expect(
        await page.evaluate(() => typeof Reflect.get(globalThis, "require")),
      ).toBe("undefined");
      expect(
        await page.evaluate(
          () => typeof Reflect.get(window.workspace!, "invoke"),
        ),
      ).toBe("undefined");
      await expect(
        page.evaluate(() =>
          window.workspace!.setWindowBackgroundColor("invalid"),
        ),
      ).rejects.toThrow("invalid_color");
      available = true;
      await page.getByRole("button", { name: "重新检查服务" }).click();
      await expect(page.locator(".server-status")).toHaveAttribute(
        "data-status",
        "up",
      );
      expect(requests).toEqual([
        "GET /gateway/api/v1/health",
        "GET /gateway/api/v1/health",
      ]);
      await expect(
        page.getByRole("textbox", { name: "Service address" }),
      ).toHaveCount(0);
      await expect(
        page.locator("link[data-workspace-favicon]"),
      ).toHaveAttribute("href", /^data:image\/png/);
      if (process.platform === "darwin") {
        await page.evaluate(async () => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 256;
          const png = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((blob) =>
              blob ? resolve(blob) : reject(new Error("PNG encoding failed")),
            );
          });
          await window.workspace!.updateApplicationIcon(
            new Uint8Array(await png.arrayBuffer()),
          );
        });
      }
    } finally {
      await app.close();
    }
  } finally {
    await new Promise<void>((done) => service.close(() => done()));
  }
});
