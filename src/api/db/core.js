const DB_NAME = "CV_Maker_DB";

const DB_VERSION = 10;

// ============================================================
// 1. INICJALIZACJA INDEXEDDB
// ============================================================

export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      reject(event.target.error);
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // --------------------------------------------------------
      // CV
      // --------------------------------------------------------

      if (!db.objectStoreNames.contains("cv_list")) {
        db.createObjectStore("cv_list", {
          keyPath: "id",
        });
      }

      // --------------------------------------------------------
      // DANE PERSONALNE
      // --------------------------------------------------------

      if (!db.objectStoreNames.contains("personal_data")) {
        db.createObjectStore("personal_data", {
          keyPath: "id",
        });
      }

      // --------------------------------------------------------
      // GALERIA
      // --------------------------------------------------------

      if (!db.objectStoreNames.contains("gallery_images")) {
        db.createObjectStore("gallery_images", {
          keyPath: "id",
        });
      }

      // --------------------------------------------------------
      // KOLEJKA SYNCHRONIZACJI
      // --------------------------------------------------------

      if (!db.objectStoreNames.contains("sync_queue")) {
        db.createObjectStore("sync_queue", {
          autoIncrement: true,
        });
      }

      // --------------------------------------------------------
      // INFORMACJA O PIERWSZEJ SYNCHRONIZACJI PERSONAL DATA
      // --------------------------------------------------------

      if (!db.objectStoreNames.contains("personal_sync_meta")) {
        db.createObjectStore("personal_sync_meta", {
          keyPath: "userId",
        });
      }
    };
  });
};
