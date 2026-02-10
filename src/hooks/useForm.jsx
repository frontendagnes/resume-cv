import { useState, useCallback } from "react";
import { useAntySpam } from "./useAntySpam";
import { fetchPreferences } from "../api/preferencesFunctions";
import { useStateValue } from "../state/StateProvider";
/**
 * hook do formularzy
 * @param {object} initialValues - początkowe wartości formularza
 * @param {function} validateFunction - funkcja walidacyjna (np. validatePersonalData)
 */
const useForm = (initialValues, validateFunction) => {
  const [{ user, preferences }] = useStateValue();
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isViewTips, setIsViewTips] = useState(false);

  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();

  // reset formularza
  const resetForm = useCallback(() => {
    setFormData(initialValues);
    setErrors({});
    setMessage("");
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMessage("");

    // najpierw aktualizujemy dane
    setFormData((prev) => {
      const nextData = { ...prev, [name]: value };

      // Walidację odpalamy osobną funkcją po aktualizacji stanu danych
      if (validateFunction) {
        const allErrors = validateFunction(nextData) || {};
        setErrors((prevErrors) => {
          const nextErrors = { ...prevErrors };
          if (allErrors[name]) {
            nextErrors[name] = allErrors[name];
          } else {
            delete nextErrors[name];
          }
          return nextErrors;
        });
      }

      return nextData;
    });
  };
  // 🔹 Live validation z tipsami
  const handleChangeTip = (e) => {
    const { name, value } = e.target;
    setMessage("");

    setFormData((prev) => {
      const nextData = { ...prev, [name]: value };

      // Tipsy dla imienia / nazwiska
      if (
        value.trim() !== "" &&
        (name === "firstName" || name === "lastName")
      ) {
        setIsViewTips(true);
      } else {
        setIsViewTips(false);
      }

      setErrors((prevErrors) => {
        const allErrors = validateFunction(nextData) || {};
        const nextErrors = { ...prevErrors };

        if (allErrors[name]) {
          nextErrors[name] = allErrors[name];
        } else {
          delete nextErrors[name];
        }

        return nextErrors;
      });

      return nextData;
    });
  };

  // 🔹 Submit validation
  const validateForm = () => {
    if (!validateAntySpam()) return false;

    const validationErrors = validateFunction(formData) || {};
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  // ustaw dane + walidacja wszystkich pól
  const setFormDataWithValidation = (newData) => {
    setFormData((prev) => {
      const updatedData = { ...prev, ...newData };

      // Walidacja na pełnym, złączonym obiekcie
      const validationErrors = validateFunction(updatedData) || {};
      setErrors(validationErrors);

      return updatedData;
    });
  };

  const setServerMessage = (msg) => setMessage(msg);

  const handleAutofill = () => {
    // Usunięto async, bo dane są w stanie
    console.log("start autofill z Reduxa");

    if (!preferences || !preferences.defaultPersonalId) {
      alert("Nie masz ustawionych żadnych domyślnych danych!");
      return;
    }

    const newValues = {
      firstName: preferences.firstName || "",
      lastName: preferences.lastName || "",
      email: preferences.userEmail || "", // Mapowanie z Twojego reducera
      phone: preferences.phone || "",
      city: preferences.city || "",
    };

    // Używamy Twojej bezpiecznej funkcji do aktualizacji i walidacji
    setFormDataWithValidation(newValues);
  };
  return {
    formData,
    setFormData,
    handleAutofill,
    errors,
    setErrors,
    message,
    setServerMessage,
    handleChange,
    handleChangeTip,
    validateForm,
    resetForm,
    setFormDataWithValidation,
    isViewTips,
    setIsViewTips,
    // anty-spam
    testValue,
    setTestValue,
    antySpamError,
  };
};

export default useForm;
