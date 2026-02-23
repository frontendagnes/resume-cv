import { useState } from "react";
//mui
import IconButton from "@mui/material/IconButton";
import PsychologyIcon from "@mui/icons-material/Psychology";
import AddIcon from "@mui/icons-material/Add";
//components
import InputField from "../../InputField/InputField";
import SkillsList from "./SkillsList";

function GenericStepSkills({ draft, updateDraft }) {
  const [tempSkill, setTempSkill] = useState("");
  const [error, setError] = useState("");

  const handleAddSkill = () => {
    if (!tempSkill.trim()) {
      setError("Wprowadź umiejętność");
      return;
    }

    updateDraft({
      skills: [...draft.skills, tempSkill.trim()],
    });

    setTempSkill("");
  };

  const handleChengeSkill = (e) => {
    const { value } = e.target;
    setTempSkill(value);
    if (!value.trim()) {
      setError("Wprowadź umiejętność");
    } else {
      setError("");
    }
  };
  return (
    <div className="generic-step__skills-section">
      <div className="generic-step__skills-input">
        <InputField
          label="Umiejętność zdobyta w tej sekcji"
          value={tempSkill}
          onChange={handleChengeSkill}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddSkill();
            }
          }}
          icon={<PsychologyIcon />}
          error={error}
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
  );
}

export default GenericStepSkills;
