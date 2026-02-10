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
import GenericEntryList from "./GenericEntryList.jsx";
const createEmptyEntry = (primary, secondary) => {
  return {
    [primary]: "",
    [secondary]: "",
    startDate: "",
    endDate: "",
    description: "",
    skills: [],
  };
};

function StepGenericEntry({
  title,
  entries,
  onAdd,
  labelPlaceholder,
  secondaryLabelPlaceholder,
  icon,
  primaryFieldName,
  secondaryFieldName,
  formData,
  setFormData,
  draftKey,
}) {
  const [tempSkill, setTempSkill] = useState("");

  const draft = formData[draftKey];

  // if (!draft) return null;
  if (!draft) {
    console.error(`Błąd: Brak klucza ${draftKey} w formData!`);
    return (
      <div className="step__error">
        Błąd konfiguracji: Klucz "draftKey" nie istnieje.
      </div>
    );
  }

  // onChange inouts
  const updateDraft = (patch) => {
    setFormData((prev) => ({
      ...prev,
      [draftKey]: { ...prev[draftKey], ...patch },
    }));
  };

  const saveFullEntry = () => {
    if (!draft[primaryFieldName].trim() || !draft.startDate) return;

    onAdd([...(entries || []), draft]);

    // reset draft po zapisie
    setFormData((prev) => ({
      ...prev,
      [draftKey]: createEmptyEntry(primaryFieldName, secondaryFieldName),
    }));
  };

  const handleAddSkill = () => {
    if (tempSkill.trim()) {
      updateDraft({ skills: [...draft.skills, tempSkill] });
      setTempSkill("");
    }
  };

  return (
    <div className="generic-step">
      <div className="generic-step__form-box">
        <h4 className="generic-step__title">Nowa pozycja: {title}</h4>
        <div className="generic-step__inputs">
          <InputField
            label={labelPlaceholder}
            value={draft[primaryFieldName]}
            onChange={(e) =>
              updateDraft({ [primaryFieldName]: e.target.value })
            }
            icon={icon}
          />
          <InputField
            label={secondaryLabelPlaceholder}
            value={draft[secondaryFieldName]}
            onChange={(e) =>
              updateDraft({ [secondaryFieldName]: e.target.value })
            }
            icon={<BusinessCenterIcon />}
          />
          <div className="generic-step__date-group">
            <InputField
              type="date"
              label="Od"
              value={draft.startDate}
              onChange={(e) => updateDraft({ startDate: e.target.value })}
              icon={<DateRangeIcon />}
            />

            <InputField
              type="date"
              label="Do"
              value={draft.endDate}
              onChange={(e) => updateDraft({ endDate: e.target.value })}
              icon={<DateRangeIcon />}
            />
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
              skills={draft.skills}
              onSkills={(newSkills) => updateDraft({ skills: newSkills })}
            />
          </div>
          <ButtonApp
            onClick={saveFullEntry}
            disabled={!draft[primaryFieldName] || !draft.startDate}
            text="Zatwierdź i dodaj"
            startIcon={<AddIcon />}
          />
        </div>
      </div>

      <GenericEntryList
        entries={entries}
        onAdd={onAdd}
        primaryKey={primaryFieldName}
        secondaryKey={secondaryFieldName}
      />
    </div>
  );
}

export default StepGenericEntry;