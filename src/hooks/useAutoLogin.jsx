import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { fetchUserData } from "../api/authFunctions";
import { fetchPreferences } from "../api/preferencesFunctions";

import { ALERT_ERROR, SET_PREFERENCES, SET_USER } from "../state/actionTypes";

import { useStateValue } from "../state/StateProvider";

function useAutoLogin() {
  const [, dispatch] = useStateValue();

  const [isAuthCheckFinished, setIsAuthCheckFinished] = useState(false);

  const navigate = useNavigate();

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

        void navigate("/app");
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

  // ============================================================
  // URUCHOMIENIE AUTOLOGOWANIA
  // ============================================================

  useEffect(() => {
    handleAutoLogin();
  }, [handleAutoLogin]);

  return isAuthCheckFinished;
}

export default useAutoLogin;
