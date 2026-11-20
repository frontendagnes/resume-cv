import { useEffect, useRef } from "react";
import { getUserImages } from "../api/imageFunctions";

function useGalleryPrefetch({ isAuthCheckFinished, userId, isOnline }) {
  // Zapamiętujemy użytkowników, dla których uruchomiliśmy
  // pobieranie galerii.
  const galleryPrefetchRef = useRef(null);

  useEffect(() => {
    if (!isAuthCheckFinished || !userId || !isOnline) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    const normalizedUserId = String(userId);

    // Nie uruchamiamy ponownie tego samego pobierania
    // dla tego samego użytkownika.
    if (galleryPrefetchRef.current === normalizedUserId) {
      return;
    }

    galleryPrefetchRef.current = normalizedUserId;

    const prefetchGallery = async () => {
      try {
        console.log(
          "🖼️ Rozpoczynam automatyczne przygotowanie galerii offline...",
        );

        await getUserImages();

        console.log(
          "✅ Metadane galerii pobrane. Zdjęcia są uzupełniane w tle.",
        );
      } catch (error) {
        console.warn("Nie udało się przygotować galerii offline:", error);

        // Pozwalamy ponowić próbę przy kolejnym uruchomieniu efektu,
        // np. po zmianie połączenia.
        galleryPrefetchRef.current = null;
      }
    };

    prefetchGallery();
  }, [isAuthCheckFinished, userId, isOnline]);
}

export default useGalleryPrefetch;
