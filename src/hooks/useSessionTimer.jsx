import { useState, useEffect, useCallback, useRef } from "react";
import { jwtDecode } from "jwt-decode";

const WARNING_TIME_SECONDS = 5 * 60;

export const useSessionTimer = (logoutFunction, refreshFunction) => {
  const [secondsLeft, setSecondsLeft] = useState(null);

  const refreshInProgressRef = useRef(false);

  // ============================================================
  // ODCZYT CZASU WAŻNOŚCI ACCESS TOKENA
  // ============================================================

  const getExpirationTime = useCallback(() => {
    const token = localStorage.getItem("token");

    if (!token) return null;

    try {
      const decoded = jwtDecode(token);

      if (!decoded.exp) return 0;

      const currentTime = Date.now() / 1000;

      return Math.max(0, Math.floor(decoded.exp - currentTime));
    } catch (error) {
      console.error("Nie udało się odczytać access tokena:", error);
      return 0;
    }
  }, []);

  // ============================================================
  // AKTUALIZACJA LICZNIKA
  // ============================================================

  const updateExpiration = useCallback(() => {
    setSecondsLeft(getExpirationTime());
  }, [getExpirationTime]);

  // ============================================================
  // ODŚWIEŻANIE SESJI
  // ============================================================

  const handleRefresh = useCallback(async () => {
    if (!navigator.onLine) return false;

    if (refreshInProgressRef.current) return false;

    if (!localStorage.getItem("token")) return false;

    refreshInProgressRef.current = true;

    try {
      await refreshFunction();

      // Odczytujemy exp z nowego tokena.
      updateExpiration();

      return true;
    } catch (error) {
      console.error("Błąd odświeżania sesji:", error);

      // Wylogowanie tylko przy jednoznacznym odrzuceniu sesji.
      if ([401, 403].includes(error?.status)) {
        logoutFunction();
      }

      // Błędy sieciowe i 5xx nie powodują wylogowania.
      return false;
    } finally {
      refreshInProgressRef.current = false;
    }
  }, [refreshFunction, logoutFunction, updateExpiration]);

  // ============================================================
  // INICJALIZACJA I ODCZYT CO SEKUNDĘ
  // ============================================================

  useEffect(() => {
    updateExpiration();

    const timer = setInterval(updateExpiration, 1000);

    return () => clearInterval(timer);
  }, [updateExpiration]);

  // ============================================================
  // REAKCJA NA ZMIANĘ TOKENA
  // ============================================================

  useEffect(() => {
    const handleTokenUpdate = () => {
      updateExpiration();
    };

    window.addEventListener("auth-token-updated", handleTokenUpdate);

    const handleStorage = (event) => {
      if (event.key === "token") {
        updateExpiration();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("auth-token-updated", handleTokenUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, [updateExpiration]);

  // ============================================================
  // AUTOMATYCZNY REFRESH PO WYGAŚNIĘCIU ACCESS TOKENA
  // ============================================================

  useEffect(() => {
    if (secondsLeft !== 0) return;

    if (!navigator.onLine) return;

    if (!localStorage.getItem("token")) return;

    void handleRefresh();
  }, [secondsLeft, handleRefresh]);

  // ============================================================
  // REFRESH PO POWROCIE INTERNETU
  // ============================================================

  useEffect(() => {
    const handleOnline = () => {
      const remainingTime = getExpirationTime();

      setSecondsLeft(remainingTime);

      if (remainingTime !== null && remainingTime <= 0) {
        void handleRefresh();
      }
    };

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [getExpirationTime, handleRefresh]);

  // ============================================================
  // WARTOŚCI WYNIKOWE
  // ============================================================

  const isExpiring =
    secondsLeft !== null && secondsLeft <= WARNING_TIME_SECONDS;

  return {
    secondsLeft,
    isExpiring,
    handleRefresh,
  };
};

// import { useState, useEffect, useCallback } from "react";
// import { jwtDecode } from "jwt-decode";

// const WARNING_TIME_SECONDS = 5 * 60;

// export const useSessionTimer = (logoutFunction, refreshFunction) => {
//   const [secondsLeft, setSecondsLeft] = useState(null);
//   const [isExpiring, setIsExpiring] = useState(false);

//   const getExpirationTime = useCallback(() => {
//     const token = localStorage.getItem("token");
//     if (!token) return 0;
//     try {
//       const decoded = jwtDecode(token);
//       const currentTime = Date.now() / 1000;
//       return Math.floor(decoded.exp - currentTime);
//     } catch (error) {
//       return 0;
//     }
//   }, []);

//   // 1. 🕒 Efekt licznika (tylko odlicza czas)
//   useEffect(() => {
//     let timer;
//     const initialTime = getExpirationTime();
//     setSecondsLeft(initialTime);

//     if (initialTime > 0) {
//       timer = setInterval(() => {
//         setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
//       }, 1000);
//     }

//     return () => clearInterval(timer);
//   }, [getExpirationTime]);

//   // 2. 🚨 Efekt ostrzeżenia (obserwuje czas i ustawia flagę isExpiring)
//   useEffect(() => {
//     if (
//       secondsLeft !== null &&
//       secondsLeft <= WARNING_TIME_SECONDS &&
//       secondsLeft > 0
//     ) {
//       setIsExpiring(true);
//     } else if (secondsLeft > WARNING_TIME_SECONDS || secondsLeft === null) {
//       setIsExpiring(false);
//     }
//   }, [secondsLeft]);

//   // 3. 🚪 Efekt wylogowania (BEZPIECZNIE wywołuje logout, gdy czas minie)
//   useEffect(() => {
//     if (secondsLeft === 0) {
//       // Sprawdzamy czy token nadal istnieje, żeby nie wylogowywać wielokrotnie
//       if (localStorage.getItem("token")) {
//         logoutFunction();
//       }
//     }
//   }, [secondsLeft, logoutFunction]);

//   const handleRefresh = async () => {
//     try {
//       await refreshFunction();
//       const newTimeLeft = getExpirationTime();
//       setSecondsLeft(newTimeLeft);
//       setIsExpiring(false);
//     } catch (error) {
//       console.error("Błąd odświeżania:", error);
//       logoutFunction();
//     }
//   };

//   return { secondsLeft, isExpiring, handleRefresh };
// };
