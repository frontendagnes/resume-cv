// src/api/db.js

const DB_NAME = "CV_Maker_DB";
const DB_VERSION = 4;

// 1. Inicjalizacja i tworzenie magazynów w bazie
export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject(event.target.error);
    request.onsuccess = (event) => resolve(event.target.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("cv_list")) {
        db.createObjectStore("cv_list", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("personal_data")) {
        db.createObjectStore("personal_data", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("gallery_images")) {
        db.createObjectStore("gallery_images", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("sync_queue")) {
        db.createObjectStore("sync_queue", { autoIncrement: true });
      }
    };
  });
};
// 2. Zapisywanie listy CV do cache
export const cacheCVList = async (list) => {
  const db = await initDB();
  const tx = db.transaction("cv_list", "readwrite");
  const store = tx.objectStore("cv_list");

  for (const item of list) {
    const existing = await store.get(item.id || item._id);
    // Zapisujemy tylko jeśli w bazie nic nie ma LUB istniejący wpis też nie miał sekcji
    if (!existing || !existing.experience) {
      await store.put(item);
    }
  }
  return tx.done;
};
// 3. Odczytywanie listy CV z cache
export const getCachedCVList = async () => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("cv_list", "readonly");
      const store = tx.objectStore("cv_list");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd odczytu CV z IndexedDB:", err);
    return [];
  }
};

// 4. Zapisywanie danych osobowych do cache
// src/api/db.js
export const cachePersonalData = async (data) => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_data", "readwrite");
      const store = tx.objectStore("personal_data");

      store.clear(); // Czyścimy stare wpisy

      const list = Array.isArray(data) ? data : [data];
      list.forEach((item, index) => {
        // Gwarantujemy unikalny klucz dla każdego elementu:
        const normalizedItem = {
          ...item,
          id:
            item.id ||
            item._id ||
            `personal_${index}_${item.email || Date.now()}`,
        };
        store.put(normalizedItem);
      });

      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd zapisu danych osobowych do IndexedDB:", err);
  }
};

// 5. Odczytywanie danych osobowych z cache
export const getCachedPersonalData = async () => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_data", "readonly");
      const store = tx.objectStore("personal_data");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd odczytu danych osobowych z IndexedDB:", err);
    return [];
  }
};

// Zapisywanie listy zdjęć z galerii
export const cacheGalleryImages = async (images) => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_images", "readwrite");
      const store = tx.objectStore("gallery_images");
      store.clear();

      const list = Array.isArray(images) ? images : [images];
      list.forEach((img, idx) => {
        const item = {
          ...img,
          id: img.id || img._id || `img_${idx}`,
        };
        store.put(item);
      });

      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd zapisu galerii do IndexedDB:", err);
  }
};

// Odczytanie listy zdjęć z galerii
export const getCachedGalleryImages = async () => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_images", "readonly");
      const store = tx.objectStore("gallery_images");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd odczytu galerii z IndexedDB:", err);
    return [];
  }
};

// Dodanie operacji do kolejki synchronizacji
export const addToSyncQueue = async (action) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    store.add({ ...action, timestamp: Date.now() });
    tx.oncomplete = () => resolve(true);
    tx.onerror = (e) => reject(e);
  });
};

// Pobranie wszystkich oczekujących operacji
export const getSyncQueue = async () => {
  try {
    const db = await initDB();

    // Jeśli z jakiegoś powodu tabela jeszcze nie istnieje, zwróć pustą tablicę zamiast błędu
    if (!db.objectStoreNames.contains("sync_queue")) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction("sync_queue", "readonly");
      const store = tx.objectStore("sync_queue");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd odczytu kolejki sync:", err);
    return [];
  }
};

// Wyczyszczenie całej kolejki po udanej synchronizacji
export const clearSyncQueue = async () => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    store.clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = (e) => reject(e);
  });
};

// Zapisuje pełny obiekt pojedynczego CV
export const saveCVToDb = async (cv) => {
  const db = await initDB();
  const tx = db.transaction("cv_list", "readwrite");
  const store = tx.objectStore("cv_list");
  await store.put(cv);
  return tx.done;
};
// Pobiera pełny obiekt CV po jego id
export const getCVFromDb = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const db = await initDB();
      const tx = db.transaction("cv_list", "readonly");
      const store = tx.objectStore("cv_list");

      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    } catch (err) {
      reject(err);
    }
  });
};

// Pobiera nieprzesłane operacje z sync_queue wraz z ich unikalnymi kluczami ID
export const getPendingFromDb = async () => {
  try {
    const db = await initDB();
    if (!db.objectStoreNames.contains("sync_queue")) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction("sync_queue", "readonly");
      const store = tx.objectStore("sync_queue");

      // Używamy openKeyCursor/openCursor, aby pobrać też klucz (ID) wygenerowany przez autoIncrement
      const requests = [];
      const cursorRequest = store.openCursor();

      cursorRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          requests.push({
            id: cursor.key, // unikalny ID z IndexedDB
            ...cursor.value,
          });
          cursor.continue();
        } else {
          resolve(requests);
        }
      };

      cursorRequest.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error("Błąd pobierania oczekujących zapytań z IndexedDB:", err);
    return [];
  }
};

// Usuwa pojedynczy wpis z sync_queue po pomyślnej synchronizacji z serwerem
export const removeFromPendingDb = async (id) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    const request = store.delete(id);

    tx.oncomplete = () => resolve(true);
    tx.onerror = (e) => reject(e);
  });
};