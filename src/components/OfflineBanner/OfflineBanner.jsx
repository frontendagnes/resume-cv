import { useState, useEffect } from "react";
import "./OfflineBanner.css";
import useOnlineStatus from "../../hooks/useOnlineStatus";

const OfflineBanner = () => {
  const isOnline = useOnlineStatus();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Pokaż banner przy jakiejkolwiek zmianie stanu sieci
    setIsVisible(true);

    // Jeśli połączono z powrotem z siecią, ukryj banner automatycznie po 3 sekundach
    if (isOnline) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!isVisible) return null;

  return (
    <div className={`offline-banner ${isOnline ? "online" : "offline"}`}>
      <span>
        {!isOnline
          ? "Jesteś w trybie offline. Niektóre funkcje mogą być niedostępne, ale możesz edytować CV."
          : "Połączenie przywrócone! Jesteś online."}
      </span>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        aria-label="Zamknij"
      >
        ✕
      </button>
    </div>
  );
};

export default OfflineBanner;
// import { useState, useEffect } from "react";
// import "./OfflineBanner.css"; // Dodaj własne style
// import useOnlineStatus from "../../hooks/useOnlineStatus";
// const OfflineBanner = () => {

//   const isOffline = useOnlineStatus();

//   if (isOffline) return null;

//   return (
//     <div className={`offline-banner ${!isOffline ? "offline" : "online"}`}>
//       <span>
//         {!isOffline
//           ? "Jesteś w trybie offline. Niektóre funkcje (np. wgrywanie zdjęć) mogą być niedostępne, ale możesz przeglądać i edytować CV."
//           : "Połączenie przywrócone! Jesteś online."}
//       </span>
//       {!isOffline && (
//         <button onClick={() => setIsVisible(false)}>X</button> // Przycisk do zamykania
//       )}
//     </div>
//   );
// };

// export default OfflineBanner;
