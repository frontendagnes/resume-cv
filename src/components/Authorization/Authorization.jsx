import { useState } from "react";
import "./Authorization.css";

import logo from "@/assets/cv-logo.webp";
import { Link, useNavigate } from "react-router-dom";
import { useStateValue } from "../../state/StateProvider";
import {
  ALERT_ERROR,
  SET_IS_REGISTER,
  UNSET_IS_REGISTER,
} from "../../state/actionTypes";
import { useGoogleLogin } from "@react-oauth/google";
import { googleLogin } from "../../api/authFunctions";
//components
import { GoogleButton } from "../GoogleButton/GoogleButton";
import Login from "./Login/Login";
import Registration from "./Registration/Registration";
function Authorization() {
  const [{ isRegister }, dispatch] = useStateValue();

  const [message, setMessage] = useState("");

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
  const loginGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setMessage("");
      googleLogin(tokenResponse, dispatch, navigate, setMessage);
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
      <div className="authoryzation__header">
        <img src={logo} alt="Curriculum Vitea" title="Curriculum Vitea" />
      </div>
      {isRegister ? (
        <>
          <Registration />
          <div className="authoryzation__links">
            <span onClick={registerFalse}>Wróć na stronę Logowania</span>
          </div>
        </>
      ) : (
        <>
          <Login dispatch={dispatch} />
          <div className="authoryzation__links">
            <Link to="#">Zapomniałeś hasła?</Link>
            <span onClick={registerTrue}>Nie masz konta? Zarejestruj się!</span>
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
