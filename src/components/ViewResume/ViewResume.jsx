import "./ViewResume.css";
// import "./themes/classic.css";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getFullCV } from "../../api/cvFunction";
import usePrint from "../../hooks/usePrint";
import { useResumeTheme } from "./useResumeTheme";

import PrintIcon from "@mui/icons-material/Print";
import RenderLoader from "../RenderLoader/RenderLoader";
import ThemeSwitcher from "./ThemeSwitcher/ThemeSwitcher";
import ButtonApp from "../ButtonApp/ButtonApp";
import { ClassicLayout } from "./Layouts/ClassicLayout";
import { ColumnLayout } from "./Layouts/ColumnLayout";

function ViewResume() {
  const [resume, setResume] = useState(null);
  const { id } = useParams();
  const { printRef, handlePrint } = usePrint("mojeCv");

  // Hook motywu zarządza ładowaniem plików CSS (classic.css, modern.css itd.)
  const { activeId, setActiveId, themes, themeClass } = useResumeTheme("classic");

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const data = await getFullCV(id);
        setResume(data);
      } catch (error) {
        console.error("View Resume Error:", error);
      }
    };
    fetchResume();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  if (!resume) return <RenderLoader />;

  /**
   * Funkcja wybierająca odpowiedni szkielet JSX na podstawie activeId.
   * Switcher zmienia activeId -> Hook podmienia CSS -> Ten komponent podmienia JSX.
   */
  const renderLayout = () => {
    const commonProps = { resume, formatDate };

    switch (activeId) {
      case "column":
      case "collumn":
        return <ColumnLayout {...commonProps} />;
      case "classic":
      case "minimal":
      case "modern":
      default:
        return <ClassicLayout {...commonProps} />;
    }
  };

  return (
    <div className="resume-page">
      <header className="header-page">
        <ButtonApp
          startIcon={<PrintIcon />}
          text="Drukuj"
          onClick={handlePrint}
        />
        <ThemeSwitcher
          themes={themes}
          activeId={activeId}
          onChange={setActiveId}
        />
      </header>

      {/* Ten element jest przechwytywany przez hook drukowania */}
      <div ref={printRef} className={`resume-paper modern-style ${themeClass}`}>
        {renderLayout()}
      </div>
    </div>
  );
}

export default ViewResume;