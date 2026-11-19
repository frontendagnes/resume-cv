import api from "../api/api";

import {
  cacheGalleryBlob,
  cacheGalleryImages,
  getCachedGalleryImages,
  isGalleryImageDeleted,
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
    });
  } catch (error) {
    console.error("Błąd odczytu cache zdjęć:", error);
    return [];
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

    if (imageId === null || typeof imageId === "undefined" || !imagePath) {
      return false;
    }

    const normalizedId = String(imageId);

    // Nie pobieramy zdjęcia, które już znajduje się w cache.
    if (cacheState.cachedIds.has(normalizedId)) {
      return false;
    }

    // Tombstone bezwarunkowo blokuje pobieranie zdjęcia.
    // Nie sprawdzamy już, czy zdjęcie było używane w CV
    // lub ustawione jako avatar.
    if (await isGalleryImageDeleted(normalizedId)) {
      return false;
    }

    const imageUrl = resolveImageUrl(imagePath);

    if (!imageUrl) {
      return false;
    }

    // Pobieramy plik jako Blob.
    const response = await api.get(imageUrl, {
      responseType: "blob",
    });

    // Axios zwraca odpowiedź, a właściwy Blob znajduje się w data.
    // Obsługujemy również przypadek, gdy interceptor zwraca sam Blob.
    const blob = response?.data ?? response;

    if (!(blob instanceof Blob)) {
      console.warn("Serwer nie zwrócił prawidłowego pliku:", imageId, blob);

      return false;
    }

    // Limit pojedynczego zdjęcia.
    if (blob.size > MAX_IMAGE_SIZE) {
      console.warn(`Zdjęcie ${imageId} przekracza limit 5 MB.`);

      return false;
    }

    // Ponownie sprawdzamy tombstone po pobraniu pliku.
    // Chroni to przed zapisem zdjęcia usuniętego
    // w trakcie trwania żądania HTTP.
    if (await isGalleryImageDeleted(normalizedId)) {
      return false;
    }

    // Sprawdzamy limit całego cache.
    if (cacheState.totalSize + blob.size > MAX_GALLERY_CACHE_SIZE) {
      console.warn(`Brak miejsca na zapis zdjęcia ${imageId} w cache galerii.`);

      return false;
    }

    // Rezerwujemy miejsce przed zapisem.
    // Dzięki temu równoległe pobieranie nie przekroczy limitu.
    cacheState.totalSize += blob.size;
    reservedSize = blob.size;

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
    }

    console.warn(
      `Nie udało się pobrać zdjęcia ${image.id ?? image._id}:`,
      error,
    );

    return false;
  }
};

// ============================================================
// CACHE BRAKUJĄCYCH ZDJĘĆ W TLE
// ============================================================

const cacheMissingGalleryImages = async (imagesList) => {
  if (!Array.isArray(imagesList) || imagesList.length === 0) {
    return;
  }

  // Jeżeli inny proces cache jest w trakcie wykonywania,
  // czekamy na jego zakończenie i dopiero wtedy obsługujemy
  // aktualną listę zdjęć.
  //
  // Dzięki temu nowe zdjęcia nie zostaną pominięte przez
  // wcześniej uruchomiony proces pobierania.

  if (galleryCachePromise) {
    await galleryCachePromise;
    return cacheMissingGalleryImages(imagesList);
  }

  galleryCachePromise = (async () => {
    try {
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
    }
  })();

  try {
    return await galleryCachePromise;
  } finally {
    galleryCachePromise = null;
  }
};

// ============================================================
// UPLOAD ZDJĘCIA
// ============================================================

export const handleFileUpload = async (file) => {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post("/images/upload", formData);

  // Backend zwraca:
  // {
  //   message: "Zdjęcie zapisane!",
  //   imageId: 34,
  //   url: "..."
  // }
  //
  // Axios przechowuje tę odpowiedź w response.data.

  const serverData = response?.data ?? response;

  if (
    !serverData ||
    serverData.imageId === null ||
    typeof serverData.imageId === "undefined" ||
    !serverData.url
  ) {
    throw new Error(
      "Backend nie zwrócił prawidłowych danych zapisanego zdjęcia.",
    );
  }

  return serverData;
};

// ============================================================
// POBRANIE ZDJĘĆ UŻYTKOWNIKA
// ============================================================

export const getUserImages = async (options = {}) => {
  try {
    const response = await api.get("/images/user-images");

    const imagesList = response?.data ?? response;

    if (Array.isArray(imagesList)) {
      // Zapisujemy metadane galerii.
      await cacheGalleryImages(imagesList);

      // Odczytujemy metadane po zapisie.
      // Dzięki temu nie zwracamy zdjęć, które zostały
      // oznaczone jako usunięte podczas pobierania listy.
      const cachedImages = await getCachedGalleryImages();

      // Niektóre zdjęcia mogą być pomijane przy pobieraniu Blobów.
      // Przykład: nowo dodane zdjęcie, którego oryginalny plik
      // mamy już bezpośrednio w pamięci przeglądarki.
      const skippedIds = new Set(
        (options.skipBlobIds || []).map((id) => String(id)),
      );

      const imagesToCache = imagesList.filter((image) => {
        const imageId = image.id ?? image._id;

        if (imageId === null || typeof imageId === "undefined") {
          return false;
        }

        return !skippedIds.has(String(imageId));
      });

      // Nie czekamy na pobranie wszystkich Blobów.
      // Zdjęcia będą uzupełniane w tle.
      void cacheMissingGalleryImages(imagesToCache);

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
// SPRAWDZANIE POWIĄZAŃ ZDJĘCIA PRZED USUNIĘCIEM
// ============================================================

export const getImageUsage = async (imageId) => {
  const response = await api.get(`/images/usage/${imageId}`);

  return response?.data ?? response;
};

// ============================================================
// USUWANIE ZDJĘCIA
// ============================================================

export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);