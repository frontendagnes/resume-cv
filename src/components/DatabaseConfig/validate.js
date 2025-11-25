export const validate = (formData) => {
  const errors = {};
  if (formData.host.trim() === "") {
    errors.host = "Nazwa serwera jest wymagana.";
  }
  if (formData.user.trim() === "") {
    errors.user = "Nazwa użytkownika jest wymagana.";
  }
  if (formData.database.trim() === "") {
    errors.database = "Nazwa bazy danych jest wymagana.";
  }

  return Object.keys(errors).length ? errors : null;
};
