// hooks/useAntySpam.js
import { useState } from "react";
// Pamiętaj, aby zaimportować validateTest z Twojego pliku walidacji
import { validateTest } from "./validate"; // ⬅️ Upewnij się, że ścieżka jest poprawna

const INITIAL_TEST_VALUE = ""; // Ustaw to na wartość domyślną Twojej pułapki

export const useAntySpam = () => {
  const [test, setTest] = useState(INITIAL_TEST_VALUE);
  const [antySpamError, setAntySpamError] = useState("");

  /**
   * Wykonuje walidację antyspamową.
   * @returns {boolean} Zwraca true, jeśli walidacja się POWIODŁA (brak spamu).
   */
  const validateAntySpam = () => {
    setAntySpamError(""); // Czyścimy poprzednie błędy

    const antySpamMessage = validateTest(test);

    if (antySpamMessage) {
      setAntySpamError(antySpamMessage);
      return false; // Walidacja NIE powiodła się
    }

    return true; // Walidacja powiodła się
  };

  return {
    testValue: test, // Wartość do przekazania do inputa
    setTestValue: setTest, // Funkcja zmieniająca wartość inputa
    antySpamError, // Komunikat błędu do wyświetlenia
    validateAntySpam, // Funkcja walidująca do wywołania w handleSubmit
  };
};
