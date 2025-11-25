import { Suspense, useEffect } from "react";
import "./App.css";

import { fetchUserData } from "./api/authFunctions";
import { SET_GLOBAL_LOADING } from "./state/actionTypes";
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

  useEffect(() => {
    // 1. Spróbuj odzyskać token z lokalnego magazynu
    const token = localStorage.getItem("token");

    if (token) {
      dispatch({ type: SET_GLOBAL_LOADING });
      // Token istnieje. Teraz musimy zweryfikować, kto to jest i czy token jest ważny.

      // --- Opcja A: Ograniczona (Zalecana jako pierwszy krok) ---
      // Użyjemy tokenu, aby odczytać dane użytkownika i załadować je do stanu Redux.

      fetchUserData(token, dispatch, navigate);
    }
  }, [dispatch]);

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
