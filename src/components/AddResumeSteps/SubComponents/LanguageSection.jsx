import { useState } from "react";
import { validateLanguageSection } from "../validateSteps";

//mui
import TranslateIcon from "@mui/icons-material/Translate";
import AddIcon from "@mui/icons-material/Add";

//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import SelectField from "../../SelectField/SelectField";
import ExtrasList from "./ExtrasList";
const LANGUAGE_LEVELS = [
  { value: "A1 (Podstawowy)", label: "A1" },
  { value: "A2 (Niższy średniozaawansowany)", label: "A2" }, // Dodałem dla kompletności
  { value: "B1 (Średniozaawansowany)", label: "B1" },
  { value: "B2 (Wyższy średniozaawansowany)", label: "B2" },
  { value: "C1 (Zaawansowany)", label: "C1" },
  { value: "C2 (Biegły)", label: "C2" },
  { value: "Ojczysty", label: "Ojczysty" },
];

function LanguageSection({ formData, onFormData, removeItem }) {
  const [errors, setErrors] = useState({});
  const addLanguage = () => {
    const { name, level } = formData.languagesDraft;

    const validationErrors = validateLanguageSection(formData.languagesDraft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onFormData((prev) => ({
      ...prev,
      languages: [...(prev.languages || []), { name, level }],
      languagesDraft: { name: "", level: "" },
    }));
  };
  const handleCahnge = (e) => {
    const { name, value } = e.target;

    const updatedDraft = {
      ...formData.languagesDraft,
      [name]: value,
    };

    const validationErrors = validateLanguageSection(updatedDraft);

    setErrors((prev) => ({
      ...prev,
      [name]: validationErrors?.[name] || "",
    }));

    onFormData((p) => ({
      ...p,
      languagesDraft: updatedDraft,
    }));
  };
  return (
    <section className="step3__extras-grid">
      {/* JĘZYKI OBCE */}
      <div className="extras-column">
        <h4 className="step-title">
          <TranslateIcon /> Języki obce
        </h4>
        <div className="extras-form">
          <InputField
            label="Język"
            name="name"
            value={formData.languagesDraft?.name || ""}
            onChange={handleCahnge}
            icon={<TranslateIcon />}
            error={errors.name}
          />
          <SelectField
            label="Wybierz poziom"
            name="level"
            options={LANGUAGE_LEVELS}
            value={formData.languagesDraft?.level || ""}
            onChange={handleCahnge}
            error={errors.level}
          />
          <ButtonApp
            text="Dodaj"
            onClick={addLanguage}
            startIcon={<AddIcon />}
            size="small"
            disabled={!formData.languagesDraft?.name}
          />
        </div>
        <ExtrasList
          items={formData.languages}
          collectionName="languages"
          onRemove={removeItem}
          renderContent={(item) => (
            <span>
              {item.name} ♦ {item.level}
            </span>
          )}
        />
      </div>
    </section>
  );
}

export default LanguageSection;
