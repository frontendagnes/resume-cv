import "./ViewResume.css";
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
// Importujemy przygotowane layouty z pliku Layouts.js
// import { ClassicLayout, ColumnLayout } from "./Layouts";

function ViewResume() {
  const [resume, setResume] = useState(null);
  const { id } = useParams();
  const { printRef, handlePrint } = usePrint("mojeCv");

  // Hook motywu zarządza ładowaniem plików CSS (classic.css, modern.css itd.)
  const { activeId, setActiveId, themes } = useResumeTheme("classic");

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
      case "default":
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
      <div ref={printRef} className="resume-paper modern-style">{renderLayout()}</div>
    </div>
  );
}

export default ViewResume;

// import "./ViewResume.css";
// // import "./themes/default.css"
// import { useState, useEffect } from "react";
// import { useParams } from "react-router-dom";
// import { getFullCV } from "../../api/cvFunction";
// import usePrint from "../../hooks/usePrint";
// import { useResumeTheme } from "./useResumeTheme";
// // import { preloadThemes } from "./useResumeTheme";
// // MUI
// import EmailIcon from "@mui/icons-material/Email";
// import PhoneIcon from "@mui/icons-material/Phone";
// import LocationCityIcon from "@mui/icons-material/LocationCity";
// import PrintIcon from "@mui/icons-material/Print";
// // components
// import RenderLoader from "../RenderLoader/RenderLoader";
// import ThemeSwitcher from "./ThemeSwitcher/ThemeSwitcher";
// import ButtonApp from "../ButtonApp/ButtonApp";

// function ViewResume() {
//   const [resume, setResume] = useState(null);
//   const { id } = useParams();
//   const { printRef, handlePrint } = usePrint("mojeCv");

//   // ← hook motywu potrzebny do drukowania
//   const { activeId, setActiveId, themes } = useResumeTheme("classic");

//   // useEffect(() => {
//   //   preloadThemes();
//   // }, []);
//   useEffect(() => {
//     const fetchResume = async () => {
//       try {
//         const data = await getFullCV(id);
//         setResume(data);
//       } catch (error) {
//         console.error("View Resume Error:", error);
//       }
//     };
//     fetchResume();
//   }, [id]);

//   const formatDate = (dateString) => {
//     if (!dateString) return null;
//     const date = new Date(dateString);
//     return date.toLocaleDateString("pl-PL", {
//       year: "numeric",
//       month: "2-digit",
//     });
//   };

//   if (!resume) return <RenderLoader />;

//   return (
//     <div className="resume-page">
//       <header className="header-page">
//         <ButtonApp
//           startIcon={<PrintIcon />}
//           text="Drukuj"
//           onClick={handlePrint}
//         />
//         <ThemeSwitcher
//           themes={themes}
//           activeId={activeId}
//           onChange={setActiveId}
//         />
//       </header>
//       <div className="resume-paper modern-style" ref={printRef}>
//         <header className="resume-header">
//           <div className="header-left">
//             {resume.imagePath && (
//               <img
//                 src={resume.imagePath}
//                 alt="Profile"
//                 className="modern-profile-img"
//               />
//             )}
//             <div className="header-text">
//               <h1>
//                 {resume.firstName} {resume.lastName}
//               </h1>
//               <p className="job-title">{resume.targetPosition}</p>
//             </div>
//           </div>
//           <div className="header-contact">
//             <div>
//               <EmailIcon />
//               <strong>{resume.email}</strong>
//             </div>
//             <div>
//               <PhoneIcon />
//               <strong>{resume.phone}</strong>
//             </div>
//             <div>
//               <LocationCityIcon />
//               <strong>{resume.city}</strong>
//             </div>
//           </div>
//         </header>

//         <div className="resume-content">
//           <section className="resume-section">
//             <h2 className="section-title">Doświadczenie</h2>
//             <div className="timeline">
//               {resume.experience?.map((exp, index) => (
//                 <div key={index} className="timeline-item">
//                   <div className="time-col">
//                     {formatDate(exp.startDate)} —{" "}
//                     {formatDate(exp.endDate) || "Obecnie"}
//                   </div>
//                   <div className="content-col">
//                     <p className="position">{exp.position}</p>
//                     <p className="company">{exp.title}</p>
//                     <p className="description">{exp.description}</p>
//                     <div className="tag-container">
//                       {exp.skills?.map((s) => (
//                         <span key={s} className="tag">
//                           {s}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </section>

//           <section className="resume-section">
//             <h2 className="section-title">Edukacja</h2>
//             <div className="timeline">
//               {resume.education?.map((edu, index) => (
//                 <div key={index} className="timeline-item">
//                   <div className="time-col">
//                     {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
//                   </div>
//                   <div className="content-col">
//                     <p className="position">{edu.degree}</p>
//                     <p className="company">{edu.title}</p>
//                   </div>
//                   <div className="tag-container">
//                     {edu.skills?.map((s) => (
//                       <span key={s} className="tag">
//                         {s}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </section>

//           {resume.courses?.length > 0 && (
//             <section className="resume-section">
//               <h2 className="section-title">Kursy i Certyfikaty</h2>
//               <div className="timeline">
//                 {resume.courses.map((course, index) => (
//                   <div key={index} className="timeline-item">
//                     <p className="time-col">{formatDate(course.startDate)}</p>
//                     <div className="content-col">
//                       <p className="position">{course.title}</p>
//                       <p className="company">{course.provider}</p>
//                       <div className="tag-container">
//                         {course.skills?.map((s) => (
//                           <span key={s} className="tag">
//                             {s}
//                           </span>
//                         ))}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </section>
//           )}
//           {resume?.skillsAll.length > 0 && (
//             <section className="resume-section">
//               <h2 className="section-title">Umiejętności</h2>
//               <div className="tag-container large">
//                 {resume.skillsAll?.map((skill) => (
//                   <span key={skill} className="tag primary">
//                     {skill}
//                   </span>
//                 ))}
//               </div>
//             </section>
//           )}
//           {resume?.languages.length > 0 && (
//             <section className="resume-section">
//               <h2 className="section-title">Języki</h2>
//               <div className="tag-container large">
//                 {resume?.languages.map((lang) => (
//                   <span key={lang.id} className="tag primary">
//                     {lang.language_name} {lang.level}
//                   </span>
//                 ))}
//               </div>
//             </section>
//           )}
//           {resume?.links.length > 0 && (
//             <section className="resume-section">
//               <h2 className="section-title">Linki</h2>
//               <div className="tag-container large">
//                 {resume?.links.map((link) => (
//                   <span key={link.id} className="tag primary">
//                     {link.label}: {link.url}
//                   </span>
//                 ))}
//               </div>
//             </section>
//           )}

//           <footer className="resume-footer-clause">{resume.clause}</footer>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ViewResume;
