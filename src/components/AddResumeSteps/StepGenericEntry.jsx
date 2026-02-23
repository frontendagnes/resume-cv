// StepGenericEntry.jsx
import "./Step.css";
import { useGenericEntry } from "../../hooks/useGenericEntry";
import GenericEntryForm from "./SubComponents/StepGenericForm";
import GenericEntryList from "./SubComponents/GenericEntryList";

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
  const {
    draft,
    errors,
    editingIndex,
    updateDraft,
    saveFullEntry,
    handleEditInitiated,
    handleFieldChange,
  } = useGenericEntry({
    entries,
    onAdd,
    primaryFieldName,
    secondaryFieldName,
    formData,
    setFormData,
    draftKey,
  });

  if (!draft)
    return (
      <div className="step__error">
        Błąd konfiguracji: Klucz "draftKey" nie istnieje.
      </div>
    );

  return (
    <div className="generic-step">
      <GenericEntryForm
        title={title}
        draft={draft}
        updateDraft={updateDraft}
        onSave={saveFullEntry}
        primaryFieldName={primaryFieldName}
        secondaryFieldName={secondaryFieldName}
        labelPlaceholder={labelPlaceholder}
        secondaryLabelPlaceholder={secondaryLabelPlaceholder}
        icon={icon}
        editingIndex={editingIndex}
        errors={errors}
        onFieldChange={handleFieldChange}
      />
      <GenericEntryList
        entries={entries}
        onAdd={onAdd}
        onEdit={handleEditInitiated}
        primaryKey={primaryFieldName}
        secondaryKey={secondaryFieldName}
        editingIndex={editingIndex}
      />
    </div>
  );
}

export default StepGenericEntry;
