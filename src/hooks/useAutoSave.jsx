// src/hooks/useAutoSave.jsx
import { useEffect, useRef } from "react";
import { saveCVToDb } from "../api/db";

export function useAutoSave(formData, isOnline, setSyncState, delay = 1000) {
  // Przechowujemy ciąg znaków z poprzednią wersją danych
  const prevDataRef = useRef(JSON.stringify(formData));

  useEffect(() => {
    const currentDataStr = JSON.stringify(formData);

    // 1. Jeśli dane się NIE ZMIENIŁY od ostatniego renderu (np. przy otwarciu modala), NIC NIE ROBIMY!
    if (prevDataRef.current === currentDataStr) {
      return;
    }

    // Aktualizujemy ref dopiero, gdy wykryjemy prawdziwą zmianę przez użytkownika
    prevDataRef.current = currentDataStr;

    // 2. Jeśli użytkownik zaczął pisać -> przełączamy w "Zapisywanie..."
    setSyncState("syncing");

    const timer = setTimeout(async () => {
      try {
        // 3. Zabezpieczenie przed błędem IndexedDB:
        // Jeśli obiekt nie ma pola `id`, nadajemy mu tymczasowe ID (np. timestamp)
        const payloadToSave = {
          ...formData,
          id: formData.id || `temp_${Date.now()}`,
        };

        await saveCVToDb(payloadToSave);
        setSyncState(isOnline ? "synced" : "offline");
      } catch (err) {
        console.error("Błąd autozapisu:", err);
        setSyncState("offline");
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [formData, isOnline, setSyncState, delay]);
}
