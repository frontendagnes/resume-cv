import { useCallback } from "react";
import "./SessionTimer.css";

import {
  ALERT_ERROR,
  DELETE_USER,
  ALERT_SUCCESS,
} from "../../../state/actionTypes";
import { useSessionTimer } from "../../../hooks/useSessionTimer";
import { refreshSession } from "../../../api/authFunctions";
import { useStateValue } from "../../../state/StateProvider";
import { useNavigate } from "react-router-dom";
function SessionTimer() {
  const [, dispatch] = useStateValue();
  const navigate = useNavigate();

  // 💡 Stabilna funkcja wylogowania
const handleLogout = useCallback(() => {
  // 1. Najpierw usuwamy token, żeby zablokować kolejne próby API
  localStorage.removeItem("token");

  // 2. Przenosimy użytkownika na stronę główną ZANIM wyczyścimy stan
  // To zapobiega próbom renderowania UserZone bez danych
  navigate("/", { replace: true });

  // 3. Czyścimy stan w Reducerze
  dispatch({ type: DELETE_USER });

  dispatch({
    type: ALERT_SUCCESS,
    item: "Sesja wygasła. Zaloguj się ponownie.",
  });
}, [dispatch, navigate]);

  const { secondsLeft, isExpiring, handleRefresh } = useSessionTimer(
    handleLogout,
    refreshSession
  );

  const formatTime = (totalSeconds) => {
    if (totalSeconds === null || totalSeconds < 0) return "00:00";
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  if (!isExpiring || secondsLeft <= 0) return null;

  return (
    <div>
      {isExpiring && (
        <div className="sessionTimer">
          Twoja sesja wygaśnie za: {formatTime(secondsLeft)}.
          <button onClick={handleRefresh}>Przedłuż sesję</button>
        </div>
      )}
    </div>
  );
}

export default SessionTimer;
