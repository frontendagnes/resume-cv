// src/hooks/useResumeSync.js

import { useState, useEffect, useCallback } from "react";
import isEqual from "lodash/isEqual.js";
import useOnlineStatus from "./useOnlineStatus";

// ============================================================
// HOOK – SYNCHRONIZACJA FORMULARZA CV
// ============================================================

function useResumeSync({ formData, initialFormData }) {
  const isOnline = useOnlineStatus();

  const [syncState, setSyncState] = useState("idle");

  // ----------------------------------------------------------
  // WYKRYWANIE ZMIAN W FORMULARZU
  // ----------------------------------------------------------

  const isFormChanged = !isEqual(formData, initialFormData.current);

  // ----------------------------------------------------------
  // REAKCJA NA ZMIANĘ DANYCH LUB POŁĄCZENIA
  // ----------------------------------------------------------

  useEffect(() => {
    // Nie nadpisujemy statusu podczas zapisywania.
    if (syncState === "syncing") {
      return;
    }

    // Zmieniony formularz wymaga zapisania.
    if (isFormChanged) {
      if (syncState !== "unsaved") {
        setSyncState("unsaved");
      }

      return;
    }

    // Brak połączenia.
    if (!isOnline) {
      if (syncState !== "offline") {
        setSyncState("offline");
      }

      return;
    }

    // Powrót internetu.
    if (syncState === "offline" || syncState === "unsaved") {
      setSyncState("idle");
    }
  }, [isFormChanged, syncState, isOnline]);

  // ----------------------------------------------------------
  // ROZPOCZĘCIE ZAPISU
  // ----------------------------------------------------------

  const startSync = useCallback(() => {
    setSyncState("syncing");
  }, []);

  // ----------------------------------------------------------
  // ZAKOŃCZENIE ZAPISU
  // ----------------------------------------------------------

  const finishSync = useCallback(
    (result) => {
      const savedLocally =
        result?.message === "Zapisano lokalnie (tryb offline)";

      // ------------------------------------------------------
      // ZAPIS LOKALNY LUB OPERACJA PRZEKAZANA DO KOLEJKI
      // ------------------------------------------------------

      if (savedLocally) {
        // Nie aktualizujemy initialFormData.current.
        // Dane nadal oczekują na potwierdzenie serwera.
        setSyncState("unsaved");
        return;
      }

      // ------------------------------------------------------
      // POTWIERDZONY ZAPIS ONLINE
      // ------------------------------------------------------

      initialFormData.current = formData;

      setSyncState("synced");
    },
    [formData, initialFormData],
  );

  // ----------------------------------------------------------
  // BŁĄD ZAPISU
  // ----------------------------------------------------------

  const failSync = useCallback(() => {
    setSyncState("unsaved");
  }, []);

  return {
    isOnline,
    syncState,
    isFormChanged,
    startSync,
    finishSync,
    failSync,
    setSyncState,
  };
}

export default useResumeSync;
