// ✅ Uniwersalna walidacja wszystkich kroków
export const validateWizardSteps = (steps, formData) => {
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!step.validate) continue;

    const errors = step.validate(formData) || {};
    if (Object.keys(errors).length) {
      return {
        isValid: false,
        stepIndex: i,
        errors,
      };
    }
  }

  return { isValid: true };
};
