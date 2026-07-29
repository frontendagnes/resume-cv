import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationCityIcon from "@mui/icons-material/LocationCity";

const decorationElement = (
  <svg
    className="sidebar-decoration"
    viewBox="0 0 120 120"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      position: "absolute",
      top: 0,
      left: "120px",
      width: "120px",
      height: "120px",
      opacity: 0.15,
    }}
  >
    <circle cx="120" cy="0" r="60" fill="#000" />
    <circle cx="120" cy="0" r="40" fill="none" stroke="#000" strokeWidth="1" />
    <circle cx="120" cy="0" r="20" fill="none" stroke="#000" strokeWidth="1" />
  </svg>
);

export const ColumnLayout = ({ resume = {}, formatDate }) => {
  const skillsList = resume?.skillsAll || resume?.skills || [];
  const languagesList = resume?.languages || [];
  const linksList = resume?.links || [];
  const coursesList = resume?.courses || [];
  const experienceList = resume?.experience || [];
  const educationList = resume?.education || [];

  return (
    <div className="resume-paper column-layout">
      {/* ===== SIDEBAR ===== */}
      <aside className="resume-sidebar">
        {decorationElement}

        {resume?.imagePath && (
          <div className="profile-container">
            <img
              src={resume.imagePath}
              alt="Profile"
              className="modern-profile-img"
            />
          </div>
        )}

        <section className="sidebar-section">
          <h3 className="sidebar-title">Kontakt</h3>
          {resume?.email && (
            <div className="contact-item">
              <EmailIcon /> <span>{resume.email}</span>
            </div>
          )}
          {resume?.phone && (
            <div className="contact-item">
              <PhoneIcon /> <span>{resume.phone}</span>
            </div>
          )}
          {resume?.city && (
            <div className="contact-item">
              <LocationCityIcon /> <span>{resume.city}</span>
            </div>
          )}
        </section>

        {skillsList.length > 0 && (
          <section className="sidebar-section">
            <h3 className="sidebar-title">Umiejętności</h3>
            <div className="tag-container-sidebar">
              {skillsList.map((skill, index) => (
                <span key={index} className="tag-sidebar">
                  {typeof skill === "object" ? skill.name : skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {languagesList.length > 0 && (
          <section className="sidebar-section">
            <h3 className="sidebar-title">Języki</h3>
            {languagesList.map((lang, index) => (
              <div key={lang.id || index} className="sidebar-lang-item">
                <strong>{lang.language_name || lang.name}</strong> {lang.level}
              </div>
            ))}
          </section>
        )}

        {linksList.length > 0 && (
          <section className="sidebar-section">
            <h3 className="sidebar-title">Linki</h3>
            {linksList.map((link, index) => (
              <div key={link.id || index} className="sidebar-lang-item">
                <strong>{link.label}:</strong> {link.url}
              </div>
            ))}
          </section>
        )}
      </aside>

      {/* ===== MAIN ===== */}
      <main className="resume-main">
        <header className="main-header">
          <h1>
            {resume?.firstName} {resume?.lastName}
          </h1>
          <p className="job-title-main">{resume?.targetPosition}</p>
        </header>

        {/* ===== DOŚWIADCZENIE ===== */}
        {experienceList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Doświadczenie</h2>
            <div className="timeline timeline-classic">
              {experienceList.map((exp, index) => (
                <div key={exp.id || index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(exp.startDate)} —{" "}
                    {formatDate(exp.endDate) || "Obecnie"}
                  </div>
                  <div className="content-col">
                    <p className="position">{exp.position}</p>
                    <p className="company">{exp.title}</p>
                    <p className="description">{exp.description}</p>
                    {exp.skills?.length > 0 && (
                      <div className="tag-container">
                        {exp.skills.map((s, idx) => (
                          <span key={idx} className="tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===== EDUKACJA ===== */}
        {educationList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Edukacja</h2>
            <div className="timeline timeline-classic">
              {educationList.map((edu, index) => (
                <div key={edu.id || index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
                  </div>
                  <div className="content-col">
                    <p className="position">{edu.degree}</p>
                    <p className="company">{edu.title}</p>
                    {edu.skills?.length > 0 && (
                      <div className="tag-container">
                        {edu.skills.map((s, idx) => (
                          <span key={idx} className="tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===== KURSY ===== */}
        {coursesList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Kursy i Certyfikaty</h2>
            <div className="timeline timeline-classic">
              {coursesList.map((course, index) => (
                <div key={course.id || index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(course.startDate)} —{" "}
                    {formatDate(course.endDate)}
                  </div>
                  <div className="content-col">
                    <p className="position">{course.title}</p>
                    <p className="company">{course.provider}</p>
                    {course.skills?.length > 0 && (
                      <div className="tag-container">
                        {course.skills.map((s, idx) => (
                          <span key={idx} className="tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume?.clause && (
          <footer className="resume-footer-clause">{resume.clause}</footer>
        )}
      </main>
    </div>
  );
};

// import EmailIcon from "@mui/icons-material/Email";
// import PhoneIcon from "@mui/icons-material/Phone";
// import LocationCityIcon from "@mui/icons-material/LocationCity";

// const decorationElement = (
//   <svg
//     className="sidebar-decoration"
//     viewBox="0 0 120 120"
//     xmlns="http://www.w3.org/2000/svg"
//     style={{
//       position: "absolute",
//       top: 0,
//       left: "120px",
//       width: "120px",
//       height: "120px",
//       opacity: 0.15,
//     }}
//   >
//     <circle cx="120" cy="0" r="60" fill="#000" />
//     <circle cx="120" cy="0" r="40" fill="none" stroke="#000" strokeWidth="1" />
//     <circle cx="120" cy="0" r="20" fill="none" stroke="#000" strokeWidth="1" />
//   </svg>
// );
// export const ColumnLayout = ({ resume, formatDate }) => (
//   <div className="resume-paper column-layout">
//     {/* ===== SIDEBAR ===== */}
//     <aside className="resume-sidebar">
//       {decorationElement}

//       {resume.imagePath && (
//         <div className="profile-container">
//           <img
//             src={resume.imagePath}
//             alt="Profile"
//             className="modern-profile-img"
//           />
//         </div>
//       )}

//       <section className="sidebar-section">
//         <h3 className="sidebar-title">Kontakt</h3>
//         <div className="contact-item">
//           <EmailIcon /> <span>{resume.email}</span>
//         </div>
//         <div className="contact-item">
//           <PhoneIcon /> <span>{resume.phone}</span>
//         </div>
//         <div className="contact-item">
//           <LocationCityIcon /> <span>{resume.city}</span>
//         </div>
//       </section>

//       {resume.skillsAll?.length > 0 && (
//         <section className="sidebar-section">
//           <h3 className="sidebar-title">Umiejętności</h3>
//           <div className="tag-container-sidebar">
//             {resume.skillsAll.map((skill) => (
//               <span key={skill} className="tag-sidebar">
//                 {skill}
//               </span>
//             ))}
//           </div>
//         </section>
//       )}

//       {resume.languages?.length > 0 && (
//         <section className="sidebar-section">
//           <h3 className="sidebar-title">Języki</h3>
//           {resume.languages.map((lang) => (
//             <div key={lang.id} className="sidebar-lang-item">
//               <strong>{lang.language_name}</strong> {lang.level}
//             </div>
//           ))}
//         </section>
//       )}

//       {resume.links?.length > 0 && (
//         <section className="sidebar-section">
//           <h3 className="sidebar-title">Linki</h3>
//           {resume.links.map((link) => (
//             <div key={link.id} className="sidebar-lang-item">
//               <strong>{link.label}:</strong> {link.url}
//             </div>
//           ))}
//         </section>
//       )}
//     </aside>

//     {/* ===== MAIN ===== */}
//     <main className="resume-main">
//       <header className="main-header">
//         <h1>
//           {resume.firstName} {resume.lastName}
//         </h1>
//         <p className="job-title-main">{resume.targetPosition}</p>
//       </header>

//       {/* ===== DOŚWIADCZENIE ===== */}
//       <section className="resume-section">
//         <h2 className="section-title">Doświadczenie</h2>
//         <div className="timeline timeline-classic">
//           {resume.experience?.map((exp, index) => (
//             <div key={index} className="timeline-item">
//               <div className="time-col">
//                 {formatDate(exp.startDate)} —{" "}
//                 {formatDate(exp.endDate) || "Obecnie"}
//               </div>
//               <div className="content-col">
//                 <p className="position">{exp.position}</p>
//                 <p className="company">{exp.title}</p>
//                 <p className="description">{exp.description}</p>
//                 {exp.skills?.length > 0 && (
//                   <div className="tag-container">
//                     {exp.skills.map((s) => (
//                       <span key={s} className="tag">
//                         {s}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* ===== EDUKACJA ===== */}
//       <section className="resume-section">
//         <h2 className="section-title">Edukacja</h2>
//         <div className="timeline timeline-classic">
//           {resume.education?.map((edu, index) => (
//             <div key={index} className="timeline-item">
//               <div className="time-col">
//                 {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
//               </div>
//               <div className="content-col">
//                 <p className="position">{edu.degree}</p>
//                 <p className="company">{edu.title}</p>
//                 {edu.skills?.length > 0 && (
//                   <div className="tag-container">
//                     {edu.skills.map((s) => (
//                       <span key={s} className="tag">
//                         {s}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       <section className="resume-section">
//         <h2 className="section-title">Kursy</h2>
//         <div className="timeline timeline-classic">
//           {resume.courses?.map((edu, index) => (
//             <div key={index} className="timeline-item">
//               <div className="time-col">
//                 {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
//               </div>
//               <div className="content-col">
//                 <p className="position">{edu.degree}</p>
//                 <p className="company">{edu.title}</p>
//                 {edu.skills?.length > 0 && (
//                   <div className="tag-container">
//                     {edu.skills.map((s) => (
//                       <span key={s} className="tag">
//                         {s}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>
//       <footer className="resume-footer-clause">{resume.clause}</footer>
//     </main>
//   </div>
// );
