import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationCityIcon from "@mui/icons-material/LocationCity";

export const ClassicLayout = ({ resume = {}, formatDate }) => {
  const skillsList = resume?.skillsAll || resume?.skills || [];
  const languagesList = resume?.languages || [];
  const linksList = resume?.links || [];
  const coursesList = resume?.courses || [];

  return (
    <>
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
          {resume.email && (
            <div>
              <EmailIcon />
              <strong>{resume.email}</strong>
            </div>
          )}
          {resume.phone && (
            <div>
              <PhoneIcon />
              <strong>{resume.phone}</strong>
            </div>
          )}
          {resume.city && (
            <div>
              <LocationCityIcon />
              <strong>{resume.city}</strong>
            </div>
          )}
        </div>
      </header>

      <div className="resume-content resume-content-print">
        {resume.experience?.length > 0 && (
          <section className="resume-section print-title">
            <h2 className="section-title">Doświadczenie</h2>
            <div className="timeline">
              {resume.experience.map((exp, index) => (
                <div key={exp.id || index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(exp.startDate)} —{" "}
                    {formatDate(exp.endDate) || "Obecnie"}
                  </div>
                  <div className="content-col">
                    <p className="position">{exp.position}</p>
                    <p className="company">{exp.title}</p>
                    <p className="description">{exp.description}</p>
                    <div className="tag-container">
                      {exp.skills?.map((s, idx) => (
                        <p key={idx} className="tag">
                          {s}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.education?.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Edukacja</h2>
            <div className="timeline">
              {resume.education.map((edu, index) => (
                <div key={edu.id || index} className="timeline-item">
                  <div className="time-col">
                    {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
                  </div>
                  <div className="content-col">
                    <p className="position">{edu.degree}</p>
                    <p className="company">{edu.title}</p>
                  </div>
                  <div className="tag-container">
                    {edu.skills?.map((s, idx) => (
                      <p key={idx} className="tag">
                        {s}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {coursesList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Kursy i Certyfikaty</h2>
            <div className="timeline">
              {coursesList.map((course, index) => (
                <div key={course.id || index} className="timeline-item">
                  <p className="time-col">
                    {formatDate(course.startDate)} —{" "}
                    {formatDate(course.endDate)}
                  </p>
                  <div className="content-col">
                    <p className="position">{course.title}</p>
                    <p className="company">{course.provider}</p>
                    <div className="tag-container">
                      {course.skills?.map((s, idx) => (
                        <p key={idx} className="tag">
                          {s}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {skillsList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Umiejętności</h2>
            <div className="tag-container large">
              {skillsList.map((skill, idx) => (
                <p key={idx} className="tag primary">
                  {typeof skill === "object" ? skill.name : skill}
                </p>
              ))}
            </div>
          </section>
        )}

        {languagesList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Języki</h2>
            <div className="tag-container large">
              {languagesList.map((lang, idx) => (
                <p key={lang.id || idx} className="tag primary">
                  {lang.language_name || lang.name} {lang.level}
                </p>
              ))}
            </div>
          </section>
        )}

        {linksList.length > 0 && (
          <section className="resume-section">
            <h2 className="section-title">Linki</h2>
            <div className="tag-container large">
              {linksList.map((link, idx) => (
                <p key={link.id || idx} className="tag primary">
                  {link.label}: {link.url}
                </p>
              ))}
            </div>
          </section>
        )}

        {resume.clause && (
          <footer className="resume-footer-clause">{resume.clause}</footer>
        )}
      </div>
    </>
  );
};

// import EmailIcon from "@mui/icons-material/Email";
// import PhoneIcon from "@mui/icons-material/Phone";
// import LocationCityIcon from "@mui/icons-material/LocationCity";

// import Wave from "../../Wave/Wave"
// export const ClassicLayout = ({ resume, formatDate }) => (
//   <>
//     <header className="resume-header">
//       <div className="header-left">
//         {resume.imagePath && (
//           <img
//             src={resume.imagePath}
//             alt="Profile"
//             className="modern-profile-img"
//           />
//         )}
//         <div className="header-text">
//           <h1>
//             {resume.firstName} {resume.lastName}
//           </h1>
//           <p className="job-title">{resume.targetPosition}</p>
//         </div>
//       </div>
//       <div className="header-contact">
//         <div>
//           <EmailIcon />
//           <strong>{resume.email}</strong>
//         </div>
//         <div>
//           <PhoneIcon />
//           <strong>{resume.phone}</strong>
//         </div>
//         <div>
//           <LocationCityIcon />
//           <strong>{resume.city}</strong>
//         </div>
//       </div>
//     </header>

//     <div className="resume-content resume-content-print">
//       <section className="resume-section print-title">
//         <h2 className="section-title">Doświadczenie</h2>
//         <div className="timeline">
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
//                 <div className="tag-container">
//                   {exp.skills?.map((s) => (
//                     <p key={s} className="tag">
//                       {s}
//                     </p>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       <section className="resume-section">
//         <h2 className="section-title">Edukacja</h2>
//         <div className="timeline">
//           {resume.education?.map((edu, index) => (
//             <div key={index} className="timeline-item">
//               <div className="time-col">
//                 {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
//               </div>
//               <div className="content-col">
//                 <p className="position">{edu.degree}</p>
//                 <p className="company">{edu.title}</p>
//               </div>
//               <div className="tag-container">
//                 {edu.skills?.map((s) => (
//                   <p key={s} className="tag">
//                     {s}
//                   </p>
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {resume.courses?.length > 0 && (
//         <section className="resume-section">
//           <h2 className="section-title">Kursy i Certyfikaty</h2>
//           <div className="timeline">
//             {resume.courses.map((course, index) => (
//               <div key={index} className="timeline-item">
//                 <p className="time-col">
//                   {formatDate(course.startDate)} — {formatDate(course.endDate)}
//                 </p>
//                 <div className="content-col">
//                   <p className="position">{course.title}</p>
//                   <p className="company">{course.provider}</p>
//                   <div className="tag-container">
//                     {course.skills?.map((s) => (
//                       <p key={s} className="tag">
//                         {s}
//                       </p>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </section>
//       )}

//       {resume?.skillsAll.length > 0 && (
//         <section className="resume-section">
//           <h2 className="section-title">Umiejętności</h2>
//           <div className="tag-container large">
//             {resume.skillsAll?.map((skill) => (
//               <p key={skill} className="tag primary">
//                 {skill}
//               </p>
//             ))}
//           </div>
//         </section>
//       )}

//       {resume?.languages.length > 0 && (
//         <section className="resume-section">
//           <h2 className="section-title">Języki</h2>
//           <div className="tag-container large">
//             {resume?.languages.map((lang) => (
//               <p key={lang.id} className="tag primary">
//                 {lang.language_name} {lang.level}
//               </p>
//             ))}
//           </div>
//         </section>
//       )}

//       {resume?.links.length > 0 && (
//         <section className="resume-section">
//           <h2 className="section-title">Linki</h2>
//           <div className="tag-container large">
//             {resume?.links.map((link) => (
//               <p key={link.id} className="tag primary">
//                 {link.label}: {link.url}
//               </p>
//             ))}
//           </div>
//         </section>
//       )}

//       <footer className="resume-footer-clause">{resume.clause}</footer>
//     </div>
//   </>
// );
