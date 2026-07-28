// src/api/imageFunctions.js
import api from "../api/api";
import { cacheGalleryImages, getCachedGalleryImages } from "./db";

export const handleFileUpload = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return api.post("/images/upload", formData);
};

// POBRANIE ZDJĘĆ UŻYTKOWNIKA (Uniwersalne dla webp, png, jpg, svg itd.)
export const getUserImages = async () => {
  try {
    const data = await api.get("/images/user-images");
    const imagesList = data.data || data;

    // 1. ONLINE: Zapisujemy listę obiektów ze ścieżkami w IndexedDB
    await cacheGalleryImages(imagesList);

    // 2. ONLINE PRE-FETCH: Wymuszamy pobranie dowolnych plików graficznych w tle
    if (Array.isArray(imagesList)) {
      imagesList.forEach((img) => {
        const imageUrl = img.url || img.path;
        if (imageUrl) {
          const prefetchImg = new Image();
          prefetchImg.src = imageUrl; // Zapisze w cache każdy format (png, webp, jpg, svg)
        }
      });
    }

    return imagesList;
  } catch (error) {
    console.warn(
      "Błąd pobierania galerii z serwera. Ładuję zdjęcia z IndexedDB...",
      error,
    );

    // OFFLINE FALLBACK: Zwracamy zapisane obiekty z IndexedDB
    const cachedImages = await getCachedGalleryImages();

    if (cachedImages && cachedImages.length > 0) {
      return cachedImages;
    }

    throw error;
  }
};

export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);

// // src/api/imageFunctions.jsx

// import api from "../api/api";

// // 1. WGRANIE ZDJĘCIA (Automatyczna obsługa FormData przez api.js)
// export const handleFileUpload = (file) => {
//   const formData = new FormData();
//   formData.append("image", file);

//   return api.post("/images/upload", formData);
// };

// // 2. POBRANIE ZDJĘĆ UŻYTKOWNIKA
// export const getUserImages = () => api.get("/images/user-images");

// // 3. USUNIĘCIE ZDJĘCIA
// export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);
