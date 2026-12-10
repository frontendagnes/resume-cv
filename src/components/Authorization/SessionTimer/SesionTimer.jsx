import { useCallback, useEffect, useState } from "react";
import "./SessionTimer.css";

import { DELETE_USER, ALERT_SUCCESS } from "../../../state/actionTypes";

import { useSessionTimer } from "../../../hooks/useSessionTimer";
import { refreshSession } from "../../../api/authFunctions";
import { useStateValue } from "../../../state/StateProvider";
import { useNavigate } from "react-router-dom";
import useOnlineStatus from "../../../hooks/useOnlineStatus";

import CloseIcon from "@mui/icons-material/Close";
import CloudOffIcon from '@mui/icons-material/CloudOff';
import IconButton from "@mui/material/IconButton";
function SessionTimer() {
  const [, dispatch] = useStateValue();
  const navigate = useNavigate();

  const isOnline = useOnlineStatus();

  const [isNoticeDismissed, setIsNoticeDismissed] = useState(false);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-token-updated"));

    navigate("/app", { replace: true });

    dispatch({ type: DELETE_USER });
    dispatch({
      type: ALERT_SUCCESS,
      item: "Sesja wygasła. Zaloguj się ponownie.",
    });
  }, [dispatch, navigate]);

  const { secondsLeft } = useSessionTimer(handleLogout, refreshSession);

  const shouldShowOfflineNotice =
    !isOnline && secondsLeft !== null && secondsLeft <= 0;

  // Po odzyskaniu połączenia pozwalamy ponownie wyświetlić komunikat,
  // jeśli w przyszłości użytkownik znów będzie offline z wygasłym tokenem.
  useEffect(() => {
    if (isOnline) {
      setIsNoticeDismissed(false);
    }
  }, [isOnline]);

  const handleCloseNotice = () => {
    setIsNoticeDismissed(true);
  };

  if (!shouldShowOfflineNotice || isNoticeDismissed) return null;

  return (
    <div className="sessionTimer">
      <CloudOffIcon
        className="sessionTimer-icon"
        color="primary"
        fontSize="large"
      />
      <span>
        Pracujesz w trybie offline. Twoja sesja wymaga odnowienia. Po
        przywróceniu połączenia aplikacja automatycznie spróbuje ją odnowić.
        Możesz kontynuować pracę.
      </span>

      <IconButton
        className="sessionTimer-close"
        onClick={handleCloseNotice}
        aria-label="Zamknij komunikat"
        size="small"
      >
        <CloseIcon />
      </IconButton>
    </div>
  );
}

export default SessionTimer;
