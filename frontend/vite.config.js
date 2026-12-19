import { brandName } from "./src/config/brandName.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "white-label-branding",
      transformIndexHtml(html) {
        const safeName = brandName
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");
        return html.replace(
          "__WL_BRAND_NAME__",
          () => safeName
        );
      }
    }
  ],

  server: {
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8080",
        changeOrigin: true
      }
    }
  }
});
