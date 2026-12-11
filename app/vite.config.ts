import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import checker from "vite-plugin-checker";
import wasm from "vite-plugin-wasm";

export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routeToken: "page",
    }),
    react(),
    tailwindcss(),
    wasm(),
    mode === "development" && checker({ overlay: false, typescript: true }),
  ],
}));
