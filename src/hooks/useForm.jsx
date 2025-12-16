import { useState, useCallback } from "react";
import { useAntySpam } from "./useAntySpam"; // Upewnij się, że ścieżka jest poprawna

/**
 * Niestandardowy hook do obsługi stanu, błędów i walidacji formularzy.
 * @param {object} initialValues - Początkowe wartości pól formularza.
 * @param {function} validateFunction - Funkcja walidująca (np. validateLogin).
 */
const useForm = (initialValues, validateFunction) => {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  // Anty-spam logic
  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();

  const resetForm = useCallback(() => {
    setFormData(initialValues);
    setErrors({});
    setMessage("");
    // Możesz także zresetować anty-spam jeśli to konieczne
    // setTestValue("");
  }, [initialValues]); // initialValues jako zależność
  // 1. Obsługa Zmian w Polach
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Aktualizacja danych formularza
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Aktualizacja błędów w locie (tylko dla danego pola)
    setErrors((prev) => {
      // Walidacja całego formularza z aktualną wartością
      const newErrors = validateFunction({ ...formData, [name]: value });

      return {
        ...prev,
        [name]: newErrors?.[name] || "",
      };
    });
  };

  // 2. Obsługa Błędów Serwera
  const setServerMessage = (msg) => {
    setMessage(msg);
  };

  // 3. Walidacja Całego Formularza (przed wysłaniem)
  const validateForm = () => {
    // Weryfikacja Anty-Spam
    if (!validateAntySpam()) {
      return false;
    }

    const validationErrors = validateFunction(formData);

    if (validationErrors) {
      setErrors(validationErrors);
      return false;
    }

    setErrors({}); // Wyczyść błędy, jeśli walidacja pomyślna
    return true;
  };

  // Zwrócenie stanu i funkcji potrzebnych komponentowi
  return {
    formData,
    setFormData, // Może być przydatne do resetowania
    errors,
    setErrors,
    message,
    setServerMessage,
    handleChange,
    validateForm,
    resetForm,
    // Anty-spam
    testValue,
    setTestValue,
    antySpamError,
  };
};
export default useForm;
