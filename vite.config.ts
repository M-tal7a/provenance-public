import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { existsSync } from "node:fs";
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "");
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("collection.json")) return "collection";
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: "public-metadata",
      transformIndexHtml(html) {
        const origin = site ? site.replace(/\/+$/, "") : "";
        return html
          .replaceAll("__SITE__", origin)
          .replace(
            "<!--PREVIEW-->",
            existsSync("public/social.jpg")
              ? '<meta property="og:image" content="' +
                  origin +
                  '/social.jpg"><meta name="twitter:image" content="' +
                  origin +
                  '/social.jpg">'
              : "",
          );
      },
    },
  ],
  server: { host: "127.0.0.1", port: 5174, strictPort: true },
  preview: { port: 4174, strictPort: true },
});
