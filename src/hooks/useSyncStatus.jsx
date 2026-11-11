import { useEffect, useState } from "react";
import useOnlineStatus from "./useOnlineStatus";

function useSyncStatus() {
  const isOnline = useOnlineStatus();

  const [syncState, setSyncState] = useState(isOnline ? "idle" : "offline");

  // ==========================================================
  // GLOBALNA ZMIANA STANU SIECI
  // ==========================================================

  useEffect(() => {
    if (!isOnline) {
      // Utrata internetu ma natychmiast zmienić status badge.
      setSyncState("offline");
      return;
    }

    // Powrót internetu.
    // Zmieniamy tylko status offline, nie nadpisujemy
    // synchronizacji ani oczekujących zmian.
    setSyncState((previousState) =>
      previousState === "offline" ? "idle" : previousState,
    );
  }, [isOnline]);

  // ==========================================================
  // GLOBALNY STATUS SYNCHRONIZACJI
  // ==========================================================

  useEffect(() => {
    const handleSyncStatus = (event) => {
      const status = event.detail?.status;

      const allowedStatuses = [
        "idle",
        "offline",
        "syncing",
        "pending",
        "synced",
      ];

      if (!allowedStatuses.includes(status)) {
        return;
      }

      // Nie pozwalamy zdarzeniu synchronizacji nadpisać
      // statusu offline, jeżeli połączenie zostało utracone.
      if (!isOnline && status !== "offline") {
        return;
      }

      setSyncState(status);
    };

    window.addEventListener("app-sync-status", handleSyncStatus);

    return () => {
      window.removeEventListener("app-sync-status", handleSyncStatus);
    };
  }, [isOnline]);

  return {
    isOnline,
    syncState,
    setSyncState,
  };
}

export default useSyncStatus;

// import { useEffect, useState } from "react";
// import useOnlineStatus from "./useOnlineStatus";

// function useSyncStatus() {
//   const isOnline = useOnlineStatus();

//   const [syncState, setSyncState] = useState(isOnline ? "idle" : "offline");

//   // ==========================================================
//   // GLOBALNA ZMIANA STANU SIECI
//   // ==========================================================

//   useEffect(() => {
//     if (!isOnline) {
//       // Utrata internetu ma natychmiast zmienić status badge.
//       setSyncState("offline");
//     }
//   }, [isOnline]);

//   // ==========================================================
//   // GLOBALNY STATUS SYNCHRONIZACJI
//   // ==========================================================

//   useEffect(() => {
//     const handleSyncStatus = (event) => {
//       const status = event.detail?.status;

//       const allowedStatuses = [
//         "idle",
//         "offline",
//         "syncing",
//         "pending",
//         "synced",
//       ];

//       if (!allowedStatuses.includes(status)) {
//         return;
//       }

//       // Nie pozwalamy zdarzeniu synchronizacji nadpisać
//       // statusu offline, jeżeli połączenie zostało utracone.
//       if (!isOnline && status !== "offline") {
//         return;
//       }

//       setSyncState(status);
//     };

//     window.addEventListener("app-sync-status", handleSyncStatus);

//     return () => {
//       window.removeEventListener("app-sync-status", handleSyncStatus);
//     };
//   }, [isOnline]);

//   return {
//     isOnline,
//     syncState,
//     setSyncState,
//   };
// }

// export default useSyncStatus;
