import { useState, useEffect, useCallback } from "react";

import {
  deleteImage,
  getUserImages,
  handleFileUpload,
} from "../api/imageFunctions";

import { getCachedGalleryBlob } from "../api/db";

import { useStateValue } from "../state/StateProvider";

import {
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
  SET_IMAGES,
  ADD_IMAGE,
  REMOVE_IMAGE,
} from "../state/actionTypes";

import useOnlineStatus from "./useOnlineStatus";

function useImage() {
  const [{ images }, dispatch] = useStateValue();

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
      if (navigator.onLine && !String(imageId).startsWith("img_temp_")) {
        await deleteImage(imageId);
      }

      dispatch({
        type: REMOVE_IMAGE,
        imageId: imageId,
      });
    } catch (err) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się usunąć zdjęcia.",
      });
    }

    dispatch({ type: CLOSE_DIALOG });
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
