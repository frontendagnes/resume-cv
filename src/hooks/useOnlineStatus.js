// src/hooks/useOnlineStatus.js
import { useSyncExternalStore } from "react";

// Te funkcje pomocnicze żyją sobie poza hookiem, żeby nie tworzyć ich na nowo przy każdym renderze
const subscribe = (callback) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

const getSnapshot = () => navigator.onLine;

export const useOnlineStatus = () => {
  // Przekazujemy funkcje do Reacta, a on zwraca nam czystą wartość true/false
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);

  return isOnline; // Zwracamy dokładnie to samo co u Ciebie!
};

export default useOnlineStatus;

// // src/hooks/useOnlineStatus.js
// import { useState, useEffect } from "react";

// export const useOnlineStatus = () => {
//   const [isOnline, setIsOnline] = useState(navigator.onLine);

//   useEffect(() => {
//     const handleOnline = () => setIsOnline(true);
//     const handleOffline = () => setIsOnline(false);

//     window.addEventListener("online", handleOnline);
//     window.addEventListener("offline", handleOffline);

//     return () => {
//       window.removeEventListener("online", handleOnline);
//       window.removeEventListener("offline", handleOffline);
//     };
//   }, []);

//   return isOnline;
// };

// export default useOnlineStatus;
