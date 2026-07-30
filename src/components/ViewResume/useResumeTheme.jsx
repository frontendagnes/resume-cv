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

