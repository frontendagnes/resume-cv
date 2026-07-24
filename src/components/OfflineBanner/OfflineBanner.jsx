import { useState, useEffect } from "react";
import "./OfflineBanner.css"; // Dodaj własne style

const OfflineBanner = () => {
  // Sprawdzamy początkowy stan sieci
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isVisible, setIsVisible] = useState(!navigator.onLine);

  useEffect(() => {
    // Funkcje odpalane przy zmianie statusu sieci
    const handleOffline = () => {
      setIsOffline(true);
      setIsVisible(true); // Pokazujemy baner, gdy tracimy sieć
    };

    const handleOnline = () => {
      setIsOffline(false);
      // Opcjonalnie: ukrywamy baner po 3 sekundach od powrotu do sieci
      setTimeout(() => setIsVisible(false), 3000);
    };

    // Nasłuchiwanie zdarzeń z obiektu window
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    // Sprzątanie po odmontowaniu komponentu
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={`offline-banner ${isOffline ? "offline" : "online"}`}>
      <span>
        {isOffline
          ? "Jesteś w trybie offline. Niektóre funkcje (np. wgrywanie zdjęć) mogą być niedostępne, ale możesz przeglądać i edytować CV."
          : "Połączenie przywrócone! Jesteś online."}
      </span>
      {isOffline && (
        <button onClick={() => setIsVisible(false)}>X</button> // Przycisk do zamykania
      )}
    </div>
  );
};

export default OfflineBanner;