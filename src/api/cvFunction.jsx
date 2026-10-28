import api from "../api/api";

import {
  cacheCVList,
  getCachedCVList,
  addToSyncQueue,
  saveCVToDb,
  getCVFromDb,
  deleteCVFromDb,
  removeCVOperationsFromQueue,
} from "./db";

// ============================================================
// POMOCNICZA FUNKCJA - SANITYZACJA CV
// ============================================================

const sanitizeCVData = (cv) => {
  if (!cv || typeof cv !== "object") {
    return null;
  }

  return {
    ...cv,

    experience: Array.isArray(cv.experience) ? cv.experience : [],

    education: Array.isArray(cv.education) ? cv.education : [],

    skills: Array.isArray(cv.skills) ? cv.skills : [],

    languages: Array.isArray(cv.languages) ? cv.languages : [],

    courses: Array.isArray(cv.courses) ? cv.courses : [],

    links: Array.isArray(cv.links) ? cv.links : [],
  };
};

// ============================================================
// POBIERANIE LISTY CV
// ============================================================

export const getCVS = async () => {
  try {
    const data = await api.get("/cv-list");

    if (!Array.isArray(data)) {
      return [];
    }

    // ----------------------------------------------------------
    // Zapisujemy listę z serwera do IndexedDB.
    //
    // cacheCVList() nie nadpisuje pełnego CV skróconym rekordem.
    // ----------------------------------------------------------

    await cacheCVList(data);

    // ----------------------------------------------------------
    // Pobieramy pełne CV z serwera.
    //
    // Robimy to niezależnie dla każdego CV.
    // Nie blokujemy zwrócenia listy.
    // ----------------------------------------------------------

    data.forEach((summary) => {
      const cvId = summary?.id || summary?._id;

      if (!cvId) {
        return;
      }

      api
        .get(`/cv-full/${cvId}`)
        .then(async (fullCv) => {
          const cvData = fullCv?.data || fullCv;

          if (!cvData) {
            return;
          }

          try {
            await saveCVToDb({
              ...cvData,
              id: cvData.id || cvData._id || cvId,
              isOffline: false,
            });
          } catch (error) {
            console.warn(
              `⚠️ Błąd zapisu pełnego CV ${cvId} do IndexedDB:`,
              error,
            );
          }
        })
        .catch((error) => {
          console.warn(`⚠️ Nie udało się pobrać pełnego CV ${cvId}:`, error);
        });
    });

    return data;
  } catch (error) {
    console.warn(
      "🔴 Brak połączenia z serwerem. Pobieram CV z IndexedDB...",
      error,
    );

    try {
      const cached = await getCachedCVList();

      return Array.isArray(cached) ? cached : [];
    } catch (dbError) {
      console.error("❌ Błąd odczytu CV z IndexedDB:", dbError);

      return [];
    }
  }
};

// ============================================================
// ZAPIS CV
// ============================================================

export const saveCV = async (cvData) => {
  if (!cvData || typeof cvData !== "object") {
    throw new Error("Brak danych CV.");
  }

  // ==========================================================
  // 1. STABILNE ID CV
  // ==========================================================

  const targetId =
    cvData.id ||
    cvData._id ||
    `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const isTemporaryId = String(targetId).startsWith("temp_");

  // ==========================================================
  // 2. PRZYGOTOWANIE DANYCH
  // ==========================================================

  const localCv = sanitizeCVData({
    ...cvData,

    id: targetId,

    // Ważne:
    // samo temp_* NIE oznacza już automatycznie offline.
    //
    // O tym, czy zapis jest offline, decyduje navigator.onLine.
    isOffline: !navigator.onLine,
  });

  // ==========================================================
  // 3. ZAPIS LOKALNY
  // ==========================================================
  //
  // saveCVToDb() zachowuje istniejące createdAt.
  //
  // Dzięki temu:
  //
  // CV A utworzone wczoraj
  // CV A edytowane dzisiaj
  //
  // nadal ma createdAt z wczoraj.
  // ==========================================================

  const savedLocalCv = await saveCVToDb(localCv);

  // ==========================================================
  // 4. JEDEN KLUCZ OPERACJI DLA JEDNEGO CV
  // ==========================================================
  //
  // Przykład:
  //
  // cv:temp_123
  //
  // zapis A -> jedna operacja
  // zapis B -> aktualizacja tej samej operacji
  // zapis C -> aktualizacja tej samej operacji
  //
  // W kolejce zostaje tylko ostatnia wersja.
  // ==========================================================

  const operationKey = `cv:${targetId}`;

  // ==========================================================
  // OFFLINE
  // ==========================================================

  if (!navigator.onLine) {
    console.warn("📴 Offline. Zapisuję CV lokalnie i aktualizuję kolejkę.");

    await addToSyncQueue({
      type: isTemporaryId ? "POST" : "PUT",

      endpoint: isTemporaryId ? "/save-cv" : `/save-cv/${targetId}`,

      payload: {
        ...savedLocalCv,

        // Nowe CV nie wysyła temp_* do backendu.
        ...(isTemporaryId ? { id: undefined } : { id: targetId }),
      },

      entity: "cv",

      localId: targetId,

      operationKey,

      retryCount: 0,

      nextAttemptAt: 0,

      // Bardzo ważne:
      // data utworzenia operacji pochodzi z CV,
      // a nie z momentu kolejnego zapisu.
      createdAt: savedLocalCv.createdAt,
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",

      id: targetId,

      data: savedLocalCv,
    };
  }

  // ==========================================================
  // ONLINE
  // ==========================================================

  try {
    const payload = {
      ...savedLocalCv,
    };

    // Backend nie powinien dostać temp_*.
    if (isTemporaryId) {
      delete payload.id;
    }

    // --------------------------------------------------------
    // Zapis online.
    // --------------------------------------------------------

    const response = await api.post("/save-cv", payload);

    const savedCV = response?.data || response;

    if (!savedCV || typeof savedCV !== "object") {
      throw new Error("Serwer nie zwrócił prawidłowych danych zapisanego CV.");
    }

    // --------------------------------------------------------
    // Backend powinien zwrócić prawdziwe ID.
    // --------------------------------------------------------

    const realId = savedCV.id || savedCV._id || savedCV.cvId;

    if (isTemporaryId && !realId) {
      throw new Error("Serwer zapisał CV, ale nie zwrócił jego ID.");
    }

    const finalId = realId || targetId;

    // --------------------------------------------------------
    // Zapisujemy wersję serwerową.
    // --------------------------------------------------------

    await saveCVToDb({
      ...savedLocalCv,

      ...savedCV,

      id: finalId,

      isOffline: false,
    });

    // --------------------------------------------------------
    // Jeżeli było to CV tymczasowe:
    //
    // temp_123
    //    ↓
    // 456
    //
    // usuwamy temp_*.
    // --------------------------------------------------------

    if (isTemporaryId && String(finalId) !== String(targetId)) {
      await deleteCVFromDb(targetId);

      console.log(
        `🗑️ Usunięto lokalne CV ${targetId} po zapisie online. ID serwera: ${finalId}`,
      );
    }

    return response;
  } catch (error) {
    // ========================================================
    // ONLINE -> BŁĄD -> FALLBACK DO KOLEJKI
    // ========================================================

    console.warn(
      "🌐 Nie udało się zapisać CV online.",
      "Przenoszę operację do kolejki.",
      error,
    );

    await addToSyncQueue({
      type: isTemporaryId ? "POST" : "PUT",

      endpoint: isTemporaryId ? "/save-cv" : `/save-cv/${targetId}`,

      payload: {
        ...savedLocalCv,

        ...(isTemporaryId ? { id: undefined } : { id: targetId }),
      },

      entity: "cv",

      localId: targetId,

      operationKey,

      retryCount: 0,

      nextAttemptAt: 0,

      createdAt: savedLocalCv.createdAt,
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",

      id: targetId,

      data: savedLocalCv,
    };
  }
};

// ============================================================
// USUNIĘCIE CV
// ============================================================

export const deleteCv = async (id) => {
  if (!id) {
    throw new Error("Brak ID CV do usunięcia.");
  }

  const normalizedId = String(id);
  const isTemporaryId = normalizedId.startsWith("temp_");

  // ----------------------------------------------------------
  // TEMP CV – istnieje tylko lokalnie
  // ----------------------------------------------------------
  if (isTemporaryId) {
    await removeCVOperationsFromQueue(normalizedId);
    await deleteCVFromDb(normalizedId);

    window.dispatchEvent(new CustomEvent("cv-synced"));

    return {
      message: "Usunięto lokalne CV.",
      id: normalizedId,
      localOnly: true,
    };
  }

  // ----------------------------------------------------------
  // OFFLINE – usuwamy lokalnie + kolejka
  // ----------------------------------------------------------
  if (!navigator.onLine) {
    await removeCVOperationsFromQueue(normalizedId);

    await deleteCVFromDb(normalizedId);

    await addToSyncQueue({
      type: "DELETE",
      endpoint: `/cv/${normalizedId}`,
      entity: "cv",
      localId: normalizedId,
      operationKey: `cv:delete:${normalizedId}`,
      retryCount: 0,
      nextAttemptAt: 0,
      createdAt: new Date().toISOString(),
    });

    window.dispatchEvent(new CustomEvent("cv-synced"));

    return {
      message: "Dodano usuwanie do kolejki offline.",
      id: normalizedId,
    };
  }

  // ----------------------------------------------------------
  // ONLINE – NAJPIERW backend
  // ----------------------------------------------------------
  try {
    const response = await api.delete(`/${normalizedId}`);

    await removeCVOperationsFromQueue(normalizedId);
    await deleteCVFromDb(normalizedId);

    window.dispatchEvent(new CustomEvent("cv-synced"));

    return response;
  } catch (error) {
    // 404 = na serwerze już nie istnieje
    if (error.status === 404) {
      await removeCVOperationsFromQueue(normalizedId);
      await deleteCVFromDb(normalizedId);

      window.dispatchEvent(new CustomEvent("cv-synced"));

      return {
        message: "CV już nie istnieje na serwerze.",
      };
    }

    throw error;
  }
};
// export const deleteCv = async (id) => {
//   if (!id) {
//     throw new Error("Brak ID CV do usunięcia.");
//   }

//   const normalizedId = String(id);
//   const isTemporaryId = normalizedId.startsWith("temp_");

//   // 1. Zawsze czyść operacje w kolejce dotyczące tego CV
//   await removeCVOperationsFromQueue(normalizedId);

//   // 2. Natychmiast usuwaj z lokalnej bazy IndexedDB (Optimistic Delete)
//   await deleteCVFromDb(normalizedId);
//   window.dispatchEvent(new CustomEvent("cv-synced"));

//   // 3. Jeśli to było tylko tymczasowe CV – zakończ
//   if (isTemporaryId) {
//     return {
//       message: "Usunięto lokalne CV.",
//       id: normalizedId,
//       localOnly: true,
//     };
//   }

//   // 4. Jeśli jesteśmy offline, dodaj do kolejki i wyjdź
//   if (!navigator.onLine) {
//     await addToSyncQueue({
//       type: "DELETE",
//       endpoint: `/cv/${normalizedId}`, // Upewnij się, że endpoint jest poprawny
//       entity: "cv",
//       localId: normalizedId,
//       operationKey: `cv:${normalizedId}`,
//       retryCount: 0,
//       nextAttemptAt: 0,
//       createdAt: new Date().toISOString(),
//     });

//     return { message: "Dodano usuwanie do kolejki offline.", id: normalizedId };
//   }

//   // 5. Tryb ONLINE
//   try {
//     const response = await api.delete(`/cv/${normalizedId}`);
//     return response;
//   } catch (error) {
//     // Jeśli serwer wypluje 404, oznacza to, że CV i tak tam nie ma
//     if (error?.status === 404 || error?.response?.status === 404) {
//       return { message: "CV już nie istnieje na serwerze." };
//     }

//     // W przypadku błędu sieci dodaj do kolejki
//     await addToSyncQueue({
//       type: "DELETE",
//       endpoint: `/cv/${normalizedId}`,
//       entity: "cv",
//       localId: normalizedId,
//       operationKey: `cv:${normalizedId}`,
//       retryCount: 0,
//       nextAttemptAt: 0,
//       createdAt: new Date().toISOString(),
//     });

//     return { message: "Przeniesiono usuwanie do kolejki." };
//   }
// };

// ============================================================
// POBRANIE PEŁNEGO CV
// ============================================================

export const getFullCV = async (id) => {
  try {
    const fullCv = await api.get(`/cv/${id}`);

    const cvData = fullCv?.data || fullCv;

    if (cvData) {
      await saveCVToDb({
        ...cvData,

        id: cvData.id || cvData._id || id,

        isOffline: false,
      });
    }

    return cvData;
  } catch (error) {
    console.warn(`🔴 Offline: Pobieram pełne CV (ID: ${id}) z IndexedDB...`);

    try {
      const cachedCv =
        (await getCVFromDb(id)) || (await getCVFromDb(String(id)));

      if (cachedCv) {
        return cachedCv;
      }
    } catch (dbError) {
      console.error("Błąd odczytu CV z DB:", dbError);
    }

    console.error("❌ Brak danych CV w IndexedDB!");

    return null;
  }
};

// ============================================================
// KOPIOWANIE CV
// ============================================================

export const copyCV = (id) => {
  return api.post(`/duplicate/${id}`);
};

// // src/api/cvFunction.jsx

// import api from "../api/api";

// import {
//   cacheCVList,
//   getCachedCVList,
//   addToSyncQueue,
//   saveCVToDb,
//   getCVFromDb,
//   deleteCVFromDb,
// } from "./db";

// // ============================================================
// // POMOCNICZA FUNKCJA - SANITYZACJA CV
// // ============================================================

// const sanitizeCVData = (cv) => {
//   if (!cv || typeof cv !== "object") {
//     return null;
//   }

//   return {
//     ...cv,

//     experience: Array.isArray(cv.experience) ? cv.experience : [],

//     education: Array.isArray(cv.education) ? cv.education : [],

//     skills: Array.isArray(cv.skills) ? cv.skills : [],

//     languages: Array.isArray(cv.languages) ? cv.languages : [],

//     courses: Array.isArray(cv.courses) ? cv.courses : [],

//     links: Array.isArray(cv.links) ? cv.links : [],
//   };
// };

// // ============================================================
// // POBIERANIE LISTY CV
// // ============================================================

// export const getCVS = async () => {
//   try {
//     const data = await api.get("/cv-list");

//     if (Array.isArray(data)) {
//       // Zapisujemy skróconą listę.
//       await cacheCVList(data);

//       // Pobieramy pełne CV dla każdego elementu.
//       //
//       // Nie blokujemy tutaj całej funkcji na każde CV.
//       // Pełne dane zostaną zapisane w IndexedDB,
//       // gdy odpowiedź wróci.
//       data.forEach((summary) => {
//         const cvId = summary.id || summary._id;

//         if (!cvId) {
//           return;
//         }

//         api
//           .get(`/cv-full/${cvId}`)
//           .then((fullCv) => {
//             const cvData = fullCv?.data || fullCv;

//             if (cvData) {
//               saveCVToDb(cvData).catch((err) => {
//                 console.warn(
//                   `⚠️ Błąd zapisu CV (ID: ${cvId}) w IndexedDB:`,
//                   err,
//                 );
//               });
//             }
//           })
//           .catch((err) => {
//             console.warn(`⚠️ Nie udało się pobrać pełnego CV ${cvId}:`, err);
//           });
//       });

//       return data;
//     }

//     return [];
//   } catch (error) {
//     console.warn(
//       "🔴 Brak połączenia z serwerem. Pobieram CV z IndexedDB...",
//       error,
//     );

//     try {
//       const cached = await getCachedCVList();

//       return Array.isArray(cached) ? cached : [];
//     } catch (dbError) {
//       console.error("❌ Błąd odczytu CV z IndexedDB:", dbError);

//       return [];
//     }
//   }
// };

// // ============================================================
// // ZAPIS CV
// // ============================================================
// // ============================================================
// // ZAPIS CV
// // ============================================================

// export const saveCV = async (cvData) => {
//   if (!cvData || typeof cvData !== "object") {
//     throw new Error("Brak danych CV.");
//   }

//   // ----------------------------------------------------------
//   // USTALENIE STABILNEGO ID
//   // ----------------------------------------------------------

//   const targetId =
//     cvData.id ||
//     cvData._id ||
//     `temp_${Date.now()}_${Math.random()
//       .toString(36)
//       .slice(2, 8)}`;

//   const isTemporaryId = String(targetId).startsWith("temp_");

//   // ----------------------------------------------------------
//   // PRZYGOTOWANIE LOKALNEGO CV
//   // ----------------------------------------------------------

//   const localCv = sanitizeCVData({
//     ...cvData,

//     id: targetId,

//     isOffline: !navigator.onLine || isTemporaryId,
//   });

//   // ----------------------------------------------------------
//   // ZAPIS DO INDEXEDDB
//   // ----------------------------------------------------------

//   const savedLocalCv = await saveCVToDb(localCv);

//   // ----------------------------------------------------------
//   // JEDEN STABILNY KLUCZ DLA JEDNEGO CV
//   // ----------------------------------------------------------

//   const operationKey = `cv:${targetId}`;

//   // ==========================================================
//   // OFFLINE
//   // ==========================================================

//   if (!navigator.onLine) {
//     console.warn(
//       "📴 Offline. Zapisuję CV lokalnie i aktualizuję kolejkę.",
//     );

//     await addToSyncQueue({
//       type: isTemporaryId ? "POST" : "PUT",

//       endpoint: isTemporaryId
//         ? "/save-cv"
//         : `/save-cv/${targetId}`,

//       payload: {
//         ...localCv,

//         // Nowe CV nie wysyła temp_* do backendu.
//         ...(isTemporaryId
//           ? { id: undefined }
//           : { id: targetId }),
//       },

//       entity: "cv",

//       localId: targetId,

//       operationKey,

//       retryCount: 0,

//       nextAttemptAt: 0,

//       createdAt: savedLocalCv.createdAt,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",

//       id: targetId,

//       data: savedLocalCv,
//     };
//   }

//   // ==========================================================
//   // ONLINE
//   // ==========================================================

//   try {
//     const payload = {
//       ...localCv,
//     };

//     if (isTemporaryId) {
//       delete payload.id;
//     }

//     const response = await api.post("/save-cv", payload);

//     const savedCV = response?.data || response;

//     if (!savedCV || typeof savedCV !== "object") {
//       throw new Error(
//         "Serwer nie zwrócił prawidłowych danych zapisanego CV.",
//       );
//     }

//     const realId =
//       savedCV.id ||
//       savedCV._id ||
//       savedCV.cvId;

//     // --------------------------------------------------------
//     // DLA NOWEGO CV backend MUSI zwrócić ID.
//     // Bez ID nie możemy bezpiecznie usunąć temp_*.
//     // --------------------------------------------------------

//     if (isTemporaryId && !realId) {
//       throw new Error(
//         "Serwer zapisał CV, ale nie zwrócił jego ID.",
//       );
//     }

//     const finalId = realId || targetId;

//     // --------------------------------------------------------
//     // ZAPISUJEMY WYNIK SERWERA
//     // --------------------------------------------------------

//     await saveCVToDb({
//       ...localCv,
//       ...savedCV,

//       id: finalId,

//       isOffline: false,
//     });

//     // --------------------------------------------------------
//     // USUWAMY TEMP
//     // --------------------------------------------------------

//     if (
//       isTemporaryId &&
//       String(finalId) !== String(targetId)
//     ) {
//       await deleteCVFromDb(targetId);
//     }

//     return response;
//   } catch (error) {
//     // ========================================================
//     // ONLINE → BŁĄD → FALLBACK OFFLINE
//     // ========================================================

//     console.warn(
//       "🌐 Nie udało się zapisać CV online.",
//       "Przenoszę operację do kolejki.",
//       error,
//     );

//     await addToSyncQueue({
//       type: isTemporaryId ? "POST" : "PUT",

//       endpoint: isTemporaryId
//         ? "/save-cv"
//         : `/save-cv/${targetId}`,

//       payload: {
//         ...localCv,

//         ...(isTemporaryId
//           ? { id: undefined }
//           : { id: targetId }),
//       },

//       entity: "cv",

//       localId: targetId,

//       operationKey,

//       retryCount: 0,

//       nextAttemptAt: 0,

//       createdAt: savedLocalCv.createdAt,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",

//       id: targetId,

//       data: savedLocalCv,
//     };
//   }
// };
// // export const saveCV = async (cvData) => {
// //   if (!cvData || typeof cvData !== "object") {
// //     throw new Error("Brak danych CV.");
// //   }

// //   // ----------------------------------------------------------
// //   // USTALENIE ID LOKALNEGO CV
// //   // ----------------------------------------------------------
// //   //
// //   // Jeżeli CV już istnieje:
// //   //
// //   // id = 123
// //   //
// //   // albo:
// //   //
// //   // id = temp_123
// //   //
// //   // zachowujemy je.
// //   //
// //   // Jeżeli CV jest całkowicie nowe:
// //   // tworzymy stabilne ID temp_*.
// //   //
// //   // To ID musi później wrócić do formularza/obiektu CV,
// //   // aby kolejne edycje offline dotyczyły tego samego rekordu.
// //   // ----------------------------------------------------------

// //   const targetId =
// //     cvData.id ||
// //     cvData._id ||
// //     `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// //   const isNewOfflineCV = String(targetId).startsWith("temp_");

// //   // ----------------------------------------------------------
// //   // Przygotowujemy dane lokalne.
// //   // ----------------------------------------------------------

// //   const localCv = sanitizeCVData({
// //     ...cvData,

// //     id: targetId,

// //     isOffline: !navigator.onLine || isNewOfflineCV,
// //   });

// //   // ----------------------------------------------------------
// //   // Jeżeli CV nie ma createdAt albo ma niepoprawną datę,
// //   // saveCVToDb() wygeneruje prawidłową datę ISO.
// //   // ----------------------------------------------------------

// //   const savedLocalCv = await saveCVToDb(localCv);

// //   // ==========================================================
// //   // KLUCZ OPERACJI
// //   // ==========================================================
// //   //
// //   // To jest kluczowa rzecz dla deduplikacji.
// //   //
// //   // Dla:
// //   //
// //   // temp_123
// //   //
// //   // zawsze mamy:
// //   //
// //   // cv:temp_123
// //   //
// //   // Edycja A → kolejka cv:temp_123
// //   // Edycja B → aktualizuje cv:temp_123
// //   // Edycja C → aktualizuje cv:temp_123
// //   //
// //   // W efekcie na serwer idzie tylko ostatnia wersja.
// //   // ==========================================================

// //   const operationKey = `cv:${targetId}`;

// //   // ==========================================================
// //   // OFFLINE
// //   // ==========================================================

// //   if (!navigator.onLine) {
// //     console.warn(
// //       "📴 Tryb offline. Zapisuję CV lokalnie i dodaję do kolejki...",
// //     );

// //     await addToSyncQueue({
// //       type: isNewOfflineCV ? "POST" : "PUT",

// //       endpoint: isNewOfflineCV ? "/save-cv" : `/save-cv/${targetId}`,

// //       // WAŻNE:
// //       // W payloadzie zapisujemy lokalne ID.
// //       //
// //       // Dzięki temu po synchronizacji możemy jednoznacznie
// //       // usunąć temp_* i zastąpić go prawdziwym ID.
// //       payload: {
// //         ...localCv,
// //         id: isNewOfflineCV ? undefined : targetId,
// //       },

// //       entity: "cv",

// //       localId: targetId,

// //       operationKey,

// //       retryCount: 0,

// //       nextAttemptAt: 0,
// //     });

// //     return {
// //       message: "Zapisano lokalnie (tryb offline)",

// //       id: targetId,

// //       data: savedLocalCv,
// //     };
// //   }

//   // ==========================================================
//   // ONLINE
//   // ==========================================================

//   try {
//     // --------------------------------------------------------
//     // Jeżeli mamy prawdziwe ID → edycja.
//     // Jeżeli temp_* → nowe CV.
//     // --------------------------------------------------------

//     const payload = {
//       ...localCv,
//     };

//     // Backend nie musi dostawać temp_* jako ID nowego CV.
//     if (isNewOfflineCV) {
//       delete payload.id;
//     }

//     const response = await api.post("/save-cv", payload);

//     // --------------------------------------------------------
//     // API zwróciło sukces.
//     // --------------------------------------------------------

//     const savedCV = response?.data || response;

//     if (savedCV) {
//       const realId = savedCV.id || savedCV._id || targetId;

//       await saveCVToDb({
//         ...localCv,
//         ...savedCV,
//         id: realId,
//         isOffline: false,
//       });

//       // Jeżeli wcześniej było temp_*,
//       // usuwamy lokalny rekord po zastąpieniu go
//       // prawdziwym rekordem.
//       if (isNewOfflineCV && realId && String(realId) !== String(targetId)) {

//         await deleteCVFromDb(targetId);
//       }
//     }

//     return response;
//   } catch (error) {
//     // ========================================================
//     // ONLINE → BŁĄD → FALLBACK DO OFFLINE
//     // ========================================================

//     console.warn(
//       "🌐 Nie udało się zapisać CV online. Zapisuję do kolejki...",
//       error,
//     );

//     await addToSyncQueue({
//       type: isNewOfflineCV ? "POST" : "PUT",

//       endpoint: isNewOfflineCV ? "/save-cv" : `/save-cv/${targetId}`,

//       payload: {
//         ...localCv,
//         ...(isNewOfflineCV ? { id: undefined } : { id: targetId }),
//       },

//       entity: "cv",

//       localId: targetId,

//       operationKey,

//       retryCount: 0,

//       nextAttemptAt: 0,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",

//       id: targetId,

//       data: savedLocalCv,
//     };
//   }

// // ============================================================
// // USUNIĘCIE CV
// // ============================================================

// export const deleteCv = (id) => api.delete(`/${id}`);

// // ============================================================
// // POBRANIE PEŁNEGO CV
// // ============================================================

// export const getFullCV = async (id) => {
//   try {
//     const fullCv = await api.get(`/cv/${id}`);

//     const cvData = fullCv?.data || fullCv;

//     if (cvData) {
//       await saveCVToDb(cvData);
//     }

//     return cvData;
//   } catch (error) {
//     console.warn(`🔴 Offline: Pobieram pełne CV (ID: ${id}) z IndexedDB...`);

//     try {
//       const cachedCv =
//         (await getCVFromDb(id)) || (await getCVFromDb(String(id)));

//       if (cachedCv) {
//         return cachedCv;
//       }
//     } catch (dbErr) {
//       console.error("Błąd odczytu CV z DB:", dbErr);
//     }

//     console.error("❌ Brak danych CV w IndexedDB!");

//     return null;
//   }
// };

// // ============================================================
// // KOPIOWANIE CV
// // ============================================================

// export const copyCV = (id) => api.post(`/duplicate/${id}`);
