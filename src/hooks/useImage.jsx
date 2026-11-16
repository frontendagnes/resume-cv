//useImage.jsx

import { useCallback, useEffect, useState } from "react";

import api from "../api/api";

import { getCachedGalleryBlob, deleteGalleryImageMetadata } from "../api/db";

import {
  deleteImage,
  getUserImages,
  handleFileUpload,
} from "../api/imageFunctions";

import {
  ADD_IMAGE,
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
// HOOK useImage
// ============================================================

function useImage() {
  const [{ images, preferences, user }, dispatch] = useStateValue();

  const [preview, setPreview] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  // Lokalne adresy Blobów, używane wyłącznie do wyświetlania zdjęć.
  const [localImageUrls, setLocalImageUrls] = useState({});

  // Zmiana tej wartości wymusza ponowne odczytanie Blobów z IndexedDB.
  const [galleryCacheVersion, setGalleryCacheVersion] = useState(0);

  const isOnline = useOnlineStatus();

  // ============================================================
  // POBIERANIE ZDJĘĆ Z GALERII
  // ============================================================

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

  // ============================================================
  // AUTOMATYCZNE POBIERANIE GALERII
  // ============================================================

  useEffect(() => {
    if (images.length === 0) {
      loadImages();
    }
  }, [loadImages, images.length]);

  // ============================================================
  // NASŁUCHIWANIE NA AKTUALIZACJĘ CACHE GALERII
  // ============================================================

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

  // ============================================================
  // ODTWARZANIE ZDJĘĆ Z BLOBÓW W INDEXEDDB
  // ============================================================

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

  // ============================================================
  // ZDJĘCIA PRZYGOTOWANE DO WYŚWIETLENIA
  // ============================================================

  const displayImages = images.map((image) => ({
    ...image,
    localImageUrl: localImageUrls[String(image.id)] || image.previewUrl || null,
  }));

  // ============================================================
  // WYBÓR PLIKU DO UPLOADU
  // ============================================================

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

      reader.onloadend = () => setPreview(reader.result);

      reader.readAsDataURL(file);
    }
  };

  // ============================================================
  // ZAPIS ZDJĘCIA
  // ============================================================

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!rawFile && !preview) return null;

    setUploadLoading(true);

    try {
      let serverData = null;

      // Próba wysłania pliku na backend, jeśli jest sieć.
      if (navigator.onLine && rawFile) {
        serverData = await handleFileUpload(rawFile);
      }

      // Budujemy obiekt zdjęcia kompatybilny z online i offline.
      const newImage = {
        id: serverData?.imageId || `img_temp_${Date.now()}`,
        image_path: serverData?.url || preview,
        previewUrl: preview,
        uploaded_at: new Date().toISOString(),
        isPendingSync: !serverData,
      };

      dispatch({
        type: ADD_IMAGE,
        image: newImage,
      });

      return newImage;
    } catch (err) {
      // Zachowujemy lokalny podgląd, jeśli upload się nie powiedzie.
      if (preview) {
        const fallbackImage = {
          id: `img_temp_${Date.now()}`,
          image_path: preview,
          previewUrl: preview,
          uploaded_at: new Date().toISOString(),
          isPendingSync: true,
        };

        return fallbackImage;
      }

      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się wgrać zdjęcia.",
      });
    } finally {
      setRawFile(null);
      setPreview(null);
      setUploadLoading(false);
    }
  };

  // ============================================================
  // POTWIERDZENIE USUWANIA
  // ============================================================

  const handleConfirmDelete = async (imageId) => {
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie można usuwać zdjęć w trybie offline. Spróbuj ponownie, gdy będziesz online.",
      });

      return;
    }

    dispatch({
      type: DELETE_DIALOG,
      title: "zdjęcia",
      item: "zdjęcie",
      actions: () => handleDelete(imageId),
    });
  };

  // ============================================================
  // USUWANIE ZDJĘCIA
  // ============================================================

  const handleDelete = async (imageId) => {
    try {
      console.log("USUWANE ZDJĘCIE ID:", imageId);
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

      const isDefault = isDefaultImage(normalizedId, preferences);

      const isAvatar = user?.avatarUrl && user.avatarUrl === image.image_path;

      // --------------------------------------------------------
      // 1. USUNIĘCIE ZDJĘCIA Z SERWERA
      // --------------------------------------------------------
      console.log("USUWANE ZDJĘCIE:", image);
      console.log("PRZEKAZYWANE ID:", image.id, image._id);
      if (!isTemporary) {
        await deleteImage(normalizedId);
      }

      // --------------------------------------------------------
      // 2. WYCZYSZCZENIE DOMYŚLNEGO ZDJĘCIA
      // --------------------------------------------------------

      if (isDefault) {
        // Backendowa funkcja removeDefault ustawia
        // default_image_id na NULL i nie zmienia innych preferencji.
        await api.delete("/preferences/image");

        const updatedPreferences = clearCachedDefaultImage(preferences);

        dispatch({
          type: SET_PREFERENCES,
          payload: updatedPreferences,
        });
      }

      // --------------------------------------------------------
      // 3. AKTUALIZACJA AVATARA W STANIE APLIKACJI
      // --------------------------------------------------------

      if (isAvatar || isDefault) {
        dispatch({
          type: UPDATE_AVATAR,
          payload: null,
        });
      }

      // --------------------------------------------------------
      // 4. USUNIĘCIE METADANYCH I EWENTUALNE CZYSZCZENIE BLOBA
      // --------------------------------------------------------

      // Funkcja sama sprawdzi:
      // - czy zdjęcie jest używane w CV,
      // - czy jest nadal domyślnym zdjęciem,
      // - czy istnieją inne referencje.
      //
      // Blob zostanie zachowany, jeżeli korzysta z niego CV.
      await deleteGalleryImageMetadata(normalizedId);

      // --------------------------------------------------------
      // 5. USUNIĘCIE ZDJĘCIA ZE STANU GALERII
      // --------------------------------------------------------

      dispatch({
        type: REMOVE_IMAGE,
        imageId: imageId,
      });

      // Wymuszamy ponowne odczytanie Blobów.
      setGalleryCacheVersion((prev) => prev + 1);
    } catch (err) {
      console.error("Błąd usuwania zdjęcia:", err);

      dispatch({
        type: ALERT_ERROR,
        item: `Nie udało się usunąć zdjęcia. ${err.message || ""}`,
      });
    } finally {
      dispatch({ type: CLOSE_DIALOG });
    }
  };

  // ============================================================
  // CZYSZCZENIE PODGLĄDU
  // ============================================================

  const clearPreview = () => {
    setPreview(null);
    setRawFile(null);
  };

  // ============================================================
  // ZWRACANE DANE I FUNKCJE
  // ============================================================

  return {
    loadImages,
    images: displayImages,
    preview,
    clearPreview,
    setPreview,
    uploadLoading,
    listLoading,
    handleImageChange,
    handleSubmit,
    handleConfirmDelete,
    setRawFile,
  };
}

export default useImage;

// import { useCallback, useEffect, useState } from "react";
// import { getCachedGalleryBlob } from "../api/db";
// import {
//   deleteImage,
//   getUserImages,
//   handleFileUpload,
// } from "../api/imageFunctions";
// import {
//   ADD_IMAGE,
//   ALERT_ERROR,
//   CLOSE_DIALOG,
//   DELETE_DIALOG,
//   REMOVE_IMAGE,
//   SET_IMAGES,
// } from "../state/actionTypes";
// import { useStateValue } from "../state/StateProvider";

// import useOnlineStatus from "./useOnlineStatus";

// function useImage() {
//   const [{ images }, dispatch] = useStateValue();

//   const [preview, setPreview] = useState(null);
//   const [rawFile, setRawFile] = useState(null);
//   const [uploadLoading, setUploadLoading] = useState(false);
//   const [listLoading, setListLoading] = useState(false);

//   // Lokalne adresy Blobów, używane wyłącznie do wyświetlania zdjęć.
//   const [localImageUrls, setLocalImageUrls] = useState({});

//   // Zmiana tej wartości wymusza ponowne odczytanie Blobów z IndexedDB.
//   const [galleryCacheVersion, setGalleryCacheVersion] = useState(0);

//   const isOnline = useOnlineStatus();

//   // ============================================================
//   // POBIERANIE ZDJĘĆ Z GALERII
//   // ============================================================

//   const loadImages = useCallback(async () => {
//     setListLoading(true);

//     try {
//       const data = await getUserImages();

//       const imagesList = Array.isArray(data) ? data : data ? [data] : [];

//       dispatch({
//         type: SET_IMAGES,
//         images: imagesList,
//       });
//     } catch (err) {
//       console.error("Błąd pobierania zdjęć:", err);

//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie udało się pobrać zdjęć.",
//       });
//     } finally {
//       setListLoading(false);
//     }
//   }, [dispatch]);

//   // ============================================================
//   // AUTOMATYCZNE POBIERANIE GALERII
//   // ============================================================

//   useEffect(() => {
//     if (images.length === 0) {
//       loadImages();
//     }
//   }, [loadImages, images.length]);

//   // ============================================================
//   // NASŁUCHIWANIE NA AKTUALIZACJĘ CACHE GALERII
//   // ============================================================

//   useEffect(() => {
//     const handleGalleryCacheUpdated = () => {
//       setGalleryCacheVersion((prev) => prev + 1);
//     };

//     window.addEventListener("gallery-cache-updated", handleGalleryCacheUpdated);

//     return () => {
//       window.removeEventListener(
//         "gallery-cache-updated",
//         handleGalleryCacheUpdated,
//       );
//     };
//   }, []);

//   // ============================================================
//   // ODTWARZANIE ZDJĘĆ Z BLOBÓW W INDEXEDDB
//   // ============================================================

//   useEffect(() => {
//     let cancelled = false;

//     const createdUrls = [];

//     const loadLocalImageUrls = async () => {
//       try {
//         const entries = await Promise.all(
//           images.map(async (image) => {
//             if (!image.id) return null;

//             // Nowo dodane zdjęcia mogą już mieć lokalny podgląd.
//             if (image.previewUrl) {
//               return [String(image.id), image.previewUrl];
//             }

//             try {
//               const blob = await getCachedGalleryBlob(image.id);

//               if (!blob) return null;

//               const objectUrl = URL.createObjectURL(blob);

//               createdUrls.push(objectUrl);

//               return [String(image.id), objectUrl];
//             } catch (error) {
//               console.warn(
//                 `Nie udało się odczytać zdjęcia ${image.id} z IndexedDB:`,
//                 error,
//               );

//               return null;
//             }
//           }),
//         );

//         if (cancelled) {
//           createdUrls.forEach((url) => URL.revokeObjectURL(url));
//           return;
//         }

//         const urlsMap = {};

//         entries.forEach((entry) => {
//           if (entry) {
//             urlsMap[entry[0]] = entry[1];
//           }
//         });

//         setLocalImageUrls(urlsMap);
//       } catch (error) {
//         console.error("Błąd odtwarzania zdjęć z IndexedDB:", error);
//       }
//     };

//     loadLocalImageUrls();

//     // Zwalniamy adresy Blobów przy zmianie galerii,
//     // aktualizacji cache lub odmontowaniu komponentu.
//     return () => {
//       cancelled = true;

//       createdUrls.forEach((url) => {
//         URL.revokeObjectURL(url);
//       });
//     };
//   }, [images, galleryCacheVersion]);

//   // ============================================================
//   // ZDJĘCIA PRZYGOTOWANE DO WYŚWIETLENIA
//   // ============================================================

//   const displayImages = images.map((image) => ({
//     ...image,
//     localImageUrl: localImageUrls[String(image.id)] || image.previewUrl || null,
//   }));

//   // ============================================================
//   // WYBÓR PLIKU DO UPLOADU
//   // ============================================================

//   const handleImageChange = (e) => {
//     if (!isOnline) {
//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie można wgrać zdjęcia w trybie offline. Spróbuj ponownie po przywróceniu połączenia.",
//       });

//       return;
//     }

//     const file = e.target.files ? e.target.files[0] : e;

//     if (file) {
//       setRawFile(file);

//       const reader = new FileReader();

//       reader.onloadend = () => setPreview(reader.result);

//       reader.readAsDataURL(file);
//     }
//   };

//   // ============================================================
//   // ZAPIS ZDJĘCIA
//   // ============================================================

//   const handleSubmit = async (e) => {
//     if (e) e.preventDefault();

//     if (!rawFile && !preview) return null;

//     setUploadLoading(true);

//     try {
//       let serverData = null;

//       // Próba wysłania pliku na backend, jeśli jest sieć.
//       if (navigator.onLine && rawFile) {
//         serverData = await handleFileUpload(rawFile);
//       }

//       // Budujemy obiekt zdjęcia kompatybilny z online i offline.
//       const newImage = {
//         id: serverData?.imageId || `img_temp_${Date.now()}`,
//         image_path: serverData?.url || preview,
//         previewUrl: preview,
//         uploaded_at: new Date().toISOString(),
//         isPendingSync: !serverData,
//       };

//       dispatch({
//         type: ADD_IMAGE,
//         image: newImage,
//       });

//       return newImage;
//     } catch (err) {
//       // Zachowujemy lokalny podgląd, jeśli upload się nie powiedzie.
//       if (preview) {
//         const fallbackImage = {
//           id: `img_temp_${Date.now()}`,
//           image_path: preview,
//           previewUrl: preview,
//           uploaded_at: new Date().toISOString(),
//           isPendingSync: true,
//         };

//         return fallbackImage;
//       }

//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie udało się wgrać zdjęcia.",
//       });
//     } finally {
//       setRawFile(null);
//       setPreview(null);
//       setUploadLoading(false);
//     }
//   };

//   // ============================================================
//   // POTWIERDZENIE USUWANIA
//   // ============================================================

//   const handleConfirmDelete = async (imageId) => {
//     if (!isOnline) {
//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie można usuwać zdjęć w trybie offline. Spróbuj ponownie, gdy będziesz online.",
//       });

//       return;
//     }

//     dispatch({
//       type: DELETE_DIALOG,
//       title: "zdjęcia",
//       item: "zdjęcie",
//       actions: () => handleDelete(imageId),
//     });
//   };

//   // ============================================================
//   // USUWANIE ZDJĘCIA
//   // ============================================================

//   const handleDelete = async (imageId) => {
//     try {
//       if (navigator.onLine && !String(imageId).startsWith("img_temp_")) {
//         await deleteImage(imageId);
//       }

//       dispatch({
//         type: REMOVE_IMAGE,
//         imageId: imageId,
//       });
//     } catch (err) {
//       dispatch({
//         type: ALERT_ERROR,
//         item: `Nie udało się usunąć zdjęcia. ${err.message || ""}`,
//       });
//     }

//     dispatch({ type: CLOSE_DIALOG });
//   };

//   // ============================================================
//   // CZYSZCZENIE PODGLĄDU
//   // ============================================================

//   const clearPreview = () => {
//     setPreview(null);
//     setRawFile(null);
//   };

//   // ============================================================
//   // ZWRACANE DANE I FUNKCJE
//   // ============================================================

//   return {
//     loadImages,
//     images: displayImages,
//     preview,
//     clearPreview,
//     setPreview,
//     uploadLoading,
//     listLoading,
//     handleImageChange,
//     handleSubmit,
//     handleConfirmDelete,
//     setRawFile,
//   };
// }

// export default useImage;
