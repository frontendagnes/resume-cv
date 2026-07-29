import { useState } from "react";

// Importujemy wszystkie pliki CSS statycznie – Vite weźmie je do paczki i będą działać offline!
import "./themes/modern.css";
import "./themes/classic.css";
import "./themes/minimal.css";
import "./themes/default.css";

export const THEMES = [
  { id: "modern", label: "Nowoczesny", className: "theme-modern" },
  { id: "classic", label: "Klasyczny", className: "theme-classic" },
  { id: "minimal", label: "Minimalny", className: "theme-minimal" },
  { id: "collumn", label: "Kolumnowy", className: "theme-collumn" },
];

export function useResumeTheme(defaultId = "modern") {
  const [activeId, setActiveId] = useState(defaultId);
  const activeTheme = THEMES.find((t) => t.id === activeId) || THEMES[0];

  return {
    activeId,
    setActiveId,
    themes: THEMES,
    themeClass: activeTheme.className,
  };
}

// import { useState, useEffect } from "react";

// export const THEMES = [
//   {
//     id: "modern",
//     label: "Nowoczesny",
//     file: "/src/components/ViewResume/themes/modern.css",
//   },
//   {
//     id: "classic",
//     label: "Klasyczny",
//     file: "/src/components/ViewResume/themes/classic.css",
//   },
//   {
//     id: "minimal",
//     label: "Minimalny",
//     file: "/src/components/ViewResume/themes/minimal.css",
//   },
//   {
//     id: "collumn",
//     label: "Kolumnowy",
//     file: "/src/components/ViewResume/themes/default.css",
//   },
// ];

// const LINK_ID = "resume-theme";

// export function preloadThemes() {
//   THEMES.forEach(({ file }) => {
//     if (document.querySelector(`link[href="${file}"]`)) return;
//     const link = document.createElement("link");
//     link.rel = "prefetch";
//     link.href = file;
//     document.head.appendChild(link);
//   });
// }

// export function useResumeTheme(defaultId = "modern") {
//   const [activeId, setActiveId] = useState(defaultId);

//   // prefetch wszystkich motywów przy pierwszym renderze
//   useEffect(() => {
//     preloadThemes();
//   }, []);

//   // podmień aktywny arkusz przy zmianie
//   useEffect(() => {
//     const theme = THEMES.find((t) => t.id === activeId);
//     if (!theme) return;

//     document.getElementById(LINK_ID)?.remove();

//     const link = document.createElement("link");
//     link.id = LINK_ID;
//     link.rel = "stylesheet";
//     link.href = theme.file;
//     document.head.appendChild(link);

//     return () => document.getElementById(LINK_ID)?.remove();
//   }, [activeId]);

//   return { activeId, setActiveId, themes: THEMES };
// }
