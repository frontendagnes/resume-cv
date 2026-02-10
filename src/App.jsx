import { Suspense, useEffect, useCallback, useState } from "react";
import "./App.css";
import "./styles/variables.css";
import { fetchUserData } from "./api/authFunctions";
import { fetchPreferences } from "./api/preferencesFunctions";
import { SET_USER, ALERT_ERROR, SET_PREFERENCES } from "./state/actionTypes";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useStateValue } from "./state/StateProvider";
import { renderLoader } from "./utility/renderLoader/renderLoader";
import { routesConfig } from "../routes";

//components
import Snackbar from "./components/Snackbar/Snackbar";
import AlertDialogSlide from "./components/AlertDialogSlide/AlertDialogSlide";
import { fetchPersonalData } from "./api/fetchFunctions";

function App() {
  const [{ user }, dispatch] = useStateValue();
  const [isAuthCheckFinished, setIsAuthCheckFinished] = useState(false);
  const navigate = useNavigate();
  // useEffect(() => {
  //   console.log("User state changed:", user);
  // }, [user]);

  // 1. Zdefiniuj funkcję do obsługi autologowania
  const handleAutoLogin = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsAuthCheckFinished(true);
      return;
    }

    try {
      const data = await fetchUserData(token);

      if (!data || !data.userId) {
        throw new Error("Pomyślna weryfikacja, ale brak danych użytkownika.");
      }
      dispatch({
        type: SET_USER,
        email: data.email,
        username: data.username,
        userId: data.userId,
        avatarUrl: data.avatarUrl,
      });
      // 2. NOWOŚĆ: Pobieramy preferencje zaraz po userze
      try {
        const prefsData = await fetchPreferences(); // funkcja z api/preferencesFunctions

        dispatch({
          type: SET_PREFERENCES,
          payload: prefsData, // przesyłamy cały obiekt z JOINa
        });

        // console.log("Preferencje załadowane do Reduxa");
      } catch (prefError) {
        console.error(
          "Nie udało się pobrać preferencji przy starcie:",
          prefError,
        );
        // Nie wyrzucamy błędu wyżej, żeby user mógł być zalogowany
        // nawet jeśli preferencje się nie wczytają
      }
    } catch (error) {
      console.error("Błąd autologowania:", error);

      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem("token");

        dispatch({
          type: ALERT_ERROR,
          item: `Sesja wygasła. Proszę zalogować się ponownie.`,
        });
        navigate("/");
      }
    } finally {
      setIsAuthCheckFinished(true);
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    handleAutoLogin();
  }, [handleAutoLogin]);

  useEffect(() => {
    // Pobierz dane TYLKO gdy użytkownik jest zalogowany
    if (isAuthCheckFinished && user && user.userId) {
      const token = localStorage.getItem("token");
      if (token) {
        fetchPersonalData(dispatch);
      }
    }
  }, [isAuthCheckFinished, user, dispatch]);
  if (!isAuthCheckFinished) return renderLoader();

  return (
    <div className="app">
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
      <Snackbar />
      <AlertDialogSlide />
    </div>
  );
}

export default App;
