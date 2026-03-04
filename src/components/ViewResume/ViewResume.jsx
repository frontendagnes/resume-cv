import { useState, useEffect } from "react";
import "./ViewResume.css";
import usePrint from "../../hooks/usePrint";
import { useParams } from "react-router-dom";
import { getFullCV } from "../../api/cvFunction";
//mui
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationCityIcon from "@mui/icons-material/LocationCity";
// components
import RenderLoader from "../RenderLoader/RenderLoader";

function ViewResume() {
  const [resume, setResume] = useState(null);
  const { id } = useParams();

  const { printRef, handlePrint } = usePrint("mojeCv");
  // console.log("res>>", resume);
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

  return (
    <div className="resume-page">
      <button type="button" onClick={() => handlePrint()}>
        Drukuj
      </button>
      <div className="resume-paper modern-style" ref={printRef}>
        {/* HEADER - Imię, Nazwisko i Kontakt w jednym bloku */}
        <header className="resume-header">
          <div className="header-left">
            {resume.imagePath && (
              <img
                src={resume.imagePath}
                alt="Profile"
                className="modern-profile-img"
              />
            )}
            <div className="header-text">
              <h1>
                {resume.firstName} {resume.lastName}
              </h1>
              <p className="job-title">{resume.targetPosition}</p>
            </div>
          </div>
          <div className="header-contact">
            <div>
              <EmailIcon />
              <strong>{resume.email}</strong>
            </div>
            <div>
              <PhoneIcon />
              <strong>{resume.phone}</strong>
            </div>
            <div>
              <LocationCityIcon />
              <strong>{resume.city}</strong>
            </div>
          </div>
        </header>

        <div className="resume-content">
          {/* SEKCOJA DOŚWIADCZENIE */}
          <section className="resume-section">
            <h2 className="section-title">Doświadczenie</h2>
            <div className="timeline">
              {resume.experience?.map((exp, index) => (
                <div key={index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(exp.startDate)} —{" "}
                    {formatDate(exp.endDate) || "Obecnie"}
                  </div>
                  <div className="content-col">
                    <p className="position">{exp.position}</p>
                    <p className="company">{exp.title}</p>
                    <p className="description">{exp.description}</p>

                    <div className="tag-container">
                      {exp.skills?.map((s) => (
                        <span key={s} className="tag">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SEKCOJA EDUKACJA */}
          <section className="resume-section">
            <h2 className="section-title">Edukacja</h2>
            {resume.education?.map((edu, index) => (
              <div key={index} className="timeline-item ">
                <div className="time-col">
                  {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
                </div>
                <div className="content-col">
                  <p className="position">{edu.degree}</p>
                  <p className="company">{edu.title}</p>
                </div>
                <div className="tag-container">
                  {edu.skills?.map((s) => (
                    <span key={s} className="tag">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </section>
          {resume.courses?.length > 0 && (
            <section className="resume-section">
              <h2 className="section-title">Kursy i Certyfikaty</h2>
              <div className="timeline">
                {resume.courses.map((course, index) => (
                  <div key={index} className="timeline-item">
                    <p className="time-col">{formatDate(course.startDate)}</p>
                    <div className="content-col">
                      <p className="position">{course.title}</p>
                      <p className="company">{course.provider}</p>

                      <div className="tag-container">
                        {course.skills?.map((s) => (
                          <span key={s} className="tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {/* UMIEJĘTNOŚCI OGÓLNE */}
          <section className="resume-section">
            <h2 className="section-title">Umiejętności</h2>
            <div className="tag-container large">
              {resume.skillsAll?.map((skill) => (
                <span key={skill} className="tag primary">
                  {skill}
                </span>
              ))}
            </div>
          </section>
          <section className="resume-section">
            <h2 className="section-title">Języki</h2>
            <div className="tag-container large">
              {resume?.languages.map((lang) => (
                <span key={lang.id} className="tag primary">
                  {lang.language_name} {lang.level}
                </span>
              ))}
            </div>
          </section>
          <section className="resume-section">
            <h2 className="section-title">Linki</h2>
            <div className="tag-container large">
              {resume?.links.map((link) => (
                <span key={link.id} className="tag primary">
                  {link.label}: {link.url}
                </span>
              ))}
            </div>
          </section>

          <footer className="resume-footer-clause">{resume.clause}</footer>
        </div>
      </div>
    </div>
  );
}

export default ViewResume;

// import { useState, useEffect } from "react";
// import { useParams } from "react-router-dom";
// import { getFullCV } from "../../api/cvFunction";
// import "./ViewResume.css";

// function ViewResume() {
//   const [resume, setResume] = useState(null);
//   const { id } = useParams();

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

//   // Ulepszona funkcja formatowania daty
//   const formatDate = (dateString) => {
//     if (!dateString) return null;
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return null;
//     return date.toLocaleDateString("pl-PL", {
//       year: "numeric",
//       month: "2-digit",
//     });
//   };

//   if (!resume) return <div className="loading">Ładowanie dokumentu...</div>;

//   return (
//     <div className="resume-paper">
//       <button className="print-button" onClick={() => window.print()}>
//         Drukuj do PDF
//       </button>

//       <div className="resume-container">
//         {/* LEWA KOLUMNA - SIDEBAR */}
//         <aside className="resume-sidebar">
//           <div className="profile-section">
//             {resume.imagePath && (
//               <img
//                 src={resume.imagePath}
//                 alt="Profile"
//                 className="profile-img"
//               />
//             )}
//             <h1>
//               {resume.firstName} {resume.lastName}
//             </h1>
//             <p className="target-position">{resume.targetPosition}</p>
//           </div>

//           <div className="contact-info">
//             <h3>Kontakt</h3>
//             <p>📧 {resume.email}</p>
//             <p>📞 {resume.phone}</p>
//             <p>📍 {resume.city}</p>
//           </div>

//           {resume.skillsAll?.length > 0 && (
//             <div className="skills-section">
//               <h3>Umiejętności</h3>
//               <ul className="skills-list">
//                 {resume.skillsAll.map((skill, index) => (
//                   <li key={index}>{skill}</li>
//                 ))}
//               </ul>
//             </div>
//           )}
//         </aside>

//         {/* PRAWA KOLUMNA - TREŚĆ GŁÓWNA */}
//         <main className="resume-main">
//           {/* SEKCOJA DOŚWIADCZENIE - najważniejsza, więc na górze */}
//           <section className="resume-section">
//             <h2>Doświadczenie zawodowe</h2>
//             {resume.experience?.map((exp, index) => (
//               <div key={index} className="experience-item">
//                 <div className="item-header">
//                   <div className="title-group">
//                     <strong className="main-title">{exp.position}</strong>
//                     <span className="sub-title">{exp.title}</span>{" "}
//                     {/* Nazwa firmy */}
//                   </div>
//                   <span className="date-span">
//                     {formatDate(exp.startDate)} —{" "}
//                     {formatDate(exp.endDate) || "Obecnie"}
//                   </span>
//                 </div>
//                 <p className="item-description">{exp.description}</p>
//                 {exp.skills?.length > 0 && (
//                   <div className="item-tags">
//                     {exp.skills.map((s) => (
//                       <span key={s} className="mini-tag">
//                         {s}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </section>

//           {/* SEKCJA EDUKACJA */}
//           <section className="resume-section">
//             <h2>Edukacja</h2>
//             {resume.education?.map((edu, index) => (
//               <div key={index} className="education-item">
//                 <div className="item-header">
//                   <div className="title-group">
//                     <strong className="main-title">{edu.degree}</strong>
//                     <span className="sub-title">{edu.title}</span>{" "}
//                     {/* Nazwa szkoły */}
//                   </div>
//                   <span className="date-span">
//                     {formatDate(edu.startDate)} —{" "}
//                     {formatDate(edu.endDate) || "Obecnie"}
//                   </span>
//                 </div>
//               </div>
//             ))}
//           </section>

//           {/* SEKCJA KURSY */}
//           {resume.courses?.length > 0 && (
//             <section className="resume-section">
//               <h2>Kursy i Certyfikaty</h2>
//               {resume.courses.map((course, index) => (
//                 <div key={index} className="course-item">
//                   <div className="item-header">
//                     <div className="title-group">
//                       <strong className="main-title">{course.title}</strong>
//                       <span className="sub-title">{course.provider}</span>{" "}
//                       {/* Organizator */}
//                     </div>
//                     <span className="date-span">
//                       {formatDate(course.startDate)}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </section>
//           )}

//           {/* KLAUZULA RODO */}
//           {resume.clause && (
//             <footer className="resume-clause">
//               <p>{resume.clause}</p>
//             </footer>
//           )}
//         </main>
//       </div>
//     </div>
//   );
// }

// export default ViewResume;

// // import { useState, useEffect } from "react";
// // import { useParams } from "react-router-dom";
// // import { getFullCV } from "../../api/cvFunction";
// // import "./ViewResume.css";

// // function ViewResume() {
// //   const [resume, setResume] = useState(null);
// //   const { id } = useParams();

// //   useEffect(() => {
// //     const fetchResume = async () => {
// //       try {
// //         const data = await getFullCV(id);
// //         setResume(data);
// //       } catch (error) {
// //         console.error("View Resume Error:", error);
// //       }
// //     };
// //     fetchResume();
// //   }, [id]);

// //   const formatDate = (date) => {
// //     return new Date(date).toLocaleDateString();
// //   };
// //   if (!resume) return <div className="loading">Ładowanie dokumentu...</div>;

// //   return (
// //     <div className="resume-paper">
// //       <button className="print-button">Drukuj do PDF</button>
// //       <div className="resume-container">
// //         {/* LEWA KOLUMNA - SIDEBAR */}
// //         <aside className="resume-sidebar">
// //           <div className="profile-section">
// //             {resume.imagePath && (
// //               <img
// //                 src={resume.imagePath}
// //                 alt="Profile"
// //                 className="profile-img"
// //               />
// //             )}
// //             <h1>
// //               {resume.firstName} {resume.lastName}
// //             </h1>
// //             <p className="target-position">{resume.targetPosition}</p>
// //           </div>
// //           <div className="contact-info">
// //             <h3>Kontakt</h3>
// //             <p>📧 {resume.email}</p>
// //             <p>📞 {resume.phone}</p>
// //             <p>📍 {resume.city}</p>
// //           </div>
// //           {resume.skillsAll?.length > 0 && (
// //             <div className="skills-section">
// //               <h3>Umiejętności</h3>
// //               <ul>
// //                 {resume.skillsAll?.map((skill, index) => (
// //                   <li key={index}>{skill}</li>
// //                 ))}
// //               </ul>
// //             </div>
// //           )}
// //         </aside>

// //         {/* PRAWA KOLUMNA - TREŚĆ GŁÓWNA */}
// //         <main className="resume-main">
// //           <section className="resume-section">
// //             <h2>Edukacja</h2>
// //             {resume.education?.map((edu, index) => (
// //               <div key={index} className="education-item">
// //                 <div className="item-header">
// //                   <strong>{edu.degree}</strong>
// //                   <span>
// //                     {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
// //                   </span>
// //                 </div>
// //                 <div className="school-name">{edu.title}</div>
// //               </div>
// //             ))}
// //           </section>

// //           <section className="resume-section">
// //             <h2>Doświadczenie zawodowe</h2>
// //             {resume.experience?.map((exp, index) => (
// //               <div key={index} className="experience-item">
// //                 <div className="item-header">
// //                   <strong>{exp.position}</strong>
// //                   <span>
// //                     {formatDate(exp.startDate)} -{" "}
// //                     {formatDate(exp.endDate) || "Obecnie"}
// //                   </span>
// //                 </div>
// //                 <div className="company-name">{exp.title}</div>
// //                 <p>{exp.description}</p>
// //                 {exp.skills?.length > 0 && (
// //                   <div className="item-tags">
// //                     {exp.skills.map((s) => (
// //                       <span key={s}>{s}</span>
// //                     ))}
// //                   </div>
// //                 )}
// //               </div>
// //             ))}
// //           </section>
// //           {resume.courses?.length > 0 && (
// //             <section className="resume-section">
// //               <h2>Kursy i Certyfikaty</h2>
// //               {resume.courses.map((course, index) => (
// //                 <div key={index} className="course-item">
// //                   <strong>{course.title}</strong> (
// //                   {formatDate(course.startDate)} - {formatDate(course.endDate)})
// //                 </div>
// //               ))}
// //             </section>
// //           )}

// //           {/* KLAUZULA RODO NA SAMYM DOLE */}
// //           <footer className="resume-clause">
// //             <p>{resume.clause}</p>
// //           </footer>
// //         </main>
// //       </div>
// //     </div>
// //   );
// // }

// // export default ViewResume;
