//personalFunctions.jsx
import api from "../api/api";

import {
  cachePersonalData,
  cacheServerPersonalData,
  getCachedPersonalData,
  addToSyncQueue,
  removePersonalOperationsFromQueue,
} from "./db";

// ============================================================
// POMOCNICZA FUNKCJA - LOKALNE ID
// ============================================================

const createLocalPersonalId = () => {
  return `personal_temp_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
};

// ============================================================
// 1. ZAPIS NOWYCH DANYCH PERSONALNYCH
// ============================================================

export const savePersonalData = async (formData) => {
  if (!formData || typeof formData !== "object") {
    throw new Error("Brak danych personalnych.");
  }

  const dataToSend = {
    firstName: formData.firstName || "",
    lastName: formData.lastName || "",
    email: formData.email || "",
    phone: formData.phone || "",
    city: formData.city || "",
  };

  // ----------------------------------------------------------
  // Jeżeli rekord ma już ID, zachowujemy je.
  //
  // Jeżeli nie ma ID, tworzymy lokalne ID TEMP.
  // ----------------------------------------------------------

  const localId = formData.id || formData._id || createLocalPersonalId();

  const operationKey = `personal:create:${localId}`;

  const localData = {
    ...dataToSend,
    id: localId,
    isOffline: !navigator.onLine,
    syncStatus: "pending",
    createdAt: formData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // ==========================================================
  // OFFLINE
  // ==========================================================

  if (!navigator.onLine) {
    console.warn("📴 Tryb offline. Zapisuję dane personalne lokalnie...");

    // --------------------------------------------------------
    // 1. IndexedDB
    // --------------------------------------------------------

    await cachePersonalData(localData);

    // --------------------------------------------------------
    // 2. Kolejka synchronizacji
    //
    // NOWY rekord musi mieć POST.
    // --------------------------------------------------------

    await addToSyncQueue({
      type: "POST",
      endpoint: "/personal/save-personal",
      payload: {
        ...dataToSend,
      },
      entity: "personal",
      localId,
      operationKey,
      retryCount: 0,
      nextAttemptAt: 0,
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",
      id: localId,
      data: localData,
    };
  }

  // ==========================================================
  // ONLINE
  // ==========================================================

  try {
    const response = await api.post("/personal/save-personal", dataToSend);

    const savedData = response?.data || response;

    // --------------------------------------------------------
    // Backend nadaje prawdziwe ID.
    // --------------------------------------------------------

    if (savedData) {
      const realId = savedData.id || savedData._id || localId;

      await cachePersonalData({
        ...savedData,
        id: realId,
        isOffline: false,
        syncStatus: "synced",
      });

      // ------------------------------------------------------
      // Jeżeli w kolejce została stara operacja dla tego ID,
      // nie powinna już zostać ponownie wysłana.
      // ------------------------------------------------------

      await removePersonalOperationsFromQueue(localId);

      if (realId && String(realId) !== String(localId)) {
        await removePersonalOperationsFromQueue(realId);
      }
    }

    return response;
  } catch (error) {
    // ========================================================
    // ONLINE → BŁĄD → FALLBACK OFFLINE
    // ========================================================

    console.warn(
      "🌐 Błąd połączenia. Zapisuję dane personalne lokalnie...",
      error,
    );

    await cachePersonalData(localData);

    await addToSyncQueue({
      type: "POST",
      endpoint: "/personal/save-personal",
      payload: {
        ...dataToSend,
      },
      entity: "personal",
      localId,
      operationKey,
      retryCount: 0,
      nextAttemptAt: 0,
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",
      id: localId,
      data: localData,
    };
  }
};

// ============================================================
// 2. POBRANIE DANYCH PERSONALNYCH
// ============================================================
//
// forceServer = true
//
// oznacza:
//
// "Nie korzystaj z fallbacku IndexedDB.
//  Muszę wiedzieć, czy GET z serwera faktycznie się udał."
//
// Jest to potrzebne przy pierwszej inicjalizacji użytkownika.
// ============================================================

export const getPersonalData = async (forceServer = false) => {
  try {
    const response = await api.get("/personal/personal-data");

    const resultData = response?.data || response;

    // --------------------------------------------------------
    // SERWER JEST ŹRÓDŁEM PRAWDY PRZY ODCZYCIE.
    // --------------------------------------------------------

    await cacheServerPersonalData(resultData);

    return resultData;
  } catch (error) {
    console.warn(
      "📴 Błąd sieci podczas pobierania danych personalnych:",
      error,
    );

    if (forceServer) {
      throw error;
    }

    const cachedData = await getCachedPersonalData();

    if (Array.isArray(cachedData) && cachedData.length > 0) {
      return cachedData;
    }

    throw error;
  }
};
// ============================================================
// 3. EDYCJA KONKRETNYCH DANYCH PERSONALNYCH
// ============================================================

export const updatePersonalData = async (personalId, formData) => {
  if (!personalId) {
    throw new Error("Brak ID danych personalnych.");
  }

  const operationKey = `personal:update:${personalId}`;

  const dataToSend = {
    firstName: formData.firstName ?? formData.first_name ?? "",
    lastName: formData.lastName ?? formData.last_name ?? "",
    email: formData.email ?? "",
    phone: formData.phone ?? "",
    city: formData.city ?? "",
  };

  const localData = {
    ...dataToSend,
    id: personalId,
    isOffline: !navigator.onLine,
    syncStatus: "pending",
    updatedAt: new Date().toISOString(),
  };

  // ==========================================================
  // ONLINE
  // ==========================================================

  if (navigator.onLine) {
    try {
      const response = await api.put(
        `/personal/personal-data/${personalId}`,
        dataToSend,
      );

      const savedData = response?.data || {
        ...dataToSend,
        id: personalId,
      };

      await cachePersonalData({
        ...savedData,
        id: savedData.id || savedData._id || personalId,
        isOffline: false,
        syncStatus: "synced",
      });

      await removePersonalOperationsFromQueue(personalId);

      return response;
    } catch (error) {
      console.warn(
        "🌐 Nie udało się zaktualizować danych online. Zapisuję lokalnie...",
        error,
      );

      await cachePersonalData(localData);

      await addToSyncQueue({
        type: "PUT",
        endpoint: `/personal/personal-data/${personalId}`,
        payload: dataToSend,
        entity: "personal",
        localId: personalId,
        operationKey,
        retryCount: 0,
        nextAttemptAt: 0,
      });

      return {
        message: "Edycja zapisana lokalnie",
        ...localData,
      };
    }
  }

  // ==========================================================
  // OFFLINE
  // ==========================================================

  console.warn("📴 Offline. Kolejkuję edycję danych personalnych...");

  await cachePersonalData(localData);

  await addToSyncQueue({
    type: "PUT",
    endpoint: `/personal/personal-data/${personalId}`,
    payload: dataToSend,
    entity: "personal",
    localId: personalId,
    operationKey,
    retryCount: 0,
    nextAttemptAt: 0,
  });

  return {
    message: "Edycja zapisana lokalnie",
    ...localData,
  };
};

// ============================================================
// 4. USUNIĘCIE DANYCH PERSONALNYCH
// ============================================================

export const deletePersonalData = async (personalId) => {
  if (!personalId) {
    throw new Error("Brak ID danych personalnych.");
  }

  const response = await api.delete(`/personal/delete-personal/${personalId}`);

  return response;
};




// import api from "../api/api";

// import {
//   cachePersonalData,
//   cacheServerPersonalData,
//   getCachedPersonalData,
//   addToSyncQueue,
//   removePersonalOperationsFromQueue,
// } from "./db";

// // ============================================================
// // POMOCNICZA FUNKCJA - LOKALNE ID
// // ============================================================

// const createLocalPersonalId = () => {
//   return `personal_temp_${Date.now()}_${Math.random()
//     .toString(36)
//     .slice(2, 8)}`;
// };

// // ============================================================
// // 1. ZAPIS NOWYCH DANYCH PERSONALNYCH
// // ============================================================

// export const savePersonalData = async (formData) => {
//   if (!formData || typeof formData !== "object") {
//     throw new Error("Brak danych personalnych.");
//   }

//   const dataToSend = {
//     firstName: formData.firstName || "",
//     lastName: formData.lastName || "",
//     email: formData.email || "",
//     phone: formData.phone || "",
//     city: formData.city || "",
//   };

//   // ----------------------------------------------------------
//   // Każdy nowy rekord offline dostaje własne ID.
//   // ----------------------------------------------------------

//   const localId = formData.id || formData._id || createLocalPersonalId();

//   const operationKey = `personal:create:${localId}`;

//   const localData = {
//     ...dataToSend,

//     id: localId,

//     isOffline: !navigator.onLine,

//     syncStatus: "pending",

//     createdAt: formData.createdAt || new Date().toISOString(),

//     updatedAt: new Date().toISOString(),
//   };

//   // ==========================================================
//   // OFFLINE
//   // ==========================================================

//   if (!navigator.onLine) {
//     console.warn("📴 Tryb offline. Zapisuję dane personalne lokalnie...");

//     // --------------------------------------------------------
//     // 1. IndexedDB
//     // --------------------------------------------------------

//     await cachePersonalData(localData);

//     // --------------------------------------------------------
//     // 2. Kolejka synchronizacji
//     // --------------------------------------------------------

//     await addToSyncQueue({
//       type: "POST",

//       endpoint: "/personal/save-personal",

//       payload: {
//         ...dataToSend,
//       },

//       entity: "personal",

//       localId,

//       operationKey,

//       retryCount: 0,

//       nextAttemptAt: 0,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",

//       id: localId,

//       data: localData,
//     };
//   }

//   // ==========================================================
//   // ONLINE
//   // ==========================================================

//   try {
//     const response = await api.post("/personal/save-personal", dataToSend);

//     const savedData = response?.data || response;

//     const realId = savedData?.id || savedData?._id || null;

//     if (realId) {
//       await removePersonalOperationsFromQueue(realId);
//     }

//     // --------------------------------------------------------
//     // Backend nadaje prawdziwe ID.
//     // --------------------------------------------------------

//     if (savedData) {
//       await cachePersonalData({
//         ...savedData,

//         isOffline: false,

//         syncStatus: "synced",
//       });
//     }

//     return response;
//   } catch (error) {
//     // ========================================================
//     // ONLINE → BŁĄD → FALLBACK OFFLINE
//     // ========================================================

//     console.warn(
//       "🌐 Błąd połączenia. Zapisuję dane personalne lokalnie...",
//       error,
//     );

//     await cachePersonalData(localData);

//     await addToSyncQueue({
//       type: "POST",

//       endpoint: "/personal/save-personal",

//       payload: {
//         ...dataToSend,
//       },

//       entity: "personal",

//       localId,

//       operationKey,

//       retryCount: 0,

//       nextAttemptAt: 0,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",

//       id: localId,

//       data: localData,
//     };
//   }
// };

// // ============================================================
// // 2. POBRANIE DANYCH PERSONALNYCH
// // ============================================================
// //
// // forceServer = true
// //
// // oznacza:
// //
// // "Nie korzystaj z fallbacku IndexedDB.
// //  Muszę wiedzieć, czy GET z serwera faktycznie się udał."
// //
// // Jest to potrzebne przy pierwszej inicjalizacji użytkownika.
// // ============================================================

// export const getPersonalData = async (forceServer = false) => {
//   try {
//     const response = await api.get("/personal/personal-data");

//     const resultData = response?.data || response;

//     // --------------------------------------------------------
//     // Dane pobrane z serwera oznaczamy jako zsynchronizowane.
//     // --------------------------------------------------------

//     await cacheServerPersonalData(resultData);

//     return resultData;
//   } catch (error) {
//     console.warn(
//       "📴 Błąd sieci podczas pobierania danych personalnych:",
//       error,
//     );

//     // --------------------------------------------------------
//     // Podczas pierwszej inicjalizacji nie wolno udawać,
//     // że GET się udał tylko dlatego, że mamy cache.
//     // --------------------------------------------------------

//     if (forceServer) {
//       throw error;
//     }

//     // --------------------------------------------------------
//     // Normalne działanie offline:
//     // korzystamy z IndexedDB.
//     // --------------------------------------------------------

//     const cachedData = await getCachedPersonalData();

//     if (Array.isArray(cachedData) && cachedData.length > 0) {
//       return cachedData;
//     }

//     throw error;
//   }
// };

// // ============================================================
// // 3. EDYCJA KONKRETNYCH DANYCH PERSONALNYCH
// // ============================================================

// export const updatePersonalData = async (personalId, formData) => {
//   if (!personalId) {
//     throw new Error("Brak ID danych personalnych.");
//   }

//   const operationKey = `personal:update:${personalId}`;

//   const localData = {
//     ...formData,

//     id: personalId,

//     isOffline: !navigator.onLine,

//     syncStatus: "pending",

//     updatedAt: new Date().toISOString(),
//   };

//   // ==========================================================
//   // ONLINE
//   // ==========================================================

//   if (navigator.onLine) {
//     try {
//       const response = await api.put(
//         `/personal/personal-data/${personalId}`,
//         formData,
//       );

//       const savedData = response?.data || {
//         ...formData,
//         id: personalId,
//       };

//       // ------------------------------------------------------
//       // Sukces → zapisujemy konkretny rekord jako synced.
//       // ------------------------------------------------------

//       await cachePersonalData({
//         ...savedData,

//         id: savedData.id || savedData._id || personalId,

//         isOffline: false,

//         syncStatus: "synced",
//       });

//       return response;
//     } catch (error) {
//       console.warn(
//         "🌐 Nie udało się zaktualizować danych online. Zapisuję lokalnie...",
//         error,
//       );

//       // ------------------------------------------------------
//       // FALLBACK OFFLINE
//       // ------------------------------------------------------

//       await cachePersonalData(localData);

//       await addToSyncQueue({
//         type: "PUT",

//         endpoint: `/personal/personal-data/${personalId}`,

//         payload: formData,

//         entity: "personal",

//         localId: personalId,

//         operationKey,

//         retryCount: 0,

//         nextAttemptAt: 0,
//       });

//       return {
//         message: "Edycja zapisana lokalnie",

//         ...localData,
//       };
//     }
//   }

//   // ==========================================================
//   // OFFLINE
//   // ==========================================================

//   console.warn("📴 Offline. Kolejkuję edycję danych personalnych...");

//   // ----------------------------------------------------------
//   // Najpierw zapis lokalny.
//   // ----------------------------------------------------------

//   await cachePersonalData(localData);

//   // ----------------------------------------------------------
//   // Następnie kolejka.
//   // ----------------------------------------------------------

//   await addToSyncQueue({
//     type: "PUT",

//     endpoint: `/personal/personal-data/${personalId}`,

//     payload: formData,

//     entity: "personal",

//     localId: personalId,

//     operationKey,

//     retryCount: 0,

//     nextAttemptAt: 0,
//   });

//   return {
//     message: "Edycja zapisana lokalnie",

//     ...localData,
//   };
// };

// // ============================================================
// // 4. USUNIĘCIE DANYCH PERSONALNYCH
// // ============================================================

// export const deletePersonalData = async (personalId) => {
//   const response = await api.delete(`/personal/delete-personal/${personalId}`);

//   return response;
// };
