//App.jsx
//biome-ignore assist/source/organizeImports: imports are intentionally grouped by section
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import "animate.css";
import "./App.css";
import "./styles/variables.css";

import { fetchUserData } from "./api/authFunctions";
import { getUserImages } from "./api/imageFunctions";
import { fetchPreferences } from "./api/preferencesFunctions";

import { ALERT_ERROR, SET_PREFERENCES, SET_USER } from "./state/actionTypes";

import { Route, Routes, useNavigate } from "react-router-dom";

import { useRegisterSW } from "virtual:pwa-register/react";
import { routesConfig } from "../routes";
import { fetchPersonalData } from "./api/fetchFunctions";
import { useStateValue } from "./state/StateProvider";
import { renderLoader } from "./utility/renderLoader/renderLoader";
// CUSTOM HOOKS
import useOfflineSync from "./hooks/useOfflineSync";
import useSyncStatus from "./hooks/useSyncStatus";

// COMPONENTS
import AlertDialogSlide from "./components/AlertDialogSlide/AlertDialogSlide";
import OfflineBanner from "./components/OfflineBanner/OfflineBanner";
import Snackbar from "./components/Snackbar/Snackbar";

function App() {
  const [{ user }, dispatch] = useStateValue();

  const [isAuthCheckFinished, setIsAuthCheckFinished] = useState(false);

  const navigate = useNavigate();

  // Zapamiętujemy użytkowników, dla których uruchomiliśmy
  // pobieranie galerii w danym stanie połączenia.
  const galleryPrefetchRef = useRef(null);
  // Włączenie automatycznej synchronizacji.
  useOfflineSync();

  // Dostęp do statusu dla UI / Bannera.
  const { isOnline } = useSyncStatus();

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log("Service Worker zarejestrowany:", r);
    },
    onRegisterError(error) {
      console.error("Błąd rejestracji SW:", error);
    },
  });

  // ============================================================
  // AUTOLOGOWANIE Z OBSŁUGĄ TRYBU OFFLINE
  // ============================================================

  const handleAutoLogin = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsAuthCheckFinished(true);
      return;
    }

    try {
      const data = await fetchUserData(token);

      if (!data?.userId) {
        throw new Error("Pomyślna weryfikacja, ale brak danych użytkownika.");
      }

      const userData = {
        email: data.email,
        username: data.username,
        userId: data.userId,
        avatarUrl: data.avatarUrl,
      };

      localStorage.setItem("cached_user", JSON.stringify(userData));

      dispatch({
        type: SET_USER,
        ...userData,
      });

      try {
        const prefsData = await fetchPreferences();

        localStorage.setItem("cached_preferences", JSON.stringify(prefsData));

        dispatch({
          type: SET_PREFERENCES,
          payload: prefsData,
        });
      } catch (prefError) {
        console.error(
          "Nie udało się pobrać preferencji przy starcie:",
          prefError,
        );
      }
    } catch (error) {
      console.error("Błąd autologowania (sieć lub serwer):", error);

      const cachedUser = localStorage.getItem("cached_user");
      const cachedPrefs = localStorage.getItem("cached_preferences");

      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("cached_user");
        localStorage.removeItem("cached_preferences");

        dispatch({
          type: ALERT_ERROR,
          item: "Sesja wygasła. Proszę zalogować się ponownie.",
        });

        void navigate("/");
      } else if (cachedUser) {
        console.log("Ładuję dane użytkownika z cache offline...");

        dispatch({
          type: SET_USER,
          ...JSON.parse(cachedUser),
        });

        if (cachedPrefs) {
          dispatch({
            type: SET_PREFERENCES,
            payload: JSON.parse(cachedPrefs),
          });
        }
      }
    } finally {
      setIsAuthCheckFinished(true);
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    handleAutoLogin();
  }, [handleAutoLogin]);

  // ============================================================
  // AUTOMATYCZNE POBIERANIE GALERII W TLE
  // ============================================================

  useEffect(() => {
    if (!isAuthCheckFinished || !user?.userId || !isOnline) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    const userId = String(user.userId);

    // Nie uruchamiamy ponownie tego samego pobierania
    // dla tego samego użytkownika i stanu połączenia.
    if (galleryPrefetchRef.current === userId) {
      return;
    }

    galleryPrefetchRef.current = userId;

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

        // Pozwalamy ponowić próbę przy kolejnym uruchomieniu
        // efektu, np. po zmianie połączenia.
        galleryPrefetchRef.current = null;
      }
    };

    prefetchGallery();
  }, [isAuthCheckFinished, user?.userId, isOnline]);

  // ============================================================
  // POBIERANIE DANYCH PERSONALNYCH
  // ============================================================

  useEffect(() => {
    if (isAuthCheckFinished && user?.userId) {
      const token = localStorage.getItem("token");

      if (token) {
        fetchPersonalData(dispatch);
      }
    }
  }, [isAuthCheckFinished, user, dispatch]);

  // ============================================================
  // RENDER
  // ============================================================

  if (!isAuthCheckFinished) {
    return renderLoader();
  }

  return (
    <div className="app">
      {needRefresh && (
        <div
          className="pwa-update-toast"
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            padding: "15px",
            background: "#333",
            color: "#fff",
            borderRadius: "8px",
            zIndex: 9999,
          }}
        >
          <span>Dostępna jest nowa wersja aplikacji!</span>

          <button
            type="button"
            onClick={() => updateServiceWorker(true)}
            style={{ marginLeft: "10px" }}
          >
            Odśwież
          </button>
        </div>
      )}

      <Suspense fallback={renderLoader()}>
        <Routes>
          {Object.values(routesConfig).map((route) => (
            <Route
              key={route.path}
              path={route.path}
              index={route.index}
              element={route.element}
            />
          ))}
        </Routes>
      </Suspense>

      <OfflineBanner />
      <Snackbar />
      <AlertDialogSlide />
    </div>
  );
}

export default App;
