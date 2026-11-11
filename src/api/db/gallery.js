//gallery.js
import { initDB } from "./core";

// ============================================================
// 10. GALERIA
// ============================================================

// ZAPIS METADANYCH ZDJĘĆ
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

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd zapisu galerii do IndexedDB:", err);

    return false;
  }
};

// ODCZYT METADANYCH ZDJĘĆ
export const getCachedGalleryImages = async () => {
  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_images", "readonly");

      const store = tx.objectStore("gallery_images");

      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu galerii z IndexedDB:", err);

    return [];
  }
};

// ============================================================
// ZAPIS PLIKU ZDJĘCIA JAKO BLOB
// ============================================================

export const cacheGalleryBlob = async (id, blob) => {
  try {
    if (!id || !(blob instanceof Blob)) {
      return false;
    }

    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_blobs", "readwrite");

      const store = tx.objectStore("gallery_blobs");

      store.put({
        id: String(id),
        blob,
        size: blob.size,
        type: blob.type,
        cachedAt: new Date().toISOString(),
      });

      tx.oncomplete = () => resolve(true);

      tx.onerror = (event) => reject(event.target.error);
    });
  } catch (err) {
    console.error("Błąd zapisu pliku zdjęcia do IndexedDB:", err);

    return false;
  }
};

// ============================================================
// ODCZYT PLIKU ZDJĘCIA Z INDEXEDDB
// ============================================================

export const getCachedGalleryBlob = async (id) => {
  try {
    if (!id) return null;

    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_blobs", "readonly");

      const store = tx.objectStore("gallery_blobs");

      const request = store.get(String(id));

      request.onsuccess = () => {
        resolve(request.result?.blob || null);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu pliku zdjęcia z IndexedDB:", err);

    return null;
  }
};
