import { useState } from "react";
import "./Step.css";

// mui icons
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import DateRangeIcon from "@mui/icons-material/DateRange";
import PsychologyIcon from "@mui/icons-material/Psychology";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";

// components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";
import SkillsList from "../AddResumeSteps/SkillsList";
import GenericEntryList from "./GenericEntryList";

/**
 * @param {string} title - Nagłówek sekcji
 * @param {function} onAdd - Funkcja aktualizująca stan globalny (formData)
 * @param {Array} entries - Aktualna lista wpisów z danej sekcji
 * @param {string} labelPlaceholder - Label dla pierwszego pola (np. "Firma")
 * @param {string} secondaryLabelPlaceholder - Label dla drugiego pola (np. "Stanowisko")
 * @param {string} primaryFieldName - Nazwa klucza dla pola 1 (np. "title")
 * @param {string} secondaryFieldName - Nazwa klucza dla pola 2 (np. "position" lub "provider")
 * @param {JSX.Element} icon - Ikona dla głównego pola
 */
function StepGenericEntry({
  title,
  onAdd,
  entries,
  labelPlaceholder,
  secondaryLabelPlaceholder,
  icon,
  primaryFieldName,
  secondaryFieldName,
}) {
  // Stan lokalny dla formularza nowej pozycji
  const [entry, setEntry] = useState({
    [primaryFieldName]: "",
    [secondaryFieldName]: "",
    startDate: "",
    endDate: "",
    description: "",
    skills: [],
  });

  const [tempSkill, setTempSkill] = useState("");

  const handleAddSkill = () => {
    if (tempSkill.trim()) {
      setEntry((prev) => ({ ...prev, skills: [...prev.skills, tempSkill] }));
      setTempSkill("");
    }
  };

  const saveFullEntry = () => {
    // Walidacja: wymagamy przynajmniej głównego pola i daty rozpoczęcia
    if (entry[primaryFieldName].trim() && entry.startDate) {
      const currentEntries = Array.isArray(entries) ? entries : [];
      onAdd([...currentEntries, entry]);

      // Resetujemy formularz do stanu początkowego
      setEntry({
        [primaryFieldName]: "",
        [secondaryFieldName]: "",
        startDate: "",
        endDate: "",
        description: "",
        skills: [],
      });
    }
  };

  return (
    <div className="generic-step">
      <div className="generic-step__form-box">
        <h4 className="generic-step__title">Nowa pozycja: {title}</h4>

        <div className="generic-step__inputs">
          {/* POLE 1: Główna nazwa (np. Firma, Szkoła, Nazwa kursu) */}
          <InputField
            label={labelPlaceholder}
            value={entry[primaryFieldName]}
            onChange={(e) =>
              setEntry({ ...entry, [primaryFieldName]: e.target.value })
            }
            icon={icon}
          />

          {/* POLE 2: Dodatkowa informacja (np. Stanowisko, Kierunek, Organizator) */}
          <InputField
            label={secondaryLabelPlaceholder}
            value={entry[secondaryFieldName]}
            onChange={(e) =>
              setEntry({ ...entry, [secondaryFieldName]: e.target.value })
            }
            icon={<BusinessCenterIcon />}
          />

          {/* GRUPA DAT */}
          <div className="generic-step__date-group">
            <InputField
              label="Od"
              type="date"
              value={entry.startDate}
              onChange={(e) =>
                setEntry({ ...entry, startDate: e.target.value })
              }
              icon={<DateRangeIcon />}
            />
            <InputField
              label="Do"
              type="date"
              value={entry.endDate}
              onChange={(e) => setEntry({ ...entry, endDate: e.target.value })}
              icon={<DateRangeIcon />}
            />
          </div>
        </div>

        {/* SEKCOJA UMIEJĘTNOŚCI DLA WPISU */}
        <div className="generic-step__skills-section">
          <div className="generic-step__skills-input">
            <InputField
              label="Umiejętność zdobyta w tej sekcji"
              value={tempSkill}
              onChange={(e) => setTempSkill(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && (e.preventDefault(), handleAddSkill())
              }
              icon={<PsychologyIcon />}
            />
            <IconButton onClick={handleAddSkill}>
              <AddIcon color="success" />
            </IconButton>
          </div>
          <SkillsList
            skills={entry.skills}
            onSkills={(newSkills) =>
              setEntry({ ...entry, skills: newSkills })
            }
          />
        </div>

        <ButtonApp
          onClick={saveFullEntry}
          text={`Zatwierdź i dodaj do listy`}
          startIcon={<AddIcon />}
          disabled={!entry[primaryFieldName].trim() || !entry.startDate}
          style={{ marginTop: "1.5rem", width: "100%" }}
        />
      </div>

      {/* LISTA JUŻ DODANYCH ELEMENTÓW */}
      <div className="generic-step__list-container">
        <h5>Twoje wpisy w sekcji {title}:</h5>
        <GenericEntryList
            entries={entries}
            onAdd={onAdd}
            primaryKey={primaryFieldName}
            secondaryKey={secondaryFieldName}
        />
      </div>
    </div>
  );
}

export default StepGenericEntry;
// function StepGenericEntry({ title, onAdd, entries, labelPlaceholder,secondaryLabelPlaceholder, icon }) {
//   // Dostosowujemy stan do pól z bazy SQL
//   // const [entry, setEntry] = useState({
//   //   title: "",
//   //   startDate: "",
//   //   endDate: "",
//   //   description: "",
//   //   skills: [],
//   // });
//   const [entry, setEntry] = useState(initialState);
//   const [tempSkill, setTempSkill] = useState("");

//   const handleAddSkill = () => {
//     if (tempSkill.trim()) {
//       setEntry((prev) => ({ ...prev, skills: [...prev.skills, tempSkill] }));
//       setTempSkill("");
//     }
//   };
//   const saveFullEntry = () => {
//     // if (entry.title.trim()) {
//     //   // Dodajemy zabezpieczenie: jeśli entries jest undefined, użyj pustej tablicy
//     //   const currentEntries = Array.isArray(entries) ? entries : [];
//     //   onAdd([...currentEntries, entry]);
//     if (entry.primaryText.trim() && entry.secondaryText.trim()) {
//       // Tworzymy obiekt dokładnie pod strukturę SQL
//       const finalEntry = {
//         [primaryFieldName]: entry.primaryText, // np. company: "Google"
//         [secondaryFieldName]: entry.secondaryText, // np. position: "Developer"
//         startDate: entry.startDate,
//         endDate: entry.endDate,
//         description: entry.description,
//         skills: entry.skills,
//       };

//       onAdd([...(Array.isArray(entries) ? entries : []), finalEntry]);
//       setEntry(initialState);
//     }
//   };

//   return (
//     <div className="generic-step">
//       <div className="generic-step__form-box">
//         <h4 className="generic-step__title">Nowa pozycja: {title}</h4>

//         <div className="generic-step">
//           {/* <InputField
//             label={labelPlaceholder}
//             value={entry.title}
//             onChange={(e) => setEntry({ ...entry, title: e.target.value })}
//             icon={icon}
//           /> */}
//           {/* POLE 1: Nazwa instytucji */}
//           <InputField
//             label={labelPlaceholder} // np. "Nazwa firmy"
//             value={entry.primaryText}
//             onChange={(e) =>
//               setEntry({ ...entry, primaryText: e.target.value })
//             }
//             icon={icon}
//           />

//           {/* POLE 2: Rola/Kierunek */}
//           <InputField
//             label={secondaryLabelPlaceholder} // np. "Stanowisko"
//             value={entry.secondaryText}
//             onChange={(e) =>
//               setEntry({ ...entry, secondaryText: e.target.value })
//             }
//             icon={<BusinessCenterIcon />} // Warto zaimportować ikonę teczki lub dyplomu
//           />
//           {/* Dwa osobne pola daty obok siebie */}
//           <div className="generic-step__date-group">
//             <InputField
//               label="Od"
//               type="date"
//               value={entry.startDate}
//               onChange={(e) =>
//                 setEntry({ ...entry, startDate: e.target.value })
//               }
//               icon={<DateRangeIcon />}
//             />
//             <InputField
//               label="Do"
//               type="date"
//               value={entry.endDate}
//               onChange={(e) => setEntry({ ...entry, endDate: e.target.value })}
//               icon={<DateRangeIcon />}
//             />
//           </div>
//         </div>

//         {/* Dodatkowe pole na opis (textarea) */}
//         {/* <div className="generic-step__row">
//           <InputField
//             label="Opis / Zakres obowiązków"
//             multiline
//             rows={3}
//             value={entry.description}
//             onChange={(e) =>
//               setEntry({ ...entry, description: e.target.value })
//             }
//             icon={<AssignmentIcon />}
//           />
//         </div> */}

//         <div className="generic-step__skills-section">
//           <div className="generic-step__skills-input">
//             <InputField
//               label="Umiejętność zdobyta"
//               value={tempSkill}
//               onChange={(e) => setTempSkill(e.target.value)}
//               onKeyDown={(e) =>
//                 e.key === "Enter" && (e.preventDefault(), handleAddSkill())
//               }
//               icon={<PsychologyIcon />}
//             />
//             <IconButton onClick={handleAddSkill}>
//               <AddIcon color="success" />
//             </IconButton>
//           </div>
//           <SkillsList
//             skills={entry.skills}
//             onSkills={(newSkills) => setEntry({ ...entry, skills: newSkills })}
//           />
//         </div>

//         <ButtonApp
//           onClick={saveFullEntry}
//           text={`Zatwierdź i dodaj do listy`}
//           startIcon={<AddIcon />}
//           disabled={!entry.title.trim() || !entry.startDate}
//           style={{ marginTop: "1.5rem", width: "100%" }}
//         />
//       </div>

//       {/* SEKCJA LISTY PODGLĄDU */}
//       <GenericEntryList entries={entries} onAdd={onAdd} />
//     </div>
//   );
// }

// export default StepGenericEntry;
