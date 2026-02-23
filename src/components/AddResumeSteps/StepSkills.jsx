import "./Step.css";
// mui icons
import { Divider } from "@mui/material";
// components
import SkillsSection from "./SubComponents/SkillsSection";
import LanguageSection from "./SubComponents/LanguageSection";
import LinksSection from "./SubComponents/LinksSection";

function StepSkills({ formData, onFormData }) {
  const removeItem = (key, index) => {
    onFormData((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="step3">
      <SkillsSection onFormData={onFormData} formData={formData} />

      <Divider />

      <div className="step3__extras">
        <LanguageSection
          formData={formData}
          onFormData={onFormData}
          removeItem={removeItem}
        />

        <LinksSection
          formData={formData}
          onFormData={onFormData}
          removeItem={removeItem}
        />
      </div>
    </div>
  );
}

export default StepSkills;
