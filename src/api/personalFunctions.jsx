import api from "../api/api";

import { cachePersonalData, getCachedPersonalData, addToSyncQueue } from "./db";

// ============================================================
// NORMALIZACJA
// ============================================================

const normalizePersonalData = (data) => {
  if (!data || typeof data !== "object") {
    return {};
  }

  return {
    ...data,

    firstName: data.firstName ?? data.first_name ?? "",

    lastName: data.lastName ?? data.last_name ?? "",

    email: data.email ?? "",
    phone: data.phone ?? "",
    city: data.city ?? "",
  };
};

// ============================================================
// SAVE PERSONAL DATA
// ============================================================

export const savePersonalData = async (formData) => {
  const dataToSend = normalizePersonalData(formData);

  // ==========================================================
  // OFFLINE
  // ==========================================================

  if (!navigator.onLine) {
    console.warn("📴 Offline: zapisuję dane personalne lokalnie");

    const localData = {
      ...dataToSend,

      // Jeśli mamy ID, zachowujemy je.
      // Jeśli nie, używamy stałego lokalnego ID.
      id: dataToSend.id || dataToSend._id || "current",

      isOffline: true,
      updatedAt: new Date().toISOString(),
    };

    await cachePersonalData(localData);

    await addToSyncQueue({
      type: "POST",
      endpoint: "/personal/save-personal",

      payload: {
        ...dataToSend,
      },

      entity: "personal",

      localId: localData.id || "current",

      operationKey: "personal:save",

      timestamp: Date.now(),
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",
      data: localData,
    };
  }

  // ==========================================================
  // ONLINE
  // ==========================================================

  try {
    const response = await api.post("/personal/save-personal", dataToSend);

    const savedData = response?.data || response;

    if (savedData) {
      await cachePersonalData({
        ...dataToSend,
        ...savedData,
        isOffline: false,
      });
    }

    return response;
  } catch (error) {
    console.warn("🌐 Błąd sieci. Zapisuję dane personalne lokalnie.", error);

    // Błędy walidacji/autoryzacji nie powinny być
    // traktowane jako offline.
    if (
      error?.status &&
      error.status >= 400 &&
      error.status < 500 &&
      error.status !== 408 &&
      error.status !== 429
    ) {
      throw error;
    }

    const localData = {
      ...dataToSend,

      id: dataToSend.id || dataToSend._id || "current",

      isOffline: true,
      updatedAt: new Date().toISOString(),
    };

    await cachePersonalData(localData);

    await addToSyncQueue({
      type: "POST",
      endpoint: "/personal/save-personal",

      payload: {
        ...dataToSend,
      },

      entity: "personal",

      localId: localData.id || "current",

      operationKey: "personal:save",

      timestamp: Date.now(),
    });

    return {
      message: "Zapisano lokalnie (brak połączenia)",
      data: localData,
    };
  }
};

// ============================================================
// GET PERSONAL DATA
// ============================================================

export const getPersonalData = async () => {
  try {
    const response = await api.get("/personal/personal-data");

    const resultData = response?.data || response;

    if (resultData) {
      await cachePersonalData(resultData);
    }

    return resultData;
  } catch (error) {
    console.warn("🔴 Brak sieci. Odczytuję dane personalne z IndexedDB.");

    const cachedData = await getCachedPersonalData();

    if (Array.isArray(cachedData) && cachedData.length > 0) {
      return cachedData.length === 1 ? cachedData[0] : cachedData;
    }

    throw error;
  }
};

// ============================================================
// UPDATE PERSONAL DATA
// ============================================================

export const updatePersonalData = async (personalId, formData) => {
  const normalizedData = normalizePersonalData(formData);

  // ==========================================================
  // ONLINE
  // ==========================================================

  if (navigator.onLine) {
    try {
      const response = await api.put(
        `/personal/personal-data/${personalId}`,
        normalizedData,
      );

      const savedData = response?.data || response;

      await cachePersonalData({
        ...normalizedData,
        ...savedData,
        id: savedData?.id || savedData?._id || personalId,
        isOffline: false,
      });

      return response;
    } catch (error) {
      // Błąd HTTP 4xx nie jest automatycznie offline.
      if (
        error?.status &&
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 408 &&
        error.status !== 429
      ) {
        throw error;
      }

      console.warn("🌐 Brak sieci. Kolejkuję edycję danych personalnych.");
    }
  }

  // ==========================================================
  // OFFLINE
  // ==========================================================

  const localData = {
    ...normalizedData,

    id: personalId || normalizedData.id || normalizedData._id || "current",

    isOffline: true,

    updatedAt: new Date().toISOString(),
  };

  await cachePersonalData(localData);

  await addToSyncQueue({
    type: "PUT",
    endpoint: `/personal/personal-data/${localData.id}`,

    payload: normalizedData,

    entity: "personal",

    localId: localData.id,

    operationKey: `personal:${localData.id}`,

    timestamp: Date.now(),
  });

  return {
    message: "Edycja zapisana lokalnie",
    data: localData,
  };
};

// ============================================================
// DELETE
// ============================================================

export const deletePersonalData = (personalId) =>
  api.delete(`/personal/delete-personal/${personalId}`);

// // src/api/personalFunctions.jsx
// import api from "../api/api";
// import { cachePersonalData, getCachedPersonalData, addToSyncQueue } from "./db";

// // 1. ZAPIS NOWYCH DANYCH OSOBOWYCH (Offline-first z kolejką)
// export const savePersonalData = async (formData) => {
//   const dataToSend = {
//     firstName: formData.firstName,
//     lastName: formData.lastName,
//     email: formData.email,
//     phone: formData.phone,
//     city: formData.city,
//   };

//   // 1. FAST-PATH OFFLINE: Zapis natychmiastowy bez czekania na błąd sieci
//   if (!navigator.onLine) {
//     console.warn(
//       "Tryb offline. Zapisuję dane personalne do kolejki offline...",
//     );

//     await cachePersonalData(dataToSend);
//     await addToSyncQueue({
//       type: "POST",
//       endpoint: "/personal/save-personal",
//       payload: dataToSend,
//     });

//     return { message: "Zapisano lokalnie (tryb offline)", ...dataToSend };
//   }

//   // 2. ŚCIEŻKA ONLINE z Twoim bezpiecznym fallbackiem
//   try {
//     const response = await api.post("/personal/save-personal", dataToSend);

//     // ONLINE: Aktualizujemy od razu cache w IndexedDB
//     await cachePersonalData(response.data || response);

//     return response;
//   } catch (error) {
//     console.warn(
//       "Błąd połączenia. Zapisuję dane personalne do kolejki offline...",
//       error,
//     );

//     await cachePersonalData(dataToSend);
//     await addToSyncQueue({
//       type: "POST",
//       endpoint: "/personal/save-personal",
//       payload: dataToSend,
//     });

//     return { message: "Zapisano lokalnie (tryb offline)", ...dataToSend };
//   }
// };
// // export const savePersonalData = async (formData) => {
// //   const dataToSend = {
// //     firstName: formData.firstName,
// //     lastName: formData.lastName,
// //     email: formData.email,
// //     phone: formData.phone,
// //     city: formData.city,
// //   };

// //   try {
// //     const response = await api.post("/personal/save-personal", dataToSend);

// //     // ONLINE: Aktualizujemy od razu cache w IndexedDB
// //     await cachePersonalData(response.data || response);

// //     return response;
// //   } catch (error) {
// //     console.warn(
// //       "Brak sieci. Zapisuję dane personalne do kolejki offline...",
// //       error,
// //     );

// //     // 1. Aktualizujemy podgląd lokalnie w IndexedDB
// //     await cachePersonalData(dataToSend);

// //     // 2. Dodajemy zadanie do kolejki synchronizacji
// //     await addToSyncQueue({
// //       type: "POST",
// //       endpoint: "/personal/save-personal",
// //       payload: dataToSend,
// //     });

// //     return { message: "Zapisano lokalnie (tryb offline)", ...dataToSend };
// //   }
// // };

// // 2. POBRANIE DANYCH OSOBOWYCH (Z fallbackiem do IndexedDB)
// export const getPersonalData = async () => {
//   try {
//     const data = await api.get("/personal/personal-data");
//     const resultData = data.data || data;

//     // ONLINE: Aktualizujemy lokalną bazę
//     await cachePersonalData(resultData);

//     return resultData;
//   } catch (error) {
//     console.warn("Błąd sieci. Odczytuję dane osobowe z IndexedDB...", error);

//     // OFFLINE FALLBACK
//     const cachedData = await getCachedPersonalData();
//     if (cachedData && cachedData.length > 0) {
//       return cachedData.length === 1 ? cachedData[0] : cachedData;
//     }

//     throw error;
//   }
// };

// // 3. EDYCJA DANYCH OSOBOWYCH (Offline-first)
// export const updatePersonalData = async (personalId, formData) => {
//   try {
//     const response = await api.put(
//       `/personal/personal-data/${personalId}`,
//       formData,
//     );

//     // ONLINE: Zapisujemy zaktualizowane dane w cache
//     await cachePersonalData(formData);

//     return response;
//   } catch (error) {
//     console.warn("Brak sieci. Kolejkuję edycję danych personalnych...", error);

//     // 1. Zapis lokalny
//     await cachePersonalData(formData);

//     // 2. Kolejka synchronizacji (PUT)
//     await addToSyncQueue({
//       type: "PUT",
//       endpoint: `/personal/personal-data/${personalId}`,
//       payload: formData,
//     });

//     return { message: "Edycja zapisana lokalnie", ...formData };
//   }
// };

// // 4. USUNIĘCIE DANYCH OSOBOWYCH
// export const deletePersonalData = (personalId) =>
//   api.delete(`/personal/delete-personal/${personalId}`);
