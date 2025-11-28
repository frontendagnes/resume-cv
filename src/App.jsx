import { Suspense, useEffect, useCallback } from "react";
import "./App.css";

import { fetchUserData } from "./api/authFunctions";
import {
  SET_GLOBAL_LOADING,
  UNSET_GLOBAL_LOADING,
  SET_USER,
} from "./state/actionTypes";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useStateValue } from "./state/StateProvider";
import { renderLoader } from "./utility/renderLoader/renderLoader";
import { routesConfig } from "../routes";

//components
import Snackbar from "./components/Snackbar/Snackbar";
import RenderLoader from "./components/RenderLoader/RenderLoader";
function App() {
  const [, dispatch] = useStateValue();

  const navigate = useNavigate();

  // 1. Zdefiniuj funkcję do obsługi autologowania
  const handleAutoLogin = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) return;

    dispatch({ type: SET_GLOBAL_LOADING });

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
      });
      console.log("Użytkownik zalogowany automatycznie.");
    } catch (error) {
      console.error("Błąd autologowania:", error);

      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem("token");

        dispatch({
          type: ALERT_ERROR,
          item: `Sesja wygasła. Proszę zalogować się ponownie.`,
        });
        navigate("/login");
      }
    } finally {
      dispatch({ type: UNSET_GLOBAL_LOADING });
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    handleAutoLogin();
  }, [handleAutoLogin]);

  return (
    <div className="app">
      <Suspense fallback={renderLoader()}>
        <Routes>
          {Object.values(routesConfig).map((route) => (
            <Route
              key={route.path}
              path={route.path}
              index={route.index}
              element={
                typeof route.element === "function"
                  ? route.element({
                      // invoices: invoicesData,
                      // correctionInvoices: correctionsData,
                      // allInvoices: allDocuments,
                    })
                  : route.element
              }
            />
          ))}
        </Routes>
      </Suspense>
      <Snackbar />
      <RenderLoader />
    </div>
  );
}

export default App;
