import { useState, useEffect } from "react";
import "./OfflineBanner.css"; // Dodaj własne style
import useOnlineStatus from "../../hooks/useOnlineStatus";
const OfflineBanner = () => {

  const isOffline = useOnlineStatus();

  if (isOffline) return null;

  return (
    <div className={`offline-banner ${!isOffline ? "offline" : "online"}`}>
      <span>
        {!isOffline
          ? "Jesteś w trybie offline. Niektóre funkcje (np. wgrywanie zdjęć) mogą być niedostępne, ale możesz przeglądać i edytować CV."
          : "Połączenie przywrócone! Jesteś online."}
      </span>
      {!isOffline && (
        <button onClick={() => setIsVisible(false)}>X</button> // Przycisk do zamykania
      )}
    </div>
  );
};

export default OfflineBanner;
