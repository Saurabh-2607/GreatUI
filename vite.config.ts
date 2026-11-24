import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  resolve: {
    tsconfigPaths: true,
  },
  optimizeDeps: {
    exclude: ["@resvg/resvg-js", "satori"],
  },
  plugins: [tailwindcss(), tanstackStart(), nitro(), viteReact()],
});
