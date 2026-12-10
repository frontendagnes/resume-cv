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