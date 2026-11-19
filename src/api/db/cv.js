import { initDB } from "./core";
import { getTimestamp, normalizeDate } from "./utils";

// ============================================================
// 2. LISTA CV
// ============================================================

export const cacheCVList = async (list) => {
  const db = await initDB();

  const safeList = Array.isArray(list) ? list : [];

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readwrite");
    const store = tx.objectStore("cv_list");

    const request = store.getAll();

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };

    tx.onabort = (event) => {
      reject(
        event.target.error ||
          new Error("Transakcja cacheCVList została przerwana."),
      );
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };

    request.onsuccess = () => {
      try {
        const existingList = Array.isArray(request.result)
          ? request.result
          : [];

        // --------------------------------------------------------
        // 1. Przygotowanie aktualnej listy z serwera
        // --------------------------------------------------------

        const serverById = new Map();

        for (const item of safeList) {
          const id = item?.id ?? item?._id;

          if (id === undefined || id === null || id === "") {
            continue;
          }

          serverById.set(String(id), {
            id,
            item,
          });
        }

        // --------------------------------------------------------
        // 2. Indeks istniejących rekordów lokalnych
        // --------------------------------------------------------

        const existingById = new Map();

        for (const existing of existingList) {
          const id = existing?.id;

          if (id === undefined || id === null) {
            continue;
          }

          existingById.set(String(id), existing);
        }

        // --------------------------------------------------------
        // 3. Usuwanie lokalnych rekordów nieobecnych na serwerze
        // --------------------------------------------------------

        for (const existing of existingList) {
          const localId = existing?.id;

          if (localId === undefined || localId === null) {
            continue;
          }

          const normalizedId = String(localId);
          const serverRecord = serverById.get(normalizedId);

          // Rekord nie istnieje już na serwerze.
          if (!serverRecord) {
            const isTemporary = normalizedId.startsWith("temp_");
            const isOffline = existing.isOffline === true;

            // Chronimy CV utworzone lokalnie lub oczekujące
            // na synchronizację.
            if (!isTemporary && !isOffline) {
              store.delete(localId);

              console.log(
                `🗑️ Usunięto nieaktualne CV ${normalizedId} z IndexedDB.`,
              );
            }

            continue;
          }

          // Ten sam identyfikator może występować jako liczba
          // albo tekst. Usuwamy stary klucz, jeśli typ się różni.
          if (localId !== serverRecord.id) {
            store.delete(localId);
          }
        }

        // --------------------------------------------------------
        // 4. Dodawanie i aktualizowanie rekordów z serwera
        // --------------------------------------------------------

        for (const [normalizedId, serverRecord] of serverById) {
          const { id, item } = serverRecord;

          const existing = existingById.get(normalizedId);

          // Brak lokalnego rekordu lub brak pełnych danych CV.
          if (!existing || !existing.experience) {
            store.put({
              ...item,
              id,
            });

            continue;
          }

          // Zachowujemy pełne lokalne dane CV,
          // aktualizując metadane otrzymane z serwera.
          store.put({
            ...existing,
            ...item,
            id,

            createdAt: existing.createdAt || item.createdAt,

            updatedAt: item.updatedAt || existing.updatedAt,

            isOffline:
              typeof existing.isOffline !== "undefined"
                ? existing.isOffline
                : item.isOffline,
          });
        }
      } catch (error) {
        reject(error);
      }
    };
  });
};

// ============================================================
// 3. ODCZYT LISTY CV
// ============================================================

export const getCachedCVList = async () => {
  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("cv_list", "readonly");
      const store = tx.objectStore("cv_list");
      const request = store.getAll();

      request.onsuccess = () => {
        const result = Array.isArray(request.result) ? request.result : [];

        result.sort((a, b) => {
          const dateA = getTimestamp(a?.createdAt);
          const dateB = getTimestamp(b?.createdAt);

          return dateB - dateA;
        });

        resolve(result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu CV z IndexedDB:", err);

    return [];
  }
};

// ============================================================
// 23. ZAPIS PEŁNEGO CV
// ============================================================

export const saveCVToDb = async (rawCv) => {
  if (!rawCv || typeof rawCv !== "object") {
    return false;
  }

  const db = await initDB();

  const existingCv = rawCv.id ? await getCVFromDb(rawCv.id) : null;

  const fallbackCreatedAt =
    existingCv?.createdAt ||
    rawCv.createdAt ||
    rawCv.created_at ||
    new Date().toISOString();

  const createdAt = normalizeDate(
    rawCv.createdAt || rawCv.created_at || existingCv?.createdAt,
    fallbackCreatedAt,
  );

  const updatedAt = normalizeDate(
    rawCv.updatedAt || rawCv.updated_at || existingCv?.updatedAt,
    new Date().toISOString(),
  );

  const normalizedCv = {
    ...(existingCv || {}),
    ...rawCv,

    id:
      rawCv.id ||
      rawCv._id ||
      existingCv?.id ||
      `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,

    createdAt,
    updatedAt,

    firstName: rawCv.firstName ?? existingCv?.firstName ?? "",

    lastName: rawCv.lastName ?? existingCv?.lastName ?? "",

    email: rawCv.email ?? existingCv?.email ?? "",

    phone: rawCv.phone ?? existingCv?.phone ?? "",

    title: rawCv.title ?? existingCv?.title ?? "Nowe CV",

    education: Array.isArray(rawCv.education)
      ? rawCv.education
      : existingCv?.education || [],

    experience: Array.isArray(rawCv.experience)
      ? rawCv.experience
      : existingCv?.experience || [],

    skills: Array.isArray(rawCv.skills)
      ? rawCv.skills
      : existingCv?.skills || [],

    courses: Array.isArray(rawCv.courses)
      ? rawCv.courses
      : existingCv?.courses || [],

    languages: Array.isArray(rawCv.languages)
      ? rawCv.languages
      : existingCv?.languages || [],

    links: Array.isArray(rawCv.links) ? rawCv.links : existingCv?.links || [],

    selectedImage: rawCv.selectedImage ?? existingCv?.selectedImage ?? null,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readwrite");
    const store = tx.objectStore("cv_list");

    store.put(normalizedCv);

    tx.oncomplete = () => {
      resolve(normalizedCv);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 24. POBIERANIE PEŁNEGO CV
// ============================================================

export const getCVFromDb = async (id) => {
  if (!id) {
    return null;
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readonly");
    const store = tx.objectStore("cv_list");

    const request = store.get(id);

    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result);
        return;
      }

      if (typeof id === "string" && /^\d+$/.test(id)) {
        const retry = store.get(Number(id));

        retry.onsuccess = () => {
          resolve(retry.result || null);
        };

        retry.onerror = (event) => {
          reject(event.target.error);
        };

        return;
      }

      resolve(null);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 25. USUWANIE CV Z INDEXEDDB
// ============================================================

export const deleteCVFromDb = async (id) => {
  if (id === undefined || id === null || id === "") {
    return false;
  }

  const db = await initDB();
  const normalizedId = String(id);

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readwrite");
    const store = tx.objectStore("cv_list");

    let deletedCount = 0;

    const request = store.getAll();

    request.onsuccess = () => {
      const records = Array.isArray(request.result)
        ? request.result
        : [];

      for (const record of records) {
        if (
          record?.id !== undefined &&
          record?.id !== null &&
          String(record.id) === normalizedId
        ) {
          store.delete(record.id);
          deletedCount++;
        }
      }
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      console.log(
        `🗑️ Usuwanie CV ${normalizedId} z IndexedDB. Usunięte rekordy: ${deletedCount}`,
      );

      resolve(deletedCount > 0);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };

    tx.onabort = (event) => {
      reject(
        event.target.error ||
          new Error("Transakcja usuwania CV została przerwana."),
      );
    };
  });
};