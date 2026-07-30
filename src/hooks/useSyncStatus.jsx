// src/hooks/useSyncStatus.js
import { useEffect, useState } from "react";
import useOnlineStatus from "./useOnlineStatus";
import { syncPendingRequests } from "../api/syncSrevice.js";
// synced (zielona ikona/pigułka) – wszystkie dane są na serwerze.
// syncing (spinner) – trwa wysyłanie lokalnych zmian z IndexedDB do API.
// offline (pomarańczowa/szara ikona) – brak sieci, nowe zmiany są zapisywane tylko lokalnie.


function useSyncStatus() {
  const isOnline = useOnlineStatus();
  // Zawsze zaczynamy od 'idle' (Brak zmian / Zsynchronizowano)
  const [syncState, setSyncState] = useState("idle");

  useEffect(() => {
    // Gdy tracimy sieć, przełączamy na 'offline'
    if (!isOnline) {
      setSyncState("offline");
    } else {
      // Gdy wracamy online i byliśmy offline, ustawiamy stan na 'idle'
      setSyncState((prev) => (prev === "offline" ? "idle" : prev));
    }
  }, [isOnline]);

  return { isOnline, syncState, setSyncState };
}

export default useSyncStatus;
