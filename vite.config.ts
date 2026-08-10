import react from "@vitejs/plugin-react";

import path from "path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
// import viteTsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  // depending on your application, base can also be "/"
  base: "/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      // KLUCZOWE: Włącza Service Worker i generowanie manifestu w trybie dev (npm run dev)
      devOptions: {
        enabled: true,
        suppressWarnings: true,
      },
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
      manifest: {
        name: "Twoja Aplikacja CV",
        short_name: "CV Maker",
        description: "Twórz CV offline",
        theme_color: "#ffffff",
        background_color: "#ffffff", // Wymagane dla PWA
        display: "standalone", // Wymagane, aby aplikacja otwierała się bez paska przeglądarki
        start_url: "/", // Wymagane dla instalacji PWA
        icons: [
          {
            src: "/pwa-192x192.png", // Dodano / na początku ścieżki
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/pwa-512x512.png", // Dodano / na początku ścieżki
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
        navigateFallback: "/index.html",
        // navigateFallback: "index.htm/resume",
        navigateFallbackDenylist: [/^\/api/],
        runtimeCaching: [
          {
            // Wzorzec URL: przechwytuje zapytania do backendu kończące się rozszerzeniem obrazu
            // Przechwytuje KAŻDY obrazek pobierany przez przeglądarkę:
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst", // W trybie offline użyje pliku z cache

            options: {
              cacheName: "cv-images-cache", // Nazwa folderu w Cache Storage
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 50, // Zapamiętaj maksymalnie 50 ostatnich zdjęć
                maxAgeSeconds: 30 * 24 * 60 * 60, // Trzymaj je przez 30 dni
              },
            },
          },
        ],
      },
    }),
  ],
  // test: {
  //   environment: "jsdom",
  //   globals: true,
  //   // setupFiles: "./src/setupTests.js", // jeśli potrzebujesz
  // },
  server: {
    // this ensures that the browser opens upon server start
    open: true,
    // this sets a default port to 3500
    port: 3500,
    host: true,
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true }, // 👈 Dodaj folder ze zdjęciami
    },
  },
  preview: {
    port: 4173, // domyślny port preview w Vite
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true }, // 👈 Dodaj folder ze zdjęciami
    },
  },
  build: {
    outDir: "build",
    assetsDir: "assets",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
