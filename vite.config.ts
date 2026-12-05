import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { localApiPlugin } from "./viteApiPlugin.ts";

export default defineConfig(({ mode }) => {
  // Node API handlers read server-only values from process.env. Load .env.local
  // for the Node process without exposing non-VITE variables to the browser.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
  };
});
