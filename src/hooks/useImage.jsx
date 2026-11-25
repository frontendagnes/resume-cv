import { useCallback, useEffect, useState } from "react";

import {
  cacheGalleryBlob,
  cacheGalleryImages,
  deleteGalleryImageMetadata,
  getCachedGalleryBlob,
  getCachedGalleryImages,
} from "../api/db";

import {
  deleteImage,
  getImageUsage,
  getUserImages,
  handleFileUpload,
} from "../api/imageFunctions";

import {
  ALERT_ERROR,
  CLOSE_DIALOG,
  DELETE_DIALOG,
  REMOVE_IMAGE,
  SET_IMAGES,
  SET_PREFERENCES,
  UPDATE_AVATAR,
} from "../state/actionTypes";

import { useStateValue } from "../state/StateProvider";

import useOnlineStatus from "./useOnlineStatus";

// ============================================================
// POMOCNICZE: NORMALIZACJA ID
// ============================================================

const normalizeId = (id) => {
  if (id === null || typeof id === "undefined" || id === "") {
    return null;
  }

  return String(id);
};

// ============================================================
// POMOCNICZE: ODCZYT PREFERENCJI Z LOCALSTORAGE
// ============================================================

const getCachedPreferences = () => {
  try {
    if (typeof localStorage === "undefined") {
      return null;
    }

    const cached = localStorage.getItem("cached_preferences");

    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error("Błąd odczytu zapisanych preferencji:", error);

    return null;
  }
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE DOMYŚLNEGO ZDJĘCIA
// ============================================================

const isDefaultImage = (imageId, preferences) => {
  const normalizedId = normalizeId(imageId);

  if (!normalizedId) {
    return false;
  }

  const cachedPreferences = getCachedPreferences();

  const defaultImageId =
    preferences?.defaultImageId ??
    preferences?.default_image_id ??
    cachedPreferences?.default_image_id ??
    cachedPreferences?.defaultImageId ??
    null;

  return normalizeId(defaultImageId) === normalizedId;
};

// ============================================================
// POMOCNICZE: CZYSZCZENIE DOMYŚLNEGO ZDJĘCIA
// ============================================================

const clearCachedDefaultImage = (preferences) => {
  const cachedPreferences = getCachedPreferences();

  const updatedPreferences = {
    ...(cachedPreferences || {}),
    default_image_id: null,
    default_image_url: null,
  };

  try {
    localStorage.setItem(
      "cached_preferences",
      JSON.stringify(updatedPreferences),
    );
  } catch (error) {
    console.error("Nie udało się zaktualizować lokalnych preferencji:", error);
  }

  // Reducer oczekuje danych w formacie snake_case.
  // Zachowujemy pozostałe preferencje użytkownika.
  const payload = {
    ...updatedPreferences,
    default_image_id: null,
    default_image_url: null,
  };

  // Gdy nie było danych w localStorage,
  // uzupełniamy je na podstawie aktualnego stanu aplikacji.
  if (!cachedPreferences && preferences) {
    payload.default_personal_id = preferences.defaultPersonalId ?? null;

    payload.first_name = preferences.firstName || "";
    payload.last_name = preferences.lastName || "";
    payload.email = preferences.userEmail || "";
    payload.phone = preferences.phone || "";
    payload.city = preferences.city || "";
  }

  return payload;
};

// ============================================================
// POMOCNICZE: TREŚĆ OSTRZEŻENIA PRZED USUNIĘCIEM
// ============================================================

const buildDeleteWarning = (usage) => {
  const messages = ["Czy na pewno chcesz usunąć to zdjęcie?"];

  if (usage?.isAvatar) {
    messages.push(
      "Zdjęcie jest aktualnym avatarem. Po usunięciu avatar zostanie wyczyszczony.",
    );
  }

  if (usage?.isDefault) {
    messages.push(
      "Zdjęcie jest ustawione jako domyślne. To ustawienie zostanie wyczyszczone.",
    );
  }

  const affectedCVs = Array.isArray(usage?.cvs) ? usage.cvs : [];

  if (affectedCVs.length > 0) {
    const cvTitles = affectedCVs.map((cv) => `- ${cv.title || `CV ${cv.id}`}`);

    messages.push(
      `Zdjęcie jest używane w ${affectedCVs.length} ${
        affectedCVs.length === 1 ? "CV" : "CV"
      }. Po usunięciu zostanie odłączone od następujących dokumentów:\n${cvTitles.join("\n")}`,
    );
  }

  messages.push("Tej operacji nie można cofnąć.");

  return messages.join("\n\n");
};

// ============================================================
// HOOK useImage
// ============================================================

function useImage() {
  const [{ images, preferences, user }, dispatch] = useStateValue();

  const [preview, setPreview] = useState(null);
  const [rawFile, setRawFile] = useState(null);

  const [uploadLoading, setUploadLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);
  // Lokalne adresy Blobów, używane wyłącznie do wyświetlania zdjęć.
  const [localImageUrls, setLocalImageUrls] = useState({});

  // Zmiana tej wartości wymusza ponowne odczytanie Blobów z IndexedDB.
  const [galleryCacheVersion, setGalleryCacheVersion] = useState(0);

  const isOnline = useOnlineStatus();

  // ==========================================================
  // POBIERANIE ZDJĘĆ Z GALERII
  // ==========================================================

  const loadImages = useCallback(async () => {
    setListLoading(true);

    try {
      const data = await getUserImages();

      const imagesList = Array.isArray(data) ? data : data ? [data] : [];

      dispatch({
        type: SET_IMAGES,
        images: imagesList,
      });
    } catch (err) {
      console.error("Błąd pobierania zdjęć:", err);

      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się pobrać zdjęć.",
      });
    } finally {
      setListLoading(false);
    }
  }, [dispatch]);

  // ==========================================================
  // AUTOMATYCZNE POBIERANIE GALERII
  // ==========================================================

  useEffect(() => {
    if (images.length === 0) {
      loadImages();
    }
  }, [loadImages, images.length]);

  // ==========================================================
  // NASŁUCHIWANIE NA AKTUALIZACJĘ CACHE GALERII
  // ==========================================================

  useEffect(() => {
    const handleGalleryCacheUpdated = () => {
      setGalleryCacheVersion((prev) => prev + 1);
    };

    window.addEventListener("gallery-cache-updated", handleGalleryCacheUpdated);

    return () => {
      window.removeEventListener(
        "gallery-cache-updated",
        handleGalleryCacheUpdated,
      );
    };
  }, []);

  // ==========================================================
  // ODTWARZANIE ZDJĘĆ Z BLOBÓW W INDEXEDDB
  // ==========================================================

  useEffect(() => {
    let cancelled = false;

    const createdUrls = [];

    const loadLocalImageUrls = async () => {
      try {
        const entries = await Promise.all(
          images.map(async (image) => {
            if (!image.id) return null;

            // Nowo dodane zdjęcia mogą już mieć lokalny podgląd.
            if (image.previewUrl) {
              return [String(image.id), image.previewUrl];
            }

            try {
              const blob = await getCachedGalleryBlob(image.id);

              if (!blob) return null;

              const objectUrl = URL.createObjectURL(blob);

              createdUrls.push(objectUrl);

              return [String(image.id), objectUrl];
            } catch (error) {
              console.warn(
                `Nie udało się odczytać zdjęcia ${image.id} z IndexedDB:`,
                error,
              );

              return null;
            }
          }),
        );

        if (cancelled) {
          createdUrls.forEach((url) => URL.revokeObjectURL(url));

          return;
        }

        const urlsMap = {};

        entries.forEach((entry) => {
          if (entry) {
            urlsMap[entry[0]] = entry[1];
          }
        });

        setLocalImageUrls(urlsMap);
      } catch (error) {
        console.error("Błąd odtwarzania zdjęć z IndexedDB:", error);
      }
    };

    loadLocalImageUrls();

    // Zwalniamy adresy Blobów przy zmianie galerii,
    // aktualizacji cache lub odmontowaniu komponentu.
    return () => {
      cancelled = true;

      createdUrls.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [images, galleryCacheVersion]);

  // ==========================================================
  // ZDJĘCIA PRZYGOTOWANE DO WYŚWIETLENIA
  // ==========================================================

  const displayImages = images.map((image) => ({
    ...image,
    localImageUrl: localImageUrls[String(image.id)] || image.previewUrl || null,
  }));

  // ==========================================================
  // WYBÓR PLIKU DO UPLOADU
  // ==========================================================

  const handleImageChange = (e) => {
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie można wgrać zdjęcia w trybie offline. Spróbuj ponownie po przywróceniu połączenia.",
      });

      return;
    }

    const file = e.target.files ? e.target.files[0] : e;

    if (file) {
      setRawFile(file);

      const reader = new FileReader();

      reader.onloadend = () => {
        setPreview(reader.result);
      };

      reader.readAsDataURL(file);
    }
  };

  // ==========================================================
  // POMOCNICZE: ODŚWIEŻENIE GALERII PO UPLOADZIE
  // ==========================================================

  const refreshGalleryAfterUpload = async (newImage, originalFile) => {
    const uploadedId = normalizeId(newImage.id);

    let refreshedImages = [];

    try {
      // Pobieramy aktualne metadane z backendu.
      // Pomijamy pobieranie Bloba tego zdjęcia, ponieważ
      // posiadamy już oryginalny plik w originalFile.
      refreshedImages = await getUserImages({
        skipBlobIds: [newImage.id],
      });
    } catch (error) {
      console.warn(
        "Nie udało się odświeżyć galerii po uploadzie. Używam danych lokalnych.",
        error,
      );

      refreshedImages = await getCachedGalleryImages();
    }

    if (!Array.isArray(refreshedImages)) {
      refreshedImages = [];
    }

    // Sprawdzamy, czy nowe zdjęcie znajduje się już
    // w odświeżonej galerii.
    const uploadedImageExists = refreshedImages.some(
      (image) => normalizeId(image.id ?? image._id) === uploadedId,
    );

    if (!uploadedImageExists) {
      // Nie zapisujemy Data URL do metadanych IndexedDB.
      // Sam plik zostanie zapisany osobno jako Blob.
      const metadataImage = {
        ...newImage,
      };

      delete metadataImage.previewUrl;

      const mergedImages = [
        metadataImage,
        ...refreshedImages.filter(
          (image) => normalizeId(image.id ?? image._id) !== uploadedId,
        ),
      ];

      const saved = await cacheGalleryImages(mergedImages);

      if (saved) {
        const cachedImages = await getCachedGalleryImages();

        refreshedImages = cachedImages.length ? cachedImages : mergedImages;
      } else {
        refreshedImages = mergedImages;
      }
    }

    // Zapisujemy oryginalny plik bezpośrednio jako Blob.
    // Nie musimy ponownie pobierać go z serwera.
    try {
      const blobSaved = await cacheGalleryBlob(
        newImage.id,
        new Blob([originalFile], { type: originalFile.type }),
      );

      if (!blobSaved) {
        console.warn(
          "Zdjęcie zostało dodane na serwerze, ale nie udało się zapisać jego Bloba w IndexedDB:",
          newImage.id,
        );
      }
    } catch (error) {
      console.warn("Błąd zapisu Bloba nowego zdjęcia:", error);
    }

    // Dodajemy podgląd tylko w pamięci aplikacji.
    // Nie zapisujemy dużego Data URL do metadanych IndexedDB.
    const visibleImages = refreshedImages.map((image) => {
      if (normalizeId(image.id ?? image._id) === uploadedId) {
        return {
          ...image,
          previewUrl: newImage.previewUrl,
        };
      }

      return image;
    });

    dispatch({
      type: SET_IMAGES,
      images: visibleImages,
    });

    // Wymuszamy ponowne odczytanie Blobów.
    setGalleryCacheVersion((prev) => prev + 1);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("gallery-cache-updated"));
    }
  };

  // ==========================================================
  // ZAPIS ZDJĘCIA
  // ==========================================================
  // ==========================================================
  // ZAPIS ZDJĘCIA
  // ==========================================================

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (!rawFile) {
      dispatch({
        type: ALERT_ERROR,
        item: "Wybierz zdjęcie przed rozpoczęciem uploadu.",
      });

      return null;
    }

    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie można wgrać zdjęcia w trybie offline. Spróbuj ponownie po przywróceniu połączenia.",
      });

      return null;
    }

    setUploadLoading(true);

    let uploadSucceeded = false;

    try {
      // --------------------------------------------------------
      // 1. UPLOAD DO CLOUDINARY I ZAPIS W BACKENDZIE
      // --------------------------------------------------------

      const serverData = await handleFileUpload(rawFile);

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

      uploadSucceeded = true;

      const newImage = {
        id: serverData.imageId,
        image_path: serverData.url,
        previewUrl: preview,
        uploaded_at: new Date().toISOString(),
        isPendingSync: false,
      };

      // --------------------------------------------------------
      // 2. AKTUALIZACJA GALERII I CACHE
      // --------------------------------------------------------

      try {
        await refreshGalleryAfterUpload(newImage, rawFile);
      } catch (cacheError) {
        // Upload na serwerze już się powiódł.
        // Błąd lokalnego cache nie może powodować ponownego
        // przesyłania tego samego zdjęcia.

        console.warn(
          "Zdjęcie zapisano na serwerze, ale wystąpił problem z aktualizacją lokalnej galerii:",
          cacheError,
        );

        // Dodajemy zapisane zdjęcie do stanu aplikacji,
        // aby użytkownik od razu je zobaczył.
        dispatch({
          type: SET_IMAGES,
          images: [
            newImage,
            ...images.filter(
              (image) => normalizeId(image.id) !== normalizeId(newImage.id),
            ),
          ],
        });

        // Ponawiamy pobranie galerii bez blokowania uploadu.
        void loadImages();
      }

      return newImage;
    } catch (err) {
      console.error("Błąd uploadu zdjęcia:", err);

      dispatch({
        type: ALERT_ERROR,
        item: err.message || "Nie udało się wgrać zdjęcia.",
      });

      // Nie kasujemy rawFile ani preview.
      // Użytkownik może ponowić upload bez wybierania pliku ponownie.

      return null;
    } finally {
      setUploadLoading(false);

      // Czyścimy dane dopiero po rzeczywistym zapisaniu zdjęcia.
      if (uploadSucceeded) {
        setRawFile(null);
        setPreview(null);
      }
    }
  };
  // ==========================================================
  // POTWIERDZENIE USUWANIA
  // ==========================================================

  const handleConfirmDelete = async (imageId) => {
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie można usuwać zdjęć w trybie offline. Spróbuj ponownie, gdy będziesz online.",
      });

      return;
    }

    try {
      const normalizedId = normalizeId(imageId);

      if (!normalizedId) {
        throw new Error("Nieprawidłowe ID zdjęcia.");
      }

      const image = images.find(
        (item) => normalizeId(item.id) === normalizedId,
      );

      if (!image) {
        throw new Error("Nie znaleziono zdjęcia w galerii.");
      }

      const isTemporary = normalizedId.startsWith("img_temp_");

      // Zdjęcie tymczasowe nie istnieje na serwerze,
      // dlatego nie ma potrzeby pobierania informacji o użyciu.
      let usage = null;

      if (!isTemporary) {
        usage = await getImageUsage(normalizedId);
      }

      dispatch({
        type: DELETE_DIALOG,
        title: "zdjęcia",
        item: "zdjęcie",
        content: usage
          ? buildDeleteWarning(usage)
          : "Czy na pewno chcesz usunąć to lokalne zdjęcie?",
        actions: () => handleDelete(normalizedId),
      });
    } catch (error) {
      console.error("Nie udało się sprawdzić użycia zdjęcia:", error);

      dispatch({
        type: ALERT_ERROR,
        item:
          error.message || "Nie udało się sprawdzić, czy zdjęcie jest używane.",
      });
    }
  };

  // ==========================================================
  // USUWANIE ZDJĘCIA
  // ==========================================================

  const handleDelete = async (imageId) => {
    try {
      const normalizedId = normalizeId(imageId);

      if (!normalizedId) {
        throw new Error("Nieprawidłowe ID zdjęcia.");
      }

      const image = images.find(
        (item) => normalizeId(item.id) === normalizedId,
      );

      if (!image) {
        throw new Error("Nie znaleziono zdjęcia w galerii.");
      }
      setDeletingImageId(normalizedId);
      const isTemporary = normalizedId.startsWith("img_temp_");

      const wasDefaultLocally = isDefaultImage(normalizedId, preferences);

      const wasAvatarLocally =
        Boolean(user?.avatarUrl) && user.avatarUrl === image.image_path;

      let deleteResult = null;

      // --------------------------------------------------------
      // 1. USUNIĘCIE ZDJĘCIA Z SERWERA
      // --------------------------------------------------------

      if (!isTemporary) {
        const response = await deleteImage(normalizedId);

        deleteResult = response?.data ?? response;
      }

      // Backend w ramach jednej transakcji:
      // - usuwa zdjęcie z tabeli images,
      // - czyści default_image_id, jeśli wskazywał to zdjęcie,
      // - czyści avatar_url, jeśli wskazywał to zdjęcie,
      // - odłącza zdjęcie od CV przez ON DELETE SET NULL.

      const wasDefault = Boolean(deleteResult?.wasDefault) || wasDefaultLocally;

      const wasAvatar = Boolean(deleteResult?.wasAvatar) || wasAvatarLocally;

      // --------------------------------------------------------
      // 2. AKTUALIZACJA LOKALNYCH PREFERENCJI
      // --------------------------------------------------------

      if (wasDefault) {
        const updatedPreferences = clearCachedDefaultImage(preferences);

        dispatch({
          type: SET_PREFERENCES,
          payload: updatedPreferences,
        });
      }

      // --------------------------------------------------------
      // 3. AKTUALIZACJA AVATARA W STANIE APLIKACJI
      // --------------------------------------------------------

      if (wasAvatar) {
        dispatch({
          type: UPDATE_AVATAR,
          payload: null,
        });
      }

      // --------------------------------------------------------
      // 4. USUNIĘCIE METADANYCH I BLOBA Z INDEXEDDB
      // --------------------------------------------------------

      // Usuwamy Blob bez względu na to, czy wcześniej
      // zdjęcie było używane przez CV lub jako avatar.
      // Backend odłącza zdjęcie od CV, a avatar i preferencje
      // są czyszczone w transakcji usuwania.

      const metadataDeleted = await deleteGalleryImageMetadata(normalizedId);

      if (metadataDeleted === false) {
        // Usunięcie na serwerze już się powiodło.
        // Nie zgłaszamy więc błędu całej operacji,
        // ale odnotowujemy problem z lokalnym cache.
        console.warn(
          "Zdjęcie usunięto z serwera, ale nie udało się w pełni wyczyścić lokalnego cache:",
          normalizedId,
        );
      }

      // --------------------------------------------------------
      // 5. USUNIĘCIE ZDJĘCIA ZE STANU GALERII
      // --------------------------------------------------------

      dispatch({
        type: REMOVE_IMAGE,
        imageId: image.id,
      });

      // --------------------------------------------------------
      // 6. ODŚWIEŻENIE GALERII Z SERWERA
      // --------------------------------------------------------

      try {
        const refreshedImages = await getUserImages();

        const imagesList = Array.isArray(refreshedImages)
          ? refreshedImages
          : refreshedImages
            ? [refreshedImages]
            : [];

        dispatch({
          type: SET_IMAGES,
          images: imagesList,
        });
      } catch (refreshError) {
        // Usunięcie z serwera i lokalnych metadanych
        // już się powiodło. Nie traktujemy samego błędu
        // odświeżenia jako nieudanego usunięcia.
        console.warn(
          "Nie udało się odświeżyć galerii po usunięciu zdjęcia:",
          refreshError,
        );
      }

      // Wymuszamy ponowne odczytanie Blobów.
      setGalleryCacheVersion((prev) => prev + 1);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("gallery-cache-updated"));
      }
    } catch (err) {
      console.error("Błąd usuwania zdjęcia:", err);

      dispatch({
        type: ALERT_ERROR,
        item: `Nie udało się usunąć zdjęcia. ${err.message || ""}`,
      });
    } finally {
      setDeletingImageId(null);
      dispatch({
        type: CLOSE_DIALOG,
      });
    }
  };

  // ==========================================================
  // CZYSZCZENIE PODGLĄDU
  // ==========================================================

  const clearPreview = () => {
    setPreview(null);
    setRawFile(null);
  };

  // ==========================================================
  // ZWRACANE DANE I FUNKCJE
  // ==========================================================

  return {
    loadImages,
    images: displayImages,
    preview,
    clearPreview,
    setPreview,
    uploadLoading,
    listLoading,
    deletingImageId,
    handleImageChange,
    handleSubmit,
    handleConfirmDelete,
    setRawFile,
  };
}

export default useImage;
