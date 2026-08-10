import api from "../api/api";
import {
  cacheCVList,
  getCachedCVList,
  addToSyncQueue,
  saveCVToDb,
  getCVFromDb,
} from "./db";

// ============================================================
// Pomocnicze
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
// GET LISTY CV
// ============================================================

export const getCVS = async () => {
  try {
    const response = await api.get("/cv-list");

    const data = response?.data || response;

    if (!Array.isArray(data)) {
      return [];
    }

    // Najpierw zapisujemy listę.
    await cacheCVList(data);

    // Pobieramy pełne CV.
    await Promise.all(
      data.map(async (summary) => {
        const cvId = summary?.id || summary?._id;

        if (!cvId) {
          return;
        }

        try {
          const fullResponse = await api.get(`/cv-full/${cvId}`);

          const fullCv = fullResponse?.data || fullResponse;

          if (fullCv) {
            await saveCVToDb(fullCv);
          }
        } catch (error) {
          console.warn(`⚠️ Nie udało się pobrać pełnego CV ${cvId}`, error);
        }
      }),
    );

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
// SAVE CV
// ============================================================

export const saveCV = async (cvData) => {
  if (!cvData || typeof cvData !== "object") {
    throw new Error("Nieprawidłowe dane CV");
  }

  const isEditing = Boolean(cvData.id || cvData._id);

  const targetId =
    cvData.id ||
    cvData._id ||
    `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const now = new Date().toISOString();

  const updatedCv = sanitizeCVData({
    ...cvData,

    id: targetId,

    createdAt: cvData.createdAt || cvData.created_at || now,

    updatedAt: now,

    isOffline: !navigator.onLine,
  });

  // ==========================================================
  // OFFLINE
  // ==========================================================

  if (!navigator.onLine) {
    console.warn("📴 Offline: zapisuję CV lokalnie i dodaję do kolejki");

    await saveCVToDb(updatedCv);

    await addToSyncQueue({
      type: "POST",
      endpoint: "/save-cv",

      // WAŻNE:
      // dla nowego CV nie wysyłamy temp ID do backendu.
      payload: isEditing
        ? {
            ...cvData,
          }
        : {
            ...cvData,
          },

      entity: "cv",

      localId: targetId,

      // Pozwala później rozpoznać operację.
      operationKey: `cv:${targetId}`,

      timestamp: Date.now(),
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",
      id: targetId,
      data: updatedCv,
    };
  }

  // ==========================================================
  // ONLINE
  // ==========================================================

  try {
    const response = await api.post("/save-cv", cvData);

    const savedCv = response?.data || response;

    if (savedCv) {
      await saveCVToDb({
        ...updatedCv,
        ...savedCv,

        id: savedCv.id || savedCv._id || targetId,

        isOffline: false,
      });
    }

    return response;
  } catch (error) {
    console.warn("🌐 API nie odpowiedziało. Przechodzę do offline:", error);

    // Jeżeli API zwróciło np. 400/401/403,
    // nie powinniśmy udawać, że to brak internetu.
    // Dla błędu walidacji lepiej rzucić wyjątek.
    if (
      error?.status &&
      error.status >= 400 &&
      error.status < 500 &&
      error.status !== 408 &&
      error.status !== 429
    ) {
      throw error;
    }

    await saveCVToDb(updatedCv);

    await addToSyncQueue({
      type: "POST",
      endpoint: "/save-cv",
      payload: {
        ...cvData,
      },
      entity: "cv",
      localId: targetId,
      operationKey: `cv:${targetId}`,
      timestamp: Date.now(),
    });

    return {
      message: "Zapisano lokalnie (brak połączenia)",
      id: targetId,
      data: updatedCv,
    };
  }
};

// ============================================================
// DELETE
// ============================================================

export const deleteCv = (id) => api.delete(`/${id}`);

// ============================================================
// PEŁNE CV
// ============================================================

export const getFullCV = async (id) => {
  if (!id) return null;

  try {
    const response = await api.get(`/cv/${id}`);

    const cvData = response?.data || response;

    if (cvData) {
      await saveCVToDb(cvData);
    }

    return cvData;
  } catch (error) {
    console.warn(`🔴 Offline: pobieram CV ${id} z IndexedDB`);

    try {
      const cachedCv =
        (await getCVFromDb(id)) || (await getCVFromDb(String(id)));

      if (cachedCv) {
        return cachedCv;
      }
    } catch (dbErr) {
      console.error("Błąd odczytu CV z IndexedDB:", dbErr);
    }

    return null;
  }
};

// ============================================================
// COPY
// ============================================================

export const copyCV = (id) => api.post(`/duplicate/${id}`);

// import api from "../api/api";
// import {
//   cacheCVList,
//   getCachedCVList,
//   addToSyncQueue,
//   saveCVToDb,
//   getCVFromDb,
// } from "./db";

// // Pomocnicza funkcja do zabezpieczania struktury CV przed błędem undefined.length
// const sanitizeCVData = (cv) => {
//   if (!cv || typeof cv !== "object") return null;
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

// export const getCVS = async () => {
//   try {
//     const data = await api.get("/cv-list");

//     if (Array.isArray(data)) {
//       // Zapisujemy skróconą listę
//       cacheCVList(data).catch((err) =>
//         console.warn("⚠️ Błąd zapisu listy CV:", err),
//       );

//       // Pobieramy pełne CV dla każdego elementu z listy i zapisujemy w cv_list
//       data.forEach((summary) => {
//         const cvId = summary.id || summary._id;
//         if (cvId) {
//           api
//             .get(`/cv-full/${cvId}`)
//             .then((fullCv) => {
//               const cvData = fullCv.data || fullCv;
//               if (cvData) {
//                 saveCVToDb(cvData).catch((err) =>
//                   console.warn(
//                     `⚠️ Błąd zapisu CV (ID: ${cvId}) w IndexedDB:`,
//                     err,
//                   ),
//                 );
//               }
//             })
//             .catch(() => {});
//         }
//       });

//       return data;
//     }

//     return [];
//   } catch (error) {
//     console.warn(
//       "🔴 Brak połączenia z serwerem. Pobieram z IndexedDB...",
//       error,
//     );
//     try {
//       const cached = await getCachedCVList();
//       return Array.isArray(cached) ? cached : [];
//     } catch (dbError) {
//       console.error("❌ Błąd odczytu z IndexedDB:", dbError);
//       return [];
//     }
//   }
// };
// export const saveCV = async (cvData) => {
//   // 1. SZYBKA ŚCIEŻKA OFFLINE: Jeśli brak sieci, od razu wykonaj Twój blok lokalny bez czekania na błąd API
//   if (!navigator.onLine) {
//     console.warn("Tryb offline. Zapisuję/edytuję CV lokalnie w IndexedDB...");

//     const currentList = (await getCachedCVList()) || [];
//     const isEditing = Boolean(cvData.id || cvData._id);
//     const targetId = cvData.id || cvData._id || `temp_${Date.now()}`;
//     const updatedCv = sanitizeCVData({
//       ...cvData,
//       id: targetId,
//       isOffline: true,
//     });

//     let updatedList;
//     if (isEditing) {
//       updatedList = currentList.map((item) =>
//         String(item.id) === String(targetId) ||
//         String(item._id) === String(targetId)
//           ? updatedCv
//           : item,
//       );
//     } else {
//       updatedList = [...currentList, updatedCv];
//     }

//     await cacheCVList(updatedList);
//     await addToSyncQueue({
//       type: "POST",
//       endpoint: "/save-cv",
//       payload: cvData,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",
//       id: targetId,
//       data: updatedCv,
//     };
//   }

//   // 2. ŚCIEŻKA ONLINE: Próba zapisu na serwerze z rezerwowym zachowaniem Twojej logiki
//   try {
//     return await api.post("/save-cv", cvData);
//   } catch (error) {
//     console.warn(
//       "Błąd połączenia z serwerem. Zapisuję/edytuję CV lokalnie w IndexedDB...",
//       error,
//     );

//     const currentList = (await getCachedCVList()) || [];
//     const isEditing = Boolean(cvData.id || cvData._id);
//     const targetId = cvData.id || cvData._id || `temp_${Date.now()}`;
//     const updatedCv = sanitizeCVData({
//       ...cvData,
//       id: targetId,
//       isOffline: true,
//     });

//     let updatedList;
//     if (isEditing) {
//       updatedList = currentList.map((item) =>
//         String(item.id) === String(targetId) ||
//         String(item._id) === String(targetId)
//           ? updatedCv
//           : item,
//       );
//     } else {
//       updatedList = [...currentList, updatedCv];
//     }

//     await cacheCVList(updatedList);
//     await addToSyncQueue({
//       type: "POST",
//       endpoint: "/save-cv",
//       payload: cvData,
//     });

//     return {
//       message: "Zapisano lokalnie (tryb offline)",
//       id: targetId,
//       data: updatedCv,
//     };
//   }
// };
// // export const saveCV = async (cvData) => {
// //   try {
// //     return await api.post("/save-cv", cvData);
// //   } catch (error) {
// //     console.warn(
// //       "Brak sieci. Zapisuję/edytuję CV lokalnie w IndexedDB...",
// //       error,
// //     );

// //     const currentList = (await getCachedCVList()) || [];
// //     const isEditing = Boolean(cvData.id || cvData._id);
// //     const targetId = cvData.id || cvData._id || `temp_${Date.now()}`;
// //     const updatedCv = sanitizeCVData({
// //       ...cvData,
// //       id: targetId,
// //       isOffline: true,
// //     });

// //     let updatedList;
// //     if (isEditing) {
// //       updatedList = currentList.map((item) =>
// //         String(item.id) === String(targetId) ||
// //         String(item._id) === String(targetId)
// //           ? updatedCv
// //           : item,
// //       );
// //     } else {
// //       updatedList = [...currentList, updatedCv];
// //     }

// //     await cacheCVList(updatedList);
// //     await addToSyncQueue({
// //       type: "POST",
// //       endpoint: "/save-cv",
// //       payload: cvData,
// //     });

// //     return {
// //       message: "Zapisano lokalnie (tryb offline)",
// //       id: targetId,
// //       data: updatedCv,
// //     };
// //   }
// // };

// export const deleteCv = (id) => api.delete(`/${id}`);

// // src/api/cvFunction.jsx
// export const getFullCV = async (id) => {
//   try {
//     const fullCv = await api.get(`/cv/${id}`);
//     const cvData = fullCv.data || fullCv;
//     if (cvData) {
//       saveCVToDb(cvData).catch(() => {});
//     }
//     return cvData;
//   } catch (error) {
//     console.warn(`🔴 Offline: Pobieram pełne CV (ID: ${id}) z IndexedDB...`);
//     try {
//       const cachedCv = await getCVFromDb(Number(id)) || await getCVFromDb(String(id));
//       if (cachedCv) {
//         return cachedCv;
//       }
//     } catch (dbErr) {
//       console.error("Błąd odczytu z DB:", dbErr);
//     }

//     // Zamiast rzucać 'throw error' (co niszczy widok Reacta), zwracamy obiekt fallback
//     console.error("❌ Brak danych CV w IndexedDB!");
//     return null;
//   }
// };

// export const copyCV = (id) => api.post(`/duplicate/${id}`);
