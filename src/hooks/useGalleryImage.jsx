import { useCallback, useEffect, useState } from "react";
import useOnlineStatus from "./useOnlineStatus";
import { getCachedGalleryBlob } from "../api/db";

function useGalleryImage(imageId, imagePath, options = {}) {
  const { fallbackOnError = false } = options;

  const isOnline = useOnlineStatus();

  const [cachedImage, setCachedImage] = useState(null);
  const [fallbackTarget, setFallbackTarget] = useState(null);

  useEffect(() => {
    if (isOnline) {
      setFallbackTarget(null);
    }
  }, [isOnline]);

  // ============================================================
  // CZY NALEŻY POBRAĆ BLOB Z INDEXEDDB?
  // ============================================================

  const shouldLoadCachedImage =
    imageId != null &&
    (!isOnline ||
      (fallbackOnError &&
        fallbackTarget?.imageId === imageId &&
        fallbackTarget?.imagePath === imagePath));

  // ============================================================
  // POBRANIE BLOB Z INDEXEDDB
  // ============================================================

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    setCachedImage(null);

    if (!shouldLoadCachedImage) {
      return undefined;
    }

    const loadImage = async () => {
      try {
        const blob = await getCachedGalleryBlob(imageId);

        if (!active || !blob) return;

        objectUrl = URL.createObjectURL(blob);

        setCachedImage({
          imageId,
          imagePath,
          url: objectUrl,
        });
      } catch (error) {
        console.error(
          `Nie udało się pobrać zdjęcia ${imageId} z IndexedDB:`,
          error,
        );
      }
    };

    void loadImage();

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [imageId, imagePath, shouldLoadCachedImage]);

  // ============================================================
  // AWARYJNE PRZEŁĄCZENIE NA BLOB
  // ============================================================

  const handleImageError = useCallback(() => {
    if (!fallbackOnError || imageId == null) {
      return;
    }

    // Jeśli lokalny Blob jest już używany, nie ponawiamy próby.
    if (
      cachedImage?.imageId === imageId &&
      cachedImage?.imagePath === imagePath
    ) {
      return;
    }

    setFallbackTarget({
      imageId,
      imagePath,
    });
  }, [fallbackOnError, imageId, imagePath, cachedImage]);

  // ============================================================
  // WYBÓR ŹRÓDŁA ZDJĘCIA
  // ============================================================

  const cachedImageMatches =
    cachedImage !== null &&
    cachedImage.imageId === imageId &&
    cachedImage.imagePath === imagePath;

  const imageSrc = cachedImageMatches ? cachedImage.url : imagePath || "";

  return {
    imageSrc,
    handleImageError,
  };
}

export default useGalleryImage;
