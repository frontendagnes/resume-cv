import { useCallback } from "react";

function useSmoothScroll(onNavigate) {
  const handleSectionClick = useCallback(
    (event, sectionId) => {
      event.preventDefault();

      onNavigate?.();

      const target = document.getElementById(sectionId);

      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [onNavigate],
  );

  return handleSectionClick;
}

export default useSmoothScroll;
