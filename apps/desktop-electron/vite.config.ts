import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

const PROD_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-src 'none'";
// Dev serves the renderer from the Vite origin, so HMR needs ws/http, the React refresh
// preamble is an inline script, and React needs eval.
const DEV_CSP = `${PROD_CSP.replace("script-src 'self'", "script-src 'self' 'unsafe-inline' 'unsafe-eval'").replace("connect-src 'self'", "connect-src 'self' ws://localhost:1430 ws://127.0.0.1:1430 http://localhost:1430 http://127.0.0.1:1430")}`;

function contentSecurityPolicy(content: string): Plugin {
  return {
    name: "workspace-csp",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content },
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig(({ command }) => ({
  root: fileURLToPath(new URL("./src/renderer", import.meta.url)),
  // The packaged renderer is loaded from file://, so asset URLs must stay relative.
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    contentSecurityPolicy(command === "serve" ? DEV_CSP : PROD_CSP),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  clearScreen: false,
  server: { port: 1430, strictPort: true, host: false },
  build: {
    outDir: fileURLToPath(new URL("./dist", import.meta.url)),
    emptyOutDir: true,
  },
}));
