import { useState, useEffect, useCallback } from "react";
import { ALERT_ERROR, ALERT_SUCCESS } from "../state/actionTypes";
import { useStateValue } from "../state/StateProvider";
import { jwtDecode } from "jwt-decode"; // Importuj bibliotekę do dekodowania JWT

// Konfiguracja: Czas, przed którym ma się pojawić ostrzeżenie (w sekundach)
const WARNING_TIME_SECONDS = 5 * 60; // 5 minut

export const useSessionTimer = (logoutFunction, refreshFunction) => {
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [isExpiring, setIsExpiring] = useState(false); // True, gdy zostało < 5 minut
  const [, dispatch] = useStateValue();
  // Funkcja do pobierania czasu wygaśnięcia z tokenu
  const getExpirationTime = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setSecondsLeft(null);
      return 0;
    }

    try {
      const decoded = jwtDecode(token);
      // Czas exp jest w sekundach od epoki, current time też musi być w sekundach
      const currentTime = Date.now() / 1000;
      return decoded.exp - currentTime;
    } catch (error) {
      console.error("Błąd dekodowania tokenu:", error);
      // logoutFunction(); // Wyloguj, jeśli token jest nieprawidłowy
      return 0;
    }
  }, []);

  useEffect(() => {
    let timer;

    // 1. Ustawienie początkowego czasu
    const initialTimeLeft = getExpirationTime();
    setSecondsLeft(Math.floor(initialTimeLeft));

    if (initialTimeLeft > 0) {
      // 2. Uruchomienie interwału odliczającego
      timer = setInterval(() => {
        setSecondsLeft((prevTime) => {
          const newTime = prevTime - 1;

          // Ostrzeżenie (poniżej 5 minut)
          if (newTime <= WARNING_TIME_SECONDS) {
            setIsExpiring(true);
          }

          // Wylogowanie (czas minął)
          if (newTime <= 0) {
            clearInterval(timer);
            logoutFunction();
            return 0;
          }
          return newTime;
        });
      }, 1000);
    } else if (initialTimeLeft <= 0) {
      // Natychmiastowe wylogowanie, jeśli token już wygasł
      logoutFunction();
    }

    // 3. Czyszczenie interwału po demontażu komponentu
    return () => clearInterval(timer);
  }, [getExpirationTime, logoutFunction]);

  // Funkcja do odświeżenia tokenu i zresetowania timera
  const handleRefresh = async () => {
    try {
      await refreshFunction(); // Wywołanie funkcji API do odświeżenia

      // Zresetowanie stanu po sukcesie
      const newTimeLeft = getExpirationTime();
      setSecondsLeft(Math.floor(newTimeLeft));
      setIsExpiring(false); // Ukryj ostrzeżenie
      dispatch({ type: ALERT_SUCCESS, item: "Sesja została przedłużona." });
    } catch (error) {
      console.error("Nie udało się odświeżyć sesji:", error);
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się przedłużyć sesji. Zostaniesz wylogowany.",
      });
      logoutFunction();
    }
  };

  return {
    secondsLeft,
    isExpiring,
    handleRefresh,
  };
};
