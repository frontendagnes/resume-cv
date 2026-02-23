// W pliku z walidacjami (np. resumeAddModal.utils.jsx)
export const validateStep0 = (formData) => {
  const errors = {};

  if (!formData.title || formData.title.trim() === "") {
    errors.title = "Podaj tytuł dokumentu";
  }
  if (formData.title.length < 3) {
    errors.title = "Tytuł powinien składać się conajmniej z 3 znaków";
  }
  // Możesz też dodać walidację dla drugiego pola
  //   if (!formData.targetPosition || formData.targetPosition.trim() === "") {
  //     errors.targetPosition = "Podaj stanowisko, na które aplikujesz";
  //   }

  return errors;
};

export const validateLinkSection = (draft) => {
  const errors = {};

  const startsWithInvalidW = /^(https?:\/\/)?(w{1,2}\.|w{4,}\.)/i;
  // const urlRegex =
  // /^(https?:\/\/)?(www\.)?[a-zA-Z0-9][a-zA-Z0-9-]{1,61}(\.[a-zA-Z0-9-]{1,61})*\.[a-zA-Z]{2,}/i;
  const urlRegex =
    /^(https?:\/\/)?(www\.)?[a-zA-Z0-9][a-zA-Z0-9-]{1,61}(\.[a-zA-Z0-9-]{1,61})*\.[a-zA-Z]{2,}(\/.*)?/i;
  if (!draft.label || draft.label.trim() === "") {
    errors.label = "Podaj nazwę linku";
  }

  if (!draft.url || draft.url.trim() === "") {
    errors.url = "Podaj adres URL";
  } else if (startsWithInvalidW.test(draft.url.trim())) {
    errors.url = "Podaj pełny adres z rozszerzeniem (np. linkedin.com/in/jan)";
  } else if (!urlRegex.test(draft.url.trim())) {
    errors.url = "Podaj pełny adres z rozszerzeniem (np. linkedin.com/in/jan)";
  }

  return errors;
};

export const validateLanguageSection = (draft) => {
  const errors = {};
  if (!draft.name) {
    errors.name = "Wpisz język";
  }
  if (!draft.level) {
    errors.level = "Podaj poziom znajomości języka";
  }
  return errors;
};

export const validateGenericEntry = (
  draft,
  primaryFieldName,
  secondaryFieldName,
) => {
  const errors = {};

  if (!draft[primaryFieldName]?.trim()) {
    errors[primaryFieldName] = "To pole jest wymagane";
  }

  if (!draft[secondaryFieldName]?.trim()) {
    errors[secondaryFieldName] = "To pole jest wymagane";
  }

  return errors;
};
