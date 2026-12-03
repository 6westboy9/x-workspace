import { syncThemeFavicon } from "@workspace/ui/lib/theme-icons";
import { registerNativeBackgroundSync } from "@workspace/ui/lib/window-background";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "@workspace/ui/styles/globals.css";
import { initializeTheme } from "@workspace/ui/app/theme-provider";
import { setWindowBackgroundColor } from "./lib/runtime";

registerNativeBackgroundSync(setWindowBackgroundColor);
initializeTheme();
syncThemeFavicon();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
