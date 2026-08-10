import { useEffect, useRef } from "react";

import api from "../api/api";

import {
  getPendingFromDb,
  removeFromPendingDb,
  saveCVToDb,
  deleteCVFromDb,
  cachePersonalData,
} from "../api/db";

import { fetchPersonalData } from "../api/fetchFunctions.jsx";

import { useStateValue } from "../state/StateProvider.jsx";

// ============================================================
// HOOK
// ============================================================

export const useOfflineSync = () => {
  const [, dispatch] = useStateValue();

  // Zabezpieczenie przed uruchomieniem dwóch synchronizacji
  // jednocześnie.
  const syncInProgressRef = useRef(false);

  useEffect(() => {
    const syncOfflineData = async () => {
      if (!navigator.onLine) {
        return;
      }

      // ========================================================
      // LOCK
      // ========================================================

      if (syncInProgressRef.current) {
        console.log("⏳ Synchronizacja już trwa. Pomijam kolejne wywołanie.");

        return;
      }

      syncInProgressRef.current = true;

      console.log("🌐 Online. Rozpoczynam synchronizację kolejki...");

      try {
        // ======================================================
        // POBIERAMY KOLEJKĘ
        // ======================================================

        const pending = await getPendingFromDb();

        if (!pending.length) {
          console.log("✅ Kolejka synchronizacji jest pusta.");

          return;
        }

        console.log(`📦 Liczba operacji do synchronizacji: ${pending.length}`);

        let personalChanged = false;
        let cvChanged = false;

        // ======================================================
        // SYNCHRONIZACJA PO KOLEI
        // ======================================================

        for (const operation of pending) {
          if (!navigator.onLine) {
            console.warn("📴 Internet zniknął podczas synchronizacji.");

            break;
          }

          try {
            console.log("📤 Synchronizuję:", operation);

            const response = await executeOperation(operation);

            // ==================================================
            // CV
            // ==================================================

            if (operation.entity === "cv") {
              await processCVSyncResult(operation, response);

              cvChanged = true;
            }

            // ==================================================
            // PERSONAL
            // ==================================================

            if (operation.entity === "personal") {
              await processPersonalSyncResult(operation, response);

              personalChanged = true;
            }

            // ==================================================
            // USUWAMY Z KOLEJKI DOPIERO PO SUKCESIE
            // ==================================================

            await removeFromPendingDb(operation.id);

            console.log(`✅ Operacja ${operation.id} zsynchronizowana.`);
          } catch (error) {
            console.error(
              `❌ Nie udało się zsynchronizować operacji ${operation.id}`,
              error,
            );

            // WAŻNE:
            // Nie usuwamy operacji z kolejki.
            //
            // Przy następnym online spróbujemy ponownie.
            //
            // Jeżeli jest to błąd 4xx, który nie ma sensu
            // retry'ować, również zostawiamy go teraz
            // w kolejce, żeby nie utracić danych.
          }
        }

        // ======================================================
        // ODSWIEŻENIE DANYCH
        // ======================================================

        if (personalChanged) {
          try {
            await fetchPersonalData(dispatch);
          } catch (error) {
            console.warn(
              "⚠️ Nie udało się odświeżyć danych personalnych.",
              error,
            );
          }
        }

        if (cvChanged) {
          // Nie używamy tutaj getCVS(), ponieważ mogłoby ono
          // ponownie pobrać listę z serwera zanim IndexedDB
          // zostanie poprawnie zaktualizowane.
          //
          // Aplikacja może pobrać dane ponownie przy wejściu
          // na widok CV.
          console.log("✅ CV zsynchronizowane.");
        }

        console.log("🎉 Synchronizacja zakończona.");
      } catch (error) {
        console.error("🔴 Błąd synchronizacji offline -> online:", error);
      } finally {
        // ======================================================
        // UNLOCK
        // ======================================================

        syncInProgressRef.current = false;
      }
    };

    // ==========================================================
    // WYKONANIE OPERACJI
    // ==========================================================

    const handleOnline = () => {
      syncOfflineData();
    };

    window.addEventListener("online", handleOnline);

    // Jeżeli hook montuje się już online
    if (navigator.onLine) {
      syncOfflineData();
    }

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [dispatch]);
};

// ============================================================
// WYKONANIE OPERACJI Z KOLEJKI
// ============================================================

const executeOperation = async (operation) => {
  if (!operation) {
    throw new Error("Brak operacji synchronizacji");
  }

  const { type, endpoint, payload } = operation;

  if (!endpoint) {
    throw new Error("Operacja synchronizacji nie ma endpointu");
  }

  switch (type) {
    case "POST":
      return await api.post(endpoint, payload);

    case "PUT":
      return await api.put(endpoint, payload);

    case "DELETE":
      return await api.delete(endpoint);

    default:
      throw new Error(`Nieznany typ operacji: ${type}`);
  }
};

// ============================================================
// PRZETWARZANIE ZSYNCHRONIZOWANEGO CV
// ============================================================

const processCVSyncResult = async (operation, response) => {
  const savedCV = response?.data || response;

  if (!savedCV) {
    throw new Error("Serwer nie zwrócił zapisanego CV.");
  }

  const realId = savedCV.id || savedCV._id;

  // ----------------------------------------------------------
  // NOWE CV
  // ----------------------------------------------------------

  if (operation.localId && String(operation.localId).startsWith("temp_")) {
    // Najpierw zapisujemy odpowiedź serwera
    // pod prawdziwym ID.
    await saveCVToDb({
      ...savedCV,

      id: realId || operation.localId,

      isOffline: false,
    });

    // Następnie usuwamy tymczasowy rekord.
    if (realId && String(realId) !== String(operation.localId)) {
      await deleteCVFromDb(operation.localId);
    }

    console.log(`✅ CV ${operation.localId} → ${realId}`);

    return;
  }

  // ----------------------------------------------------------
  // EDYCJA ISTNIEJĄCEGO CV
  // ----------------------------------------------------------

  await saveCVToDb({
    ...(operation.payload || {}),
    ...savedCV,

    id: realId || operation.localId,

    isOffline: false,
  });
};

// ============================================================
// PRZETWARZANIE DANYCH PERSONALNYCH
// ============================================================

const processPersonalSyncResult = async (operation, response) => {
  const savedData = response?.data || response;

  if (!savedData) {
    throw new Error("Serwer nie zwrócił danych personalnych.");
  }

  await cachePersonalData({
    ...(operation.payload || {}),
    ...savedData,

    id: savedData.id || savedData._id || operation.localId || "current",

    isOffline: false,
  });

  console.log("✅ Dane personalne zsynchronizowane.");
};

export default useOfflineSync;

// // src/hooks/useOfflineSync.js
// import { useEffect } from "react";
// import {
//   getCachedPersonalData,
//   cachePersonalData,
//   deletePersonalDataFromDb,
//   getCachedCVList,
//   saveCVToDb,
//   deleteCVFromDb,
// } from "../api/db";
// import { savePersonalData as savePersonalDataApi } from "../api/personalFunctions.jsx";
// import { saveCV as saveCVApi, getCVS } from "../api/cvFunction.jsx";
// import { fetchPersonalData } from "../api/fetchFunctions.jsx";
// import { useStateValue } from "../state/StateProvider.jsx";

// export const useOfflineSync = () => {
//   const [, dispatch] = useStateValue();

//   useEffect(() => {
//     const syncOfflineData = async () => {
//       if (!navigator.onLine) return;

//       console.log("🌐 Wykryto połączenie online. Uruchamiam synchronizację...");

//       try {
//         let hasPersonalSynced = false;
//         let hasCVSynced = false;

//         // ----------------------------------------------------
//         // 1. SYNCHRONIZACJA DANYCH PERSONALNYCH
//         // ----------------------------------------------------
//         const localPersonalData = await getCachedPersonalData();
//         const pendingPersonal = Array.isArray(localPersonalData)
//           ? localPersonalData.filter((item) =>
//               String(item.id || "").startsWith("temp_"),
//             )
//           : [];

//         for (const item of pendingPersonal) {
//           const tempId = item.id;
//           const { id, ...payloadWithoutTempId } = item;

//           console.log(
//             `📤 Wysyłam dane personalne offline (tempId: ${tempId})...`,
//           );
//           const response = await savePersonalDataApi(payloadWithoutTempId);
//           const savedData = response?.data || response;

//           // Bezpieczna weryfikacja czy backend przyjął zapis
//           if (savedData) {
//             const realId = savedData.id || savedData._id || tempId;

//             // ZAWSZE usuwamy rekord temp_ z IndexedDB
//             await deletePersonalDataFromDb(tempId);

//             // Zapisujemy nowy rekord ze stałym ID
//             await cachePersonalData({
//               ...item,
//               id: realId,
//             });

//             hasPersonalSynced = true;
//             console.log(
//               `✅ Zsynchronizowano dane personalne (nowe ID: ${realId})`,
//             );
//           }
//         }

//         // ----------------------------------------------------
//         // 2. SYNCHRONIZACJA LISTY CV
//         // ----------------------------------------------------
//         const localCVs = await getCachedCVList();
//         const pendingCVs = Array.isArray(localCVs)
//           ? localCVs.filter((item) => String(item.id || "").startsWith("temp_"))
//           : [];

//         for (const cv of pendingCVs) {
//           const tempId = cv.id;
//           const { id, ...cvPayload } = cv;

//           console.log(`📤 Wysyłam CV offline (tempId: ${tempId})...`);
//           const response = await saveCVApi(cvPayload);
//           const savedCV = response?.data || response;

//           if (savedCV) {
//             const realId = savedCV.id || savedCV._id || tempId;

//             // Usuwamy tymczasowy wpis temp_
//             await deleteCVFromDb(tempId);

//             // Zapisujemy właściwe CV
//             await saveCVToDb({
//               ...cv,
//               id: realId,
//             });

//             hasCVSynced = true;
//             console.log(`✅ Zsynchronizowano CV (nowe ID: ${realId})`);
//           }
//         }

//         // ----------------------------------------------------
//         // 3. ODŚWIEŻENIE WIDOKÓW
//         // ----------------------------------------------------
//         if (hasPersonalSynced) {
//           await fetchPersonalData(dispatch);
//         }

//         if (hasCVSynced) {
//           await getCVS();
//         }
//       } catch (err) {
//         console.error("🔴 Błąd synchronizacji offline -> online:", err);
//       }
//     };

//     // Nasłuchuj powrotu do sieci
//     window.addEventListener("online", syncOfflineData);

//     // Wywołaj od razu przy montowaniu, jeśli sieć jest dostępna
//     if (navigator.onLine) {
//       syncOfflineData();
//     }

//     return () => window.removeEventListener("online", syncOfflineData);
//   }, [dispatch]);
// };

// export default useOfflineSync;
