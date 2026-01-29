import "./Step.css";

import { useState } from "react";
//mui
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import DateRangeIcon from "@mui/icons-material/DateRange";
import PsychologyIcon from "@mui/icons-material/Psychology";

//components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";
import SkillsList from "../AddResumeSteps/SkillsList";
import GenericEntryList from "./GenericEntryList";

function StepGenericEntry({ title, onAdd, entries, labelPlaceholder, icon }) {
  // Dostosowujemy stan do pól z bazy SQL
  const [entry, setEntry] = useState({
    title: "",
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
    if (entry.title.trim()) {
      // Dodajemy zabezpieczenie: jeśli entries jest undefined, użyj pustej tablicy
      const currentEntries = Array.isArray(entries) ? entries : [];
      onAdd([...currentEntries, entry]);

      setEntry({
        title: "",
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

        <div className="generic-step">
          <InputField
            label={labelPlaceholder}
            value={entry.title}
            onChange={(e) => setEntry({ ...entry, title: e.target.value })}
            icon={icon}
          />
          {/* Dwa osobne pola daty obok siebie */}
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

        {/* Dodatkowe pole na opis (textarea) */}
        {/* <div className="generic-step__row">
          <InputField
            label="Opis / Zakres obowiązków"
            multiline
            rows={3}
            value={entry.description}
            onChange={(e) =>
              setEntry({ ...entry, description: e.target.value })
            }
            icon={<AssignmentIcon />}
          />
        </div> */}

        <div className="generic-step__skills-section">
          <div className="generic-step__skills-input">
            <InputField
              label="Umiejętność zdobyta"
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
            onSkills={(newSkills) => setEntry({ ...entry, skills: newSkills })}
          />
        </div>

        <ButtonApp
          onClick={saveFullEntry}
          text={`Zatwierdź i dodaj do listy`}
          startIcon={<AddIcon />}
          disabled={!entry.title.trim() || !entry.startDate}
          style={{ marginTop: "1.5rem", width: "100%" }}
        />
      </div>

      {/* SEKCJA LISTY PODGLĄDU */}
      <GenericEntryList entries={entries} onAdd={onAdd} />
    </div>
  );
}

export default StepGenericEntry;
