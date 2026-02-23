import { useState } from "react";
//mui
import PsychologyIcon from "@mui/icons-material/Psychology";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
//components
import SkillsList from "./SkillsList";
import Tooltip from "../../Tooltip/Tooltip";
import InputField from "../../InputField/InputField";
function SkillsSection({ onFormData, formData }) {
  const [genericSkill, setGenericSkill] = useState("");
  const [error, setError] = useState("");

  const addSkill = () => {
    if (!genericSkill) {
      setError("Nie wpisałeś umiejętności");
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
  const removeSkills = (newSkillsArray) => {
    onFormData((prev) => ({ ...prev, skillsAll: newSkillsArray }));
  };
  const handleChange = (e) => {
    const { value } = e.target;
    setGenericSkill(value);
    if (!value.trim()) {
      setError("Wprowadź umiejętność");
    } else {
      setError("");
    }
  };
  return (
    <section className="step3__section">
      <h4 className="step-title">
        <PsychologyIcon /> Umiejętności ogólne
      </h4>
      <div className="step3__input">
        <InputField
          name="genericSkill"
          label="Wpisz umiejętność np. prawo jazdy"
          value={genericSkill}
          onChange={handleChange}
          icon={<PsychologyIcon />}
          onKeyDown={(e) => e.key === "Enter" && addSkill()}
          error={error}
        />
        <Tooltip text="Dodaj umiejętność" left="-10px">
          <IconButton onClick={addSkill}>
            <AddIcon color="success" />
          </IconButton>
        </Tooltip>
      </div>
      <SkillsList skills={formData.skillsAll} onSkills={removeSkills} />
    </section>
  );
}

export default SkillsSection;
