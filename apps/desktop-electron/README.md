# X Workspace desktop

This Electron 45.0.0 host loads the shared `@workspace/ui` renderer. It does not host a web application or bundle the service. Health requests run in the Electron main process, which validates the base address and returns only a typed status.

## Commands

Run from the workspace root after `pnpm install`:

| Command                                                 | Action                                                                                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @workspace/desktop-electron dev`         | Watch main/preload with esbuild, serve the renderer with Vite on loopback port 1430, and open Electron. Restart the command after changing native code. |
| `pnpm --filter @workspace/desktop-electron check`       | Type-check the renderer, native host, and tests.                                                                                                        |
| `pnpm --filter @workspace/desktop-electron build`       | Build the renderer and native host.                                                                                                                     |
| `pnpm --filter @workspace/desktop-electron start`       | Open the built renderer in Electron without Vite.                                                                                                       |
| `pnpm --filter @workspace/desktop-electron test:e2e`    | Build and exercise the real Electron host with a local health fixture.                                                                                  |
| `pnpm --filter @workspace/desktop-electron package:mac` | Build unsigned macOS DMG and app directory artifacts under `release/`.                                                                                  |

## Service address

Set `X_WORKSPACE_API_BASE_URL` in the Electron process environment. The base must be an absolute HTTP(S) URL with no credentials, query, or fragment. A base path is supported: the host appends `/api/v1/health`. Development defaults to `http://127.0.0.1:8080`; packaged builds require an explicit address. To override the startup address on the current device, open the customer-support project and choose 服务连接 from the profile menu. Leave the address blank and save to restore the configured default.

```sh
X_WORKSPACE_API_BASE_URL=https://service.example.com pnpm --filter @workspace/desktop-electron dev
```

For an unsigned local macOS package, launch the executable inside `X Workspace.app/Contents/MacOS/` from a shell with the variable set. Opening the bundle from Finder does not inherit variables from your shell.
