import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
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
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api/, /^\/uploads/],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "cv-images-cache",
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 30 * 24 * 60 * 60,
              },
            },
          },
        ],
      },
    }),
  ],
  css: {
    lightningcss: {
      errorRecovery: true,
    },
  },
  server: {
    open: true,
    port: 3500,
    host: true,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true },
    },
  },
  build: {
    outDir: "build",
    assetsDir: "assets",
    cssMinify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, "/");
          if (normalizedId.includes("/node_modules/")) {
            if (
              normalizedId.includes("/node_modules/react/") ||
              normalizedId.includes("/node_modules/react-dom/") ||
              normalizedId.includes("/node_modules/scheduler/")
            ) {
              return "react-vendor";
            }
            return "vendor";
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});

// import react from "@vitejs/plugin-react";

// import path from "path";
// import { defineConfig } from "vite";
// import { VitePWA } from "vite-plugin-pwa";

// import { visualizer } from "rollup-plugin-visualizer";
// // import viteTsconfigPaths from "vite-tsconfig-paths";

// export default defineConfig({
//   // depending on your application, base can also be "/"
//   base: "/",
//   plugins: [
//     react(),
//     // visualizer({
//     //   filename: "stats.html",
//     //   open: true, // automatycznie otworzy raport w przeglądarce po buildzie
//     //   gzipSize: true,
//     //   brotliSize: true,
//     // }),
//     VitePWA({
//       registerType: "autoUpdate",
//       injectRegister: "auto",
//       // KLUCZOWE: Włącza Service Worker i generowanie manifestu w trybie dev (npm run dev)
//       devOptions: {
//         enabled: true,
//         suppressWarnings: true,
//       },
//       includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
//       manifest: {
//         name: "Twoja Aplikacja CV",
//         short_name: "CV Maker",
//         description: "Twórz CV offline",
//         theme_color: "#ffffff",
//         background_color: "#ffffff", // Wymagane dla PWA
//         display: "standalone", // Wymagane, aby aplikacja otwierała się bez paska przeglądarki
//         start_url: "/", // Wymagane dla instalacji PWA
//         icons: [
//           {
//             src: "/pwa-192x192.png", // Dodano / na początku ścieżki
//             sizes: "192x192",
//             type: "image/png",
//             purpose: "any maskable",
//           },
//           {
//             src: "/pwa-512x512.png", // Dodano / na początku ścieżki
//             sizes: "512x512",
//             type: "image/png",
//             purpose: "any maskable",
//           },
//         ],
//       },
//       workbox: {
//         globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
//         navigateFallback: "/index.html",
//         // navigateFallback: "index.htm/resume",
//         navigateFallbackDenylist: [/^\/api/, /^\/uploads/],
//         runtimeCaching: [
//           {
//             // Wzorzec URL: przechwytuje zapytania do backendu kończące się rozszerzeniem obrazu
//             // Przechwytuje KAŻDY obrazek pobierany przez przeglądarkę:
//             urlPattern: ({ request }) => request.destination === "image",
//             handler: "CacheFirst", // W trybie offline użyje pliku z cache

//             options: {
//               cacheName: "cv-images-cache", // Nazwa folderu w Cache Storage
//               cacheableResponse: {
//                 statuses: [0, 200],
//               },
//               expiration: {
//                 maxEntries: 50, // Zapamiętaj maksymalnie 50 ostatnich zdjęć
//                 maxAgeSeconds: 30 * 24 * 60 * 60, // Trzymaj je przez 30 dni
//               },
//             },
//           },
//         ],
//       },
//     }),
//   ],
//   css: {
//     lightningcss: {
//       // Ignoruje błędy niedozwolonych/nieznanych reguł @page
//       errorRecovery: true,
//     },
//   },
//   // test: {
//   //   environment: "jsdom",
//   //   globals: true,
//   //   // setupFiles: "./src/setupTests.js", // jeśli potrzebujesz
//   // },
//   server: {
//     // this ensures that the browser opens upon server start
//     open: true,
//     // this sets a default port to 3500
//     port: 3500,
//     host: true,
//     proxy: {
//       "/api": {
//         target: "http://localhost:5000",
//         changeOrigin: true,
//       },
//       "/uploads": {
//         target: "http://localhost:5000",
//         changeOrigin: true,
//       },
//     },
//   },

//   preview: {
//     port: 4173, // domyślny port preview w Vite
//     proxy: {
//       "/api": { target: "http://localhost:5000", changeOrigin: true },
//       "/uploads": { target: "http://localhost:5000", changeOrigin: true }, // 👈 folder ze zdjęciami
//     },
//   },
//   build: {
//     outDir: "build",
//     assetsDir: "assets",
//     cssMinify: "esbuild", // Wyłącza Lightning CSS na rzecz esbuild (naprawia błąd @page w minifikacji CSS)
//     rollupOptions: {
//       output: {
//         manualChunks(id) {
//           if (id.includes("node_modules")) {
//             // Przypisz ściśle tylko react, react-dom i scheduler do react-vendor
//             if (
//               id.includes("/node_modules/react/") ||
//               id.includes("/node_modules/react-dom/") ||
//               id.includes("/node_modules/scheduler/")
//             ) {
//               return "react-vendor";
//             }
//             // Cała reszta trafia do ogólnego vendor
//             return "vendor";
//           }
//         },
//       },
//     },
//   },
//   resolve: {
//     alias: {
//       "@": path.resolve(import.meta.dirname, "./src"), // Użycie import.meta.dirname zamiast __dirname
//     },
//   },
// });
