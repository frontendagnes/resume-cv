import api from "../api/api";

import {
  cacheGalleryBlob,
  cacheGalleryImages,
  getCachedGalleryImages,
  isGalleryImageDeleted,
  isGalleryImageReferenced,
} from "./db";

import { initDB } from "./db/core";

// ============================================================
// LIMITY CACHE GALERII
// ============================================================

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_GALLERY_CACHE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_PARALLEL_DOWNLOADS = 3;

// Zapobiega równoczesnemu uruchamianiu kilku procesów cache.
let galleryCachePromise = null;

// ============================================================
// ROZPOZNAWANIE ADRESU ZDJĘCIA
// ============================================================

const resolveImageUrl = (imagePath) => {
  if (!imagePath) return null;

  try {
    if (/^https?:\/\//i.test(imagePath)) {
      return imagePath;
    }

    const configuredBaseUrl = api.defaults?.baseURL;

    const baseUrl = configuredBaseUrl
      ? new URL(configuredBaseUrl, window.location.origin)
      : new URL(window.location.origin);

    baseUrl.pathname = baseUrl.pathname
      .replace(/\/api\/?$/, "")
      .replace(/\/+$/, "");

    baseUrl.search = "";

    return new URL(imagePath, `${baseUrl.origin}${baseUrl.pathname}/`).href;
  } catch (error) {
    console.error("Nieprawidłowy adres zdjęcia:", imagePath, error);

    return null;
  }
};

// ============================================================
// POBIERANIE INFORMACJI O ZAJĘTOŚCI CACHE
// ============================================================

const getGalleryBlobRecords = async () => {
  try {
    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_blobs", "readonly");
      const store = tx.objectStore("gallery_blobs");
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Odczyt cache galerii został przerwany."),
        );
      };
    });
  } catch (error) {
    console.error("Błąd odczytu cache zdjęć:", error);

    // Nie traktujemy błędu odczytu jako pustego cache.
    throw error;
  }
};



// ============================================================
// SPRAWDZANIE DOSTĘPNEGO MIEJSCA
// ============================================================

const hasBrowserStorageSpace = async () => {
  try {
    if (!navigator.storage?.estimate) {
      return true;
    }

    const estimate = await navigator.storage.estimate();

    if (
      estimate.quota &&
      estimate.usage !== undefined &&
      estimate.quota - estimate.usage < 1024 * 1024
    ) {
      console.warn("Za mało dostępnego miejsca w pamięci przeglądarki.");

      return false;
    }

    return true;
  } catch (error) {
    console.warn("Nie udało się sprawdzić dostępnego miejsca:", error);

    return true;
  }
};

// ============================================================
// POWIADOMIENIE O ZMIANIE CACHE GALERII
// ============================================================

const notifyGalleryCacheUpdated = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gallery-cache-updated"));
  }
};
// ============================================================
// POBIERANIE I CACHE JEDNEGO ZDJĘCIA
// ============================================================

const downloadAndCacheImage = async (image, cacheState) => {
  let reservedSize = 0;

  try {
    const imageId = image.id ?? image._id;
    const imagePath = image.image_path || image.url || image.path;

    if (!imageId || !imagePath) {
      return false;
    }

    const normalizedId = String(imageId);

    // Nie pobieramy zdjęcia, które już znajduje się w cache.
    if (cacheState.cachedIds.has(normalizedId)) {
      return false;
    }

    // Nie rozpoczynamy pobierania zdjęcia,
    // które zostało usunięte i nie ma już żadnej referencji.
    if (await isGalleryImageDeleted(normalizedId)) {
      const isReferenced = await isGalleryImageReferenced(normalizedId);

      if (!isReferenced) {
        return false;
      }
    }

    const imageUrl = resolveImageUrl(imagePath);

    if (!imageUrl) {
      return false;
    }

    // Pobieramy plik jako Blob.
    const blob = await api.get(imageUrl, {
      responseType: "blob",
    });

    if (!(blob instanceof Blob)) {
      console.warn("Serwer nie zwrócił prawidłowego pliku:", imageId);

      return false;
    }

    // Limit pojedynczego zdjęcia.
    if (blob.size > MAX_IMAGE_SIZE) {
      console.warn(`Zdjęcie ${imageId} przekracza limit 5 MB.`);

      return false;
    }

    // Ponownie sprawdzamy status zdjęcia po pobraniu.
    // W tym czasie użytkownik mógł je usunąć.
    if (await isGalleryImageDeleted(normalizedId)) {
      const isReferenced = await isGalleryImageReferenced(normalizedId);

      if (!isReferenced) {
        return false;
      }
    }

    // Sprawdzamy limit całego cache.
    if (cacheState.totalSize + blob.size > MAX_GALLERY_CACHE_SIZE) {
      console.warn(
        `Brak miejsca na zapis zdjęcia ${imageId} w cache galerii.`,
      );

      return false;
    }

    // Rezerwujemy miejsce przed zapisem.
    // Dzięki temu równoległe pobieranie nie przekroczy limitu.
    cacheState.totalSize += blob.size;
    reservedSize = blob.size;

    // Ostateczna weryfikacja odbywa się również
    // wewnątrz cacheGalleryBlob, bezpośrednio przed zapisem.
    const saved = await cacheGalleryBlob(imageId, blob);

    if (!saved) {
      cacheState.totalSize -= reservedSize;
      reservedSize = 0;

      return false;
    }

    cacheState.cachedIds.add(normalizedId);

    return true;
  } catch (error) {
    // Cofamy rezerwację miejsca, jeśli pobieranie lub zapis
    // zakończyły się błędem.
    if (reservedSize > 0) {
      cacheState.totalSize -= reservedSize;
      reservedSize = 0;
    }

    console.warn(
      `Nie udało się pobrać zdjęcia ${image.id || image._id}:`,
      error,
    );

    return false;
  }
};
// ============================================================
// CACHE BRAKUJĄCYCH ZDJĘĆ W TLE
// ============================================================

const cacheMissingGalleryImages = async (imagesList) => {
  if (galleryCachePromise) {
    return galleryCachePromise;
  }

  galleryCachePromise = (async () => {
    try {
      if (!Array.isArray(imagesList) || imagesList.length === 0) {
        return;
      }

      if (!(await hasBrowserStorageSpace())) {
        return;
      }

      // Odczytujemy wszystkie zapisane Bloby tylko jeden raz.
      const cachedRecords = await getGalleryBlobRecords();

      const cachedIds = new Set(
        cachedRecords.map((record) => String(record.id)),
      );

      const totalSize = cachedRecords.reduce(
        (total, record) => total + (record.size || record.blob?.size || 0),
        0,
      );

      const cacheState = {
        cachedIds,
        totalSize,
      };

      let nextIndex = 0;
      let hasNewImages = false;

      // Maksymalnie 3 równoczesne pobrania.
      const worker = async () => {
        while (nextIndex < imagesList.length) {
          const currentIndex = nextIndex++;

          const image = imagesList[currentIndex];

          const saved = await downloadAndCacheImage(image, cacheState);

          if (saved) {
            hasNewImages = true;
            notifyGalleryCacheUpdated();
          }
        }
      };

      const workers = Array.from(
        {
          length: Math.min(MAX_PARALLEL_DOWNLOADS, imagesList.length),
        },
        () => worker(),
      );

      await Promise.all(workers);

      if (hasNewImages) {
        console.log("✅ Cache galerii został zaktualizowany.");
      }
    } catch (error) {
      console.warn("Nie udało się uzupełnić cache galerii:", error);
    } finally {
      galleryCachePromise = null;
    }
  })();

  return galleryCachePromise;
};

// ============================================================
// UPLOAD ZDJĘCIA
// ============================================================

export const handleFileUpload = (file) => {
  const formData = new FormData();

  formData.append("image", file);

  return api.post("/images/upload", formData);
};

// ============================================================
// POBRANIE ZDJĘĆ UŻYTKOWNIKA
// ============================================================

export const getUserImages = async () => {
  try {
    const data = await api.get("/images/user-images");

    const imagesList = data.data || data;

    if (Array.isArray(imagesList)) {
      // Zapisujemy metadane galerii.
      await cacheGalleryImages(imagesList);

      // Odczytujemy metadane po zapisie.
      // Dzięki temu nie zwracamy zdjęć, które zostały
      // oznaczone jako usunięte podczas pobierania listy.
      const cachedImages = await getCachedGalleryImages();

      // Nie czekamy na pobranie wszystkich Blobów.
      // Zdjęcia będą uzupełniane w tle.
      void cacheMissingGalleryImages(imagesList);

      return cachedImages;
    }

    return imagesList;
  } catch (error) {
    console.warn(
      "Błąd pobierania galerii z serwera. Ładuję zdjęcia z IndexedDB...",
      error,
    );

    const cachedImages = await getCachedGalleryImages();

    if (cachedImages && cachedImages.length > 0) {
      return cachedImages;
    }

    throw error;
  }
};

// ============================================================
// USUWANIE ZDJĘCIA
// ============================================================

export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);

// //imageFunctions.jsx
// import api from "../api/api";
// import {
//   cacheGalleryBlob,
//   cacheGalleryImages,
//   getCachedGalleryImages,
// } from "./db";
// import { initDB } from "./db/core";

// // ============================================================
// // LIMITY CACHE GALERII
// // ============================================================

// const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
// const MAX_GALLERY_CACHE_SIZE = 50 * 1024 * 1024; // 50 MB
// const MAX_PARALLEL_DOWNLOADS = 3;

// // Zapobiega równoczesnemu uruchamianiu kilku procesów cache.
// let galleryCachePromise = null;

// // ============================================================
// // ROZPOZNAWANIE ADRESU ZDJĘCIA
// // ============================================================

// const resolveImageUrl = (imagePath) => {
//   if (!imagePath) return null;

//   try {
//     if (/^https?:\/\//i.test(imagePath)) {
//       return imagePath;
//     }

//     const configuredBaseUrl = api.defaults?.baseURL;

//     const baseUrl = configuredBaseUrl
//       ? new URL(configuredBaseUrl, window.location.origin)
//       : new URL(window.location.origin);

//     baseUrl.pathname = baseUrl.pathname
//       .replace(/\/api\/?$/, "")
//       .replace(/\/+$/, "");

//     baseUrl.search = "";

//     return new URL(imagePath, `${baseUrl.origin}${baseUrl.pathname}/`).href;
//   } catch (error) {
//     console.error("Nieprawidłowy adres zdjęcia:", imagePath, error);
//     return null;
//   }
// };

// // ============================================================
// // POBIERANIE INFORMACJI O ZAJĘTOŚCI CACHE
// // ============================================================

// const getGalleryBlobRecords = async () => {
//   try {
//     const db = await initDB();

//     return await new Promise((resolve, reject) => {
//       const tx = db.transaction("gallery_blobs", "readonly");
//       const store = tx.objectStore("gallery_blobs");
//       const request = store.getAll();

//       request.onsuccess = () => {
//         resolve(request.result || []);
//       };

//       request.onerror = (event) => {
//         reject(event.target.error);
//       };
//     });
//   } catch (error) {
//     console.error("Błąd odczytu cache zdjęć:", error);
//     return [];
//   }
// };

// // ============================================================
// // SPRAWDZANIE DOSTĘPNEGO MIEJSCA
// // ============================================================

// const hasBrowserStorageSpace = async () => {
//   try {
//     if (!navigator.storage?.estimate) {
//       return true;
//     }

//     const estimate = await navigator.storage.estimate();

//     if (
//       estimate.quota &&
//       estimate.usage !== undefined &&
//       estimate.quota - estimate.usage < 1024 * 1024
//     ) {
//       console.warn("Za mało dostępnego miejsca w pamięci przeglądarki.");

//       return false;
//     }

//     return true;
//   } catch (error) {
//     console.warn("Nie udało się sprawdzić dostępnego miejsca:", error);
//     return true;
//   }
// };

// // ============================================================
// // POWIADOMIENIE O ZMIANIE CACHE GALERII
// // ============================================================

// const notifyGalleryCacheUpdated = () => {
//   if (typeof window !== "undefined") {
//     window.dispatchEvent(new CustomEvent("gallery-cache-updated"));
//   }
// };

// // ============================================================
// // POBIERANIE I CACHE JEDNEGO ZDJĘCIA
// // ============================================================

// const downloadAndCacheImage = async (image, cacheState) => {
//   try {
//     const imageId = image.id || image._id;
//     const imagePath = image.image_path || image.url || image.path;

//     if (!imageId || !imagePath) {
//       return false;
//     }

//     const normalizedId = String(imageId);

//     // Nie pobieramy zdjęcia, które już znajduje się w cache.
//     if (cacheState.cachedIds.has(normalizedId)) {
//       return false;
//     }

//     const imageUrl = resolveImageUrl(imagePath);

//     if (!imageUrl) {
//       return false;
//     }

//     // Pobieramy plik jako Blob.
//     const blob = await api.get(imageUrl, {
//       responseType: "blob",
//     });

//     if (!(blob instanceof Blob)) {
//       console.warn("Serwer nie zwrócił prawidłowego pliku:", imageId);

//       return false;
//     }

//     // Limit pojedynczego zdjęcia.
//     if (blob.size > MAX_IMAGE_SIZE) {
//       console.warn(`Zdjęcie ${imageId} przekracza limit 5 MB.`);

//       return false;
//     }

//     // Sprawdzamy limit całego cache.
//     if (cacheState.totalSize + blob.size > MAX_GALLERY_CACHE_SIZE) {
//       console.warn(`Brak miejsca na zapis zdjęcia ${imageId} w cache galerii.`);

//       return false;
//     }

//     // Rezerwujemy miejsce przed zapisem.
//     // Dzięki temu równoległe pobieranie nie przekroczy limitu.
//     cacheState.totalSize += blob.size;

//     const saved = await cacheGalleryBlob(imageId, blob);

//     if (!saved) {
//       cacheState.totalSize -= blob.size;
//       return false;
//     }

//     cacheState.cachedIds.add(normalizedId);

//     return true;
//   } catch (error) {
//     console.warn(
//       `Nie udało się pobrać zdjęcia ${image.id || image._id}:`,
//       error,
//     );

//     return false;
//   }
// };

// // ============================================================
// // CACHE BRAKUJĄCYCH ZDJĘĆ W TLE
// // ============================================================

// const cacheMissingGalleryImages = async (imagesList) => {
//   if (galleryCachePromise) {
//     return galleryCachePromise;
//   }

//   galleryCachePromise = (async () => {
//     try {
//       if (!Array.isArray(imagesList) || imagesList.length === 0) {
//         return;
//       }

//       if (!(await hasBrowserStorageSpace())) {
//         return;
//       }

//       // Odczytujemy wszystkie zapisane Bloby tylko jeden raz.
//       const cachedRecords = await getGalleryBlobRecords();

//       const cachedIds = new Set(
//         cachedRecords.map((record) => String(record.id)),
//       );

//       const totalSize = cachedRecords.reduce(
//         (total, record) => total + (record.size || record.blob?.size || 0),
//         0,
//       );

//       const cacheState = {
//         cachedIds,
//         totalSize,
//       };

//       let nextIndex = 0;
//       let hasNewImages = false;

//       // Maksymalnie 3 równoczesne pobrania.
//       const worker = async () => {
//         while (nextIndex < imagesList.length) {
//           const currentIndex = nextIndex++;

//           const image = imagesList[currentIndex];

//           const saved = await downloadAndCacheImage(image, cacheState);

//           if (saved) {
//             hasNewImages = true;
//             notifyGalleryCacheUpdated();
//           }
//         }
//       };

//       const workers = Array.from(
//         {
//           length: Math.min(MAX_PARALLEL_DOWNLOADS, imagesList.length),
//         },
//         () => worker(),
//       );

//       await Promise.all(workers);

//       if (hasNewImages) {
//         console.log("✅ Cache galerii został zaktualizowany.");
//       }
//     } catch (error) {
//       console.warn("Nie udało się uzupełnić cache galerii:", error);
//     } finally {
//       galleryCachePromise = null;
//     }
//   })();

//   return galleryCachePromise;
// };

// // ============================================================
// // UPLOAD ZDJĘCIA
// // ============================================================

// export const handleFileUpload = (file) => {
//   const formData = new FormData();

//   formData.append("image", file);

//   return api.post("/images/upload", formData);
// };

// // ============================================================
// // POBRANIE ZDJĘĆ UŻYTKOWNIKA
// // ============================================================

// export const getUserImages = async () => {
//   try {
//     const data = await api.get("/images/user-images");

//     const imagesList = data.data || data;

//     if (Array.isArray(imagesList)) {
//       // Zapisujemy metadane galerii.
//       await cacheGalleryImages(imagesList);

//       // Nie czekamy na pobranie wszystkich Blobów.
//       // Zdjęcia będą uzupełniane w tle.
//       void cacheMissingGalleryImages(imagesList);
//     }

//     return imagesList;
//   } catch (error) {
//     console.warn(
//       "Błąd pobierania galerii z serwera. Ładuję zdjęcia z IndexedDB...",
//       error,
//     );

//     const cachedImages = await getCachedGalleryImages();

//     if (cachedImages && cachedImages.length > 0) {
//       return cachedImages;
//     }

//     throw error;
//   }
// };

// // ============================================================
// // USUWANIE ZDJĘCIA
// // ============================================================

// export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);
