// useGenericEntry.js
import { useState } from "react";
import { validateGenericEntry } from "../components/AddResumeSteps/validateSteps";

const createEmptyEntry = (primary, secondary) => ({
  [primary]: "",
  [secondary]: "",
  startDate: "",
  endDate: "",
  description: "",
  skills: [],
});

export function useGenericEntry({
  entries,
  onAdd,
  primaryFieldName,
  secondaryFieldName,
  formData,
  setFormData,
  draftKey,
}) {
  const [editingIndex, setEditingIndex] = useState(-1);
  const [errors, setErrors] = useState({});

  const draft = formData[draftKey];

  const updateDraft = (patch) => {
    setFormData((prev) => ({
      ...prev,
      [draftKey]: { ...prev[draftKey], ...patch },
    }));
  };

  const resetDraft = () => {
    setFormData((prev) => ({
      ...prev,
      [draftKey]: createEmptyEntry(primaryFieldName, secondaryFieldName),
    }));
  };

  const saveFullEntry = () => {
    const validationErrors = validateGenericEntry(
      draft,
      primaryFieldName,
      secondaryFieldName,
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    if (editingIndex > -1) {
      onAdd(entries.map((item, i) => (i === editingIndex ? draft : item)));
      setEditingIndex(-1);
    } else {
      onAdd([...(entries || []), draft]);
    }
    resetDraft();
  };

  const handleEditInitiated = (index) => {
    if (editingIndex === index) {
      setEditingIndex(-1);
      resetDraft();
    } else {
      setEditingIndex(index);
      setFormData((prev) => ({
        ...prev,
        [draftKey]: { ...entries[index], skills: [...entries[index].skills] },
      }));
    }
  };

  const handleFieldChange = (fieldName, value) => {
    const updatedDraft = { ...draft, [fieldName]: value };
    setFormData((prev) => ({ ...prev, [draftKey]: updatedDraft }));

    setErrors((prev) => {
      if (!prev || !prev[fieldName]) return prev;

      const updated = { ...prev };
      delete updated[fieldName];
      return updated;
    });
  };
  return {
    draft,
    errors,
    editingIndex,
    updateDraft,
    saveFullEntry,
    handleEditInitiated,
    handleFieldChange,
  };
}
