//cv.js
import { initDB } from "./core";
import { getTimestamp, normalizeDate } from "./utils";

// ============================================================
// 2. LISTA CV
// ============================================================

export const cacheCVList = async (list) => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readwrite");
    const store = tx.objectStore("cv_list");

    const safeList = Array.isArray(list) ? list : [];

    for (const item of safeList) {
      const id = item?.id || item?._id;

      if (!id) {
        continue;
      }

      const request = store.get(id);

      request.onsuccess = () => {
        const existing = request.result;

        // Jeżeli lokalnie mamy pełne CV,
        // nie nadpisujemy go skróconym rekordem z /cv-list.
        if (!existing || !existing.experience) {
          store.put({
            ...item,
            id,
          });

          return;
        }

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
      };
    }

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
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
  if (!id) {
    return false;
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("cv_list", "readwrite");
    const store = tx.objectStore("cv_list");

    const request = store.delete(id);

    request.onsuccess = () => {
      if (typeof id === "string" && /^\d+$/.test(id)) {
        const numericId = Number(id);

        if (numericId !== id) {
          store.delete(numericId);
        }
      }
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      console.log(`🗑️ CV ${id} usunięte z IndexedDB.`);

      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};
