import { ShikiProvider } from "@cloudflare/kumo/code";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./app/routes";
import "./index.css";
import { applyTheme, getInitialTheme } from "./lib/theme";

applyTheme(getInitialTheme());

const router = createBrowserRouter(routes);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShikiProvider
      engine="javascript"
      languages={[
        "javascript",
        "typescript",
        "jsx",
        "tsx",
        "json",
        "jsonc",
        "html",
        "css",
        "python",
        "yaml",
        "markdown",
        "graphql",
        "sql",
        "bash",
        "shell",
        "diff",
        "hcl",
        "toml",
      ]}
    >
      <RouterProvider router={router} />
    </ShikiProvider>
  </StrictMode>,
);
