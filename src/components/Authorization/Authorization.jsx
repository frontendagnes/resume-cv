import { useState } from "react";
import "./Authorization.css";

import { Link, useNavigate } from "react-router-dom";
import { useStateValue } from "../../state/StateProvider";
import {
  SET_USER,
  ALERT_ERROR,
  ALERT_SUCCESS,
  SET_IS_REGISTER,
  UNSET_IS_REGISTER,
} from "../../state/actionTypes";
import { useGoogleLogin } from "@react-oauth/google";
import { googleLogin } from "../../api/authFunctions";
import useOnlineStatus from "../../hooks/useOnlineStatus";
//components
import { GoogleButton } from "../GoogleButton/GoogleButton";
import Login from "./Login/Login";
import Registration from "./Registration/Registration";
import Logo from "../Logo/Logo";
function Authorization() {
  const [{ isRegister }, dispatch] = useStateValue();

  const [message, setMessage] = useState("");
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();

  const registerTrue = () => {
    dispatch({
      type: SET_IS_REGISTER,
    });
  };

  const registerFalse = () => {
    dispatch({
      type: UNSET_IS_REGISTER,
    });
  };
  const handleGoogleLoginSuccess = async (code) => {
    setMessage("");
    try {
      const data = await googleLogin(code);

      localStorage.setItem("token", data.token);

      dispatch({
        type: SET_USER,
        email: data.email,
        username: data.username,
        userId: data.userId,
      });

      // 3. Alerty i nawigacja
      dispatch({
        type: ALERT_SUCCESS,
        item: `Logowanie udane! Witaj ${data.username}`,
      });
      navigate("/resume");
    } catch (error) {
      // 4. Obsługa błędu serwera (z backendu)
      setMessage(error.message);
    }
  };
  const loginGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      handleGoogleLoginSuccess(tokenResponse.code);
    },
    onError: () =>
      dispatch({
        type: ALERT_ERROR,
        item: "Logowanie Google nie powiodło się",
      }),
    flow: "auth-code",
  });

  return (
    <div className="authorization">
      <Logo position="absolute" width="150px" />
      {isRegister ? (
        <>
          <Registration />
          <div className="authoryzation__links">
            <span onClick={registerFalse}>Wróć na stronę Logowania</span>
          </div>
        </>
      ) : (
        <>
          <Login />
          <div className="authoryzation__links">
            {isOnline ? (
              <Link to="/forgot-password">Zapomniałeś hasła?</Link>
            ) : (
              <span className="authorization__offlineMessage">
                Resetowanie hasła jest dostępne tylko w trybie online.
              </span>
            )}
            {isOnline ? (
              <span onClick={registerTrue}>
                Nie masz konta? Zarejestruj się!
              </span>
            ) : (
              <span className="authorization__offlineMessage">
                Rejestracja jest dostępna tylko w trybie online.
              </span>
            )}
          </div>
          <div className="authorization__googleLogin">
            <GoogleButton onClick={() => loginGoogle()} />
          </div>
        </>
      )}
      <div className="resume-error-message">{message}</div>
    </div>
  );
}

export default Authorization;
