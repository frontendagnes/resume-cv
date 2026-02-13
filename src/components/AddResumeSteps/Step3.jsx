import { useState } from "react";
import "./Step.css";
import { ALERT_ERROR } from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";

// mui icons
import PsychologyIcon from "@mui/icons-material/Psychology";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import TranslateIcon from "@mui/icons-material/Translate";
import LinkIcon from "@mui/icons-material/Link";
import DeleteIcon from "@mui/icons-material/Delete";

// components
import InputField from "../InputField/InputField";
import SkillsList from "./SkillsList";
import Tooltip from "../Tooltip/Tooltip";
import ButtonApp from "../ButtonApp/ButtonApp";

function Step3({ formData, onFormData }) {
  const [genericSkill, setGenericSkill] = useState("");
  const [, dispatch] = useStateValue();

  // --- Logika dla Umiejętności (Twój oryginał) ---
  const addSkill = () => {
    if (!genericSkill) {
      dispatch({ type: ALERT_ERROR, item: "Nie wpisałeś umiejętności" });
      return;
    }
    onFormData((prev) => ({
      ...prev,
      skillsAll: [
        ...(Array.isArray(prev.skillsAll) ? prev.skillsAll : []),
        genericSkill.trim(),
      ],
    }));
    setGenericSkill("");
  };

  // --- Logika dla Języków ---
  const addLanguage = () => {
    const { name, level } = formData.languagesDraft;
    if (!name || !level) {
      dispatch({ type: ALERT_ERROR, item: "Wpisz język i wybierz poziom" });
      return;
    }
    onFormData((prev) => ({
      ...prev,
      languages: [...(prev.languages || []), { name, level }],
      languagesDraft: { name: "", level: "" }, // reset draftu
    }));
  };

  // --- Logika dla Linków ---
  const addLink = () => {
    const { label, url } = formData.linksDraft;
    if (!label || !url) {
      dispatch({ type: ALERT_ERROR, item: "Wpisz nazwę i adres URL" });
      return;
    }
    onFormData((prev) => ({
      ...prev,
      links: [...(prev.links || []), { label, url }],
      linksDraft: { label: "", url: "" }, // reset draftu
    }));
  };

  const removeItem = (key, index) => {
    onFormData((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="step3">
      {/* 1. SEKCJA SKILLS (Twoja oryginalna) */}
      <div className="step3__section">
        <h4 className="step-title">
          <PsychologyIcon /> Umiejętności ogólne
        </h4>
        <div className="step3__input">
          <InputField
            name="genericSkill"
            label="Wpisz umiejętność np. prawo jazdy"
            value={genericSkill}
            onChange={(e) => setGenericSkill(e.target.value)}
            icon={<PsychologyIcon />}
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
          />
          <Tooltip text="Dodaj umiejętność" left="-10px">
            <IconButton onClick={addSkill}>
              <AddIcon color="success" />
            </IconButton>
          </Tooltip>
        </div>
        <SkillsList
          skills={formData.skillsAll}
          onSkills={(newSkillsArray) =>
            onFormData((prev) => ({ ...prev, skillsAll: newSkillsArray }))
          }
        />
      </div>

      <hr className="step-divider" />

      {/* 2. SEKCJA JĘZYKI I LINKI (Dwie kolumny) */}
      <div className="step3__extras-grid">
        {/* JĘZYKI OBCE */}
        <div className="extras-column">
          <h4 className="step-title">
            <TranslateIcon /> Języki obce
          </h4>
          <div className="extras-form">
            <InputField
              label="Język"
              value={formData.languagesDraft?.name || ""}
              onChange={(e) =>
                onFormData((p) => ({
                  ...p,
                  languagesDraft: { ...p.languagesDraft, name: e.target.value },
                }))
              }
            />
            <select
              className="step3__select"
              value={formData.languagesDraft?.level || ""}
              onChange={(e) =>
                onFormData((p) => ({
                  ...p,
                  languagesDraft: {
                    ...p.languagesDraft,
                    level: e.target.value,
                  },
                }))
              }
            >
              <option value="">Wybierz poziom</option>
              <option value="A1 (Podstawowy)">A1</option>
              <option value="B2 (Średniozaawansowany)">B2</option>
              <option value="C1 (Zaawansowany)">C1</option>
              <option value="Ojczysty">Ojczysty</option>
            </select>
            <ButtonApp
              text="Dodaj"
              onClick={addLanguage}
              startIcon={<AddIcon />}
              size="small"
            />
          </div>

          <div className="extras-list">
            {formData.languages?.map((item, i) => (
              <div key={i} className="extra-item">
                <span>
                  {item.name} - {item.level}
                </span>
                <IconButton
                  onClick={() => removeItem("languages", i)}
                  size="small"
                >
                  <DeleteIcon fontSize="small" color="error" />
                </IconButton>
              </div>
            ))}
          </div>
        </div>

        {/* LINKI / SOCIAL MEDIA */}
        <div className="extras-column">
          <h4 className="step-title">
            <LinkIcon /> Linki / Portfolio
          </h4>
          <div className="extras-form">
            <InputField
              label="Nazwa (np. LinkedIn)"
              value={formData.linksDraft?.label || ""}
              onChange={(e) =>
                onFormData((p) => ({
                  ...p,
                  linksDraft: { ...p.linksDraft, label: e.target.value },
                }))
              }
            />
            <InputField
              label="URL (link)"
              value={formData.linksDraft?.url || ""}
              onChange={(e) =>
                onFormData((p) => ({
                  ...p,
                  linksDraft: { ...p.linksDraft, url: e.target.value },
                }))
              }
            />
            <ButtonApp
              text="Dodaj"
              onClick={addLink}
              startIcon={<AddIcon />}
              size="small"
            />
          </div>

          <div className="extras-list">
            {formData.links?.map((item, i) => (
              <div key={i} className="extra-item">
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.label}
                </a>
                <IconButton onClick={() => removeItem("links", i)} size="small">
                  <DeleteIcon fontSize="small" color="error" />
                </IconButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Step3;

// import { useState } from "react";
// import "./Step.css";
// import { ALERT_ERROR } from "../../state/actionTypes";
// import { useStateValue } from "../../state/StateProvider";
// //mui
// import PsychologyIcon from "@mui/icons-material/Psychology";
// import IconButton from "@mui/material/IconButton";
// import AddIcon from "@mui/icons-material/Add";

// //componets
// import InputField from "../InputField/InputField";
// import SkillsList from "./SkillsList";
// import Tooltip from "../Tooltip/Tooltip";
// function Step3({ formData, onFormData }) {
//   const [genericSkill, setGenericSkill] = useState("");
//   const [, dispatch] = useStateValue();

//   const addSkill = () => {
//     if (!genericSkill) {
//       dispatch({ type: ALERT_ERROR, item: "Nie wpisałeś umiejętności" });
//       return;
//     }
//     onFormData((prev) => {
//       // Zabezpieczenie: jeśli skillsAll z jakiegoś powodu nie istnieje, zrób pustą tablicę
//       const currentSkills = Array.isArray(prev.skillsAll) ? prev.skillsAll : [];

//       return {
//         ...prev,
//         skillsAll: [...currentSkills, genericSkill.trim()],
//       };
//     });

//     setGenericSkill("");
//   };
//   return (
//     <div className="step3">
//       <div className="step3__input">
//         <InputField
//           name="genericSkill"
//           label="Wpisz umiejętmość np. prawo jazdy"
//           value={genericSkill}
//           onChange={(e) => setGenericSkill(e.target.value)}
//           icon={<PsychologyIcon />}
//         />
//         <Tooltip text="Dodaj umięjętność" left="-10px">
//           <IconButton onClick={addSkill}>
//             <AddIcon color="success" />
//           </IconButton>
//         </Tooltip>
//       </div>
//       <SkillsList
//         skills={formData.skillsAll}
//         onSkills={(newSkillsArray) =>
//           onFormData((prev) => ({
//             ...prev,
//             skillsAll: newSkillsArray,
//           }))
//         }
//       />
//     </div>
//   );
// }

// export default Step3;
