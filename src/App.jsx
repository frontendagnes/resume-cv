import { Suspense, useEffect } from "react";

import "animate.css";
import "./App.css";
import "./styles/variables.css";

import { fetchPersonalData } from "./api/fetchFunctions";

import { Route, Routes } from "react-router-dom";

import { useRegisterSW } from "virtual:pwa-register/react";
import { routesConfig } from "../routes";

import { useStateValue } from "./state/StateProvider";
import { renderLoader } from "./utility/renderLoader/renderLoader";

// CUSTOM HOOKS
import useAutoLogin from "./hooks/useAutoLogin";
import useOfflineSync from "./hooks/useOfflineSync";
import useSyncStatus from "./hooks/useSyncStatus";
import useGalleryPrefetch from "./hooks/useGalleryPrefetch";

// COMPONENTS
import AlertDialogSlide from "./components/AlertDialogSlide/AlertDialogSlide";
import OfflineBanner from "./components/OfflineBanner/OfflineBanner";
import Snackbar from "./components/Snackbar/Snackbar";
import Cookies  from "./components/CookieConsent/CookieConsent";
function App() {
  const [{ user }, dispatch] = useStateValue();

  // ============================================================
  // INICJALIZACJA APLIKACJI
  // ============================================================

  // Autologowanie i przywracanie sesji.
  const isAuthCheckFinished = useAutoLogin();

  // Automatyczna synchronizacja danych offline.
  useOfflineSync();

  // Status połączenia internetowego.
  const { isOnline } = useSyncStatus();

  // Automatyczne przygotowanie galerii do pracy offline.
  useGalleryPrefetch({
    isAuthCheckFinished,
    userId: user?.userId,
    isOnline,
  });

  // ============================================================
  // SERVICE WORKER
  // ============================================================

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
  // POBIERANIE DANYCH PERSONALNYCH
  // ============================================================

  useEffect(() => {
    if (isAuthCheckFinished && user?.userId) {
      const token = localStorage.getItem("token");

      if (token) {
        fetchPersonalData(dispatch);
      }
    }
  }, [isAuthCheckFinished, user?.userId, dispatch]);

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
      <Cookies />
    </div>
  );
}

export default App;
