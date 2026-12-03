# x-workspace

Electron 桌面端和独立部署的 Spring Boot 服务。桌面端保留窗口布局、完整主题面板和设置导航；首页、工作台和设置正文只留空白占位。不提供浏览器产品或云端网页。

## 桌面端

需要 Node.js 22.12+ 和 pnpm 11.7.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm test:e2e
pnpm package:mac
```

桌面进程在开发模式下默认连接 `http://127.0.0.1:8080`。通过 `X_WORKSPACE_API_BASE_URL` 指定服务地址，打包后的应用启动时必须显式提供该变量。远端建议使用 HTTPS。标题栏提供连接状态及重试。远端不可用时仍可调整本机主题。

```sh
X_WORKSPACE_API_BASE_URL=https://example.net/workspace pnpm dev
pnpm dev:renderer
```

`pnpm dev:renderer` 仅用于本机界面预览（端口 1430），无 Electron 桥接，不能验证远端连接。与原生开发模式使用同一个开发端口，不要同时启动两者。

## 远端服务

需要 JDK 21 和 Maven 3.10.0。服务可独立运行，无桌面、前端或数据库依赖。

```sh
mvn -f apps/server/pom.xml clean package
java -jar apps/server/target/server-0.1.0.jar
curl -i http://127.0.0.1:8080/api/v1/health
```

可设置 `SERVER_PORT` 修改端口，或用 `--server.address=127.0.0.1` 只监听本地反代。`GET /api/v1/health` 健康时返回 `200` 与 `{"status":"UP"}`，异常时返回 `503`。服务不托管网页。
