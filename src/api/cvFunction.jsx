//cvFunction.jsx
import api from "../api/api";
import {
  addToSyncQueue,
  cacheCVList,
  deleteCVFromDb,
  getCachedCVList,
  getCVFromDb,
  removeCVOperationsFromQueue,
  saveCVToDb,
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
  // ============================================================
  // 1. OFFLINE – NATYCHMIASTOWY ODCZYT Z INDEXEDDB
  // ============================================================

  if (!navigator.onLine) {
    console.log("📴 Offline. Pobieram CV bezpośrednio z IndexedDB...");

    try {
      const cached = await getCachedCVList();

      return Array.isArray(cached) ? cached : [];
    } catch (error) {
      console.error("❌ Błąd odczytu CV z IndexedDB:", error);
      return [];
    }
  }

  // ============================================================
  // 2. ONLINE – POBIERANIE LISTY Z SERWERA
  // ============================================================

  try {
    const data = await api.get("/cv-list");

    if (!Array.isArray(data)) {
      return [];
    }

    // Aktualizacja lokalnego cache
    await cacheCVList(data);

    // ==========================================================
    // 3. POBIERANIE PEŁNYCH CV W TLE
    // ==========================================================

    data.forEach((summary) => {
      const cvId = summary?.id || summary?._id;

      if (!cvId) return;

      api
        .get(`/cv-full/${cvId}`)
        .then(async (fullCv) => {
          const cvData = fullCv?.data || fullCv;

          if (!cvData) return;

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
    // ==========================================================
    // 4. FALLBACK – BACKEND NIEDOSTĘPNY
    // ==========================================================

    console.warn("🌐 Backend niedostępny. Pobieram CV z IndexedDB...", error);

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

    // Samo temp_* NIE oznacza już automatycznie offline.
    // O tym, czy zapis jest offline, decyduje navigator.onLine.

    isOffline: !navigator.onLine,
  });

  // ==========================================================
  // 3. ZAPIS LOKALNY
  // ==========================================================

  // saveCVToDb() zachowuje istniejące createdAt.
  //
  // Dzięki temu CV utworzone wcześniej i edytowane później
  // nadal zachowuje pierwotną datę utworzenia.

  const savedLocalCv = await saveCVToDb(localCv);

  // ==========================================================
  // 4. JEDEN KLUCZ OPERACJI DLA JEDNEGO CV
  // ==========================================================

  const operationKey = `cv:${targetId}`;

  // ==========================================================
  // OFFLINE
  // ==========================================================

  if (!navigator.onLine) {
    console.warn("📴 Offline. Zapisuję CV lokalnie i aktualizuję kolejkę.");

    await addToSyncQueue({
      // Każdy zapis CV trafia przez POST /save-cv.
      type: "POST",
      endpoint: "/save-cv",

      payload: {
        ...savedLocalCv,

        // Nowe CV nie wysyła tymczasowego ID do backendu.
        ...(isTemporaryId ? { id: undefined } : { id: targetId }),
      },

      entity: "cv",
      localId: targetId,
      operationKey,
      retryCount: 0,
      nextAttemptAt: 0,

      // Data utworzenia operacji pochodzi z CV.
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
      type: "POST",
      endpoint: "/save-cv",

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

// ============================================================
// POBRANIE PEŁNEGO CV
// ============================================================

export const getFullCV = async (id) => {
  try {
    const fullCv = await api.get(`/cv-full/${id}`);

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
    console.warn(
      `🔴 Offline: Pobieram pełne CV (ID: ${id}) z IndexedDB...`,
      error.message,
    );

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
