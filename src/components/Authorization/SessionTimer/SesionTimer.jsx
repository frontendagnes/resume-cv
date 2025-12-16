import { useCallback } from "react";
import "./SessionTimer.css";

import { ALERT_SUCCESS, DELETE_USER } from "../../../state/actionTypes";
import { useSessionTimer } from "../../../hooks/useSessionTimer";
import { refreshSession } from "../../../api/authFunctions";
import { useStateValue } from "../../../state/StateProvider";
import { useNavigate } from "react-router-dom";
function SessionTimer() {
  const [, dispatch] = useStateValue();
  const navigate = useNavigate();

  const logoutUser = (dispatch, navigate) => {
    dispatch({
      type: ALERT_SUCCESS,
      item: "Zostałeś wylogowany z powodu braku aktywności.",
    });

    dispatch({ type: DELETE_USER });
    localStorage.removeItem("token");
    navigate("/");
  };
  const handleLogout = useCallback(() => {
    logoutUser(dispatch, navigate);
  }, [dispatch, navigate]);

  const { secondsLeft, isExpiring, handleRefresh } = useSessionTimer(
    handleLogout,
    refreshSession
  );

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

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
