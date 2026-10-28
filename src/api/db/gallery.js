import { initDB } from "./core";

// ============================================================
// 10. GALERIA
// ============================================================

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
