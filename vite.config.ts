import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const base = env.VITE_BASE_PATH || "/";

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["*.svg", "*.png", "*.jpg"],
        manifest: {
          name: "Arete — Your daily practice",
          short_name: "Arete",
          description:
            "Your personal training, nutrition and progress journal.",
          theme_color: "#070707",
          background_color: "#070707",
          display: "standalone",
          start_url: base,
          scope: base,
          lang: "en",
          icons: [
            { src: `${base}icon-192.png`, sizes: "192x192", type: "image/png" },
            { src: `${base}icon-512.png`, sizes: "512x512", type: "image/png" },
            {
              src: `${base}icon-maskable.png`,
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,svg,png,jpg,webp,woff2}"],
          globIgnores: ["**/webllm-*.js"],
          navigateFallback: `${base}index.html`,
        },
      }),
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            webllm: ["@mlc-ai/web-llm"],
          },
        },
      },
    },
    server: { host: "0.0.0.0", port: 3000, strictPort: true },
    preview: { host: "0.0.0.0", port: 3000, strictPort: true },
  };
});
