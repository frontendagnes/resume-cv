export const validatePersonalData = (formData) => {
  const errors = {};

  /* ======================
     NORMALIZACJA
  ====================== */
  const firstName = formData.firstName?.trim();
  const lastName = formData.lastName?.trim();
  const email = formData.email?.trim();
  const city = formData.city?.trim();
  const phone = formData.phone;
  const genericSkill = formData.genericSkill
    ?.replace(/\s|-/g, "") // usuwa spacje i myślniki
    .trim();

  /* ======================
     REGEXY
  ====================== */

  // Email – standardowa, bezpieczna walidacja
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // 🇵🇱 Telefon:
  // +48123456789
  // 48123456789
  // 123456789
  const phoneRegex = /^(?:\+48|48)?[1-9][0-9]{8}$/;

  /* ======================
     IMIĘ
  ====================== */
  if (!firstName) {
    errors.firstName = "Podaj imię";
  } else if (firstName.length < 2) {
    errors.firstName = "Imię jest za krótkie";
  }

  /* ======================
     NAZWISKO
  ====================== */
  if (!lastName) {
    errors.lastName = "Podaj nazwisko";
  } else if (lastName.length < 2) {
    errors.lastName = "Nazwisko jest za krótkie";
  }

  /* ======================
     EMAIL
  ====================== */
  if (!email) {
    errors.email = "Podaj adres email";
  } else if (!emailRegex.test(email)) {
    errors.email = "Nieprawidłowy format email";
  }

  /* ======================
     TELEFON
  ====================== */
  if (!phone) {
    errors.phone = "Podaj numer telefonu";
  } else if (!phoneRegex.test(phone)) {
    errors.phone = "Nieprawidłowy numer telefonu";
  }

  /* ======================
     MIASTO
  ====================== */
  if (!city) {
    errors.city = "Podaj miejscowość";
  }
  if (!genericSkill) {
    errors.genericSkill = "Wpisz umiejętność";
  }

  // return Object.keys(errors).length ? errors : null;
  return errors
};
