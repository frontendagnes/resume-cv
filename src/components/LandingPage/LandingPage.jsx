import { useCallback, useState } from "react";

import "./LandingPage.css";

import { features, steps } from "./data";

// HOOKS
import useScrollReveal from "./hooks/useScrollReveal";
import useSmoothScroll from "./hooks/useSmoothScroll";

// COMPONENTS
import LandingPageHeader from "./components/LandingPageHeader";
import LandingPageHero from "./components/LandingPageHero";
import LandingPageFunctions from "./components/LandingPageFunctions";
import LandingPageHow from "./components/LandingPageHow";
import LandingPageAbout from "./components/LandingPageAbout";
import LandingPageCTA from "./components/LandingPageCTA";
import LandingPageFooter from "./components/LandingPageFooter";

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  // ============================================================
  // MENU
  // ============================================================

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // ============================================================
  // SCROLL REVEAL
  // ============================================================

  useScrollReveal();

  // ============================================================
  // SMOOTH SCROLL
  // ============================================================

  const handleSectionClick = useSmoothScroll(closeMenu);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="landingPage">
      {/* NAWIGACJA */}

      <LandingPageHeader
        closeMenu={closeMenu}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        handleSectionClick={handleSectionClick}
      />

      {/* HERO */}
      <LandingPageHero handleSectionClick={handleSectionClick} />

      {/* FUNKCJE */}
      <LandingPageFunctions features={features} />

      {/* JAK TO DZIAŁA */}
      <LandingPageHow steps={steps} />

      {/* O APLIKACJI */}
      <LandingPageAbout />

      {/* CTA */}
      <LandingPageCTA />

      {/* FOOTER */}
      <LandingPageFooter />

    </main>
  );
}

export default LandingPage;

// import { useEffect, useState } from "react";
// import "./LandingPage.css";

// import { features, steps } from "./data";

// //components
// import LandingPageAbout from "./components/LandingPageAbout";
// import LandingPageCTA from "./components/LandingPageCTA";
// import LandingPageFooter from "./components/LandingPageFooter";
// import LandingPageFunctions from "./components/LandingPageFunctions";
// import LandingPageHeader from "./components/LandingPageHeader";
// import LandingPageHero from "./components/LandingPageHero";
// import LandingPageHow from "./components/LandingPageHow";
// function LandingPage() {
//   const [menuOpen, setMenuOpen] = useState(false);

//   const closeMenu = () => setMenuOpen(false);

//   useEffect(() => {
//     const elements = document.querySelectorAll(".landingPage [data-reveal]");
//     if (!("IntersectionObserver" in window)) {
//       elements.forEach((element) => element.classList.add("is-visible"));
//       return;
//     }
//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             entry.target.classList.add("is-visible");
//           } else {
//             entry.target.classList.remove("is-visible");
//           }
//         });
//       },
//       { threshold: 0.15, rootMargin: "0px 0px -35px 0px" },
//     );
//     elements.forEach((element) => observer.observe(element));
//     return () => observer.disconnect();
//   }, []);

//   const handleSectionClick = (event, sectionId) => {
//     event.preventDefault();
//     closeMenu();
//     document.getElementById(sectionId)?.scrollIntoView({
//       behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
//         ? "auto"
//         : "smooth",
//       block: "start",
//     });
//   };

//   return (
//     <main className="landingPage">
//       {/* NAWIGACJA */}
//       <LandingPageHeader
//         closeMenu={closeMenu}
//         menuOpen={menuOpen}
//         setMenuOpen={setMenuOpen}
//         handleSectionClick={handleSectionClick}
//       />
//       {/* HERO */}
//       <LandingPageHero handleSectionClick={handleSectionClick} />
//       {/* FUNKCJE */}
//       <LandingPageFunctions features={features} />
//       {/* JAK TO DZIAŁA */}
//       <LandingPageHow steps={steps} />
//       {/* O APLIKACJI */}
//       <LandingPageAbout />
//       {/* CTA */}
//       <LandingPageCTA />
//       {/* FOOTER */}
//       <LandingPageFooter />
//     </main>
//   );
// }

// export default LandingPage;
