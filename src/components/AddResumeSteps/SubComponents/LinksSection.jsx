import { useState } from "react";
import { validateLinkSection } from "../validateSteps";
//mui
import AddIcon from "@mui/icons-material/Add";
import LinkIcon from "@mui/icons-material/Link";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import ExtrasList from "./ExtrasList";
function LinksSection({ formData, onFormData, removeItem }) {
  const [errors, setErrors] = useState({});

  const addLink = () => {
    setErrors({});
    const { label, url } = formData.linksDraft;

    const validationErrors = validateLinkSection(formData.linksDraft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onFormData((prev) => ({
      ...prev,
      links: [...(prev.links || []), { label, url }],
      linksDraft: { label: "", url: "" },
    }));
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    onFormData((p) => ({
      ...p,
      linksDraft: { ...p.linksDraft, [name]: value },
    }));

    const updatedDraft = { ...formData.linksDraft, [name]: value };
    const validationErrors = validateLinkSection(updatedDraft);
    setErrors((prev) => ({
      ...prev,
      [name]: validationErrors?.[name] || "",
    }));
  };
  return (
    <section className="extras-column">
      <h4 className="step-title">
        <LinkIcon /> Linki / Portfolio
      </h4>
      <div className="extras-form">
        <InputField
          label="Nazwa (np. LinkedIn)"
          name="label"
          value={formData.linksDraft?.label || ""}
          onChange={handleChange}
          icon={<DriveFileRenameOutlineIcon />}
          error={errors.label}
        />
        <InputField
          label="URL (link)"
          name="url"
          value={formData.linksDraft?.url || ""}
          onChange={handleChange}
          icon={<LinkIcon />}
          error={errors.url}
        />
        <ButtonApp
          text="Dodaj"
          onClick={addLink}
          startIcon={<AddIcon />}
          size="small"
          disabled={!formData.linksDraft?.url}
        />
      </div>
      <ExtrasList
        items={formData.links}
        collectionName="links"
        onRemove={removeItem}
        renderContent={(item) => (
          <a href={item.url} target="_blank" rel="noreferrer">
            {item.label} ♦ {item.url}
          </a>
        )}
      />
    </section>
  );
}

export default LinksSection;
