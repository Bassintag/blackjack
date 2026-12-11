import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import checker from "vite-plugin-checker";
import wasm from "vite-plugin-wasm";

export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    mode === "development" && checker({ typescript: true }),
    react(),
    tailwindcss(),
    wasm(),
  ],
}));
