
import { useState } from "react";
import "./ForgotPassword.css";

import { useAntySpam } from "../../../hooks/useAntySpam";
import { sendResetPasswordEmail } from "../../../api/authFunctions";
import { validateEmail } from "../validate";
import { ALERT_SUCCESS, ALERT_ERROR } from "../../../state/actionTypes";

import { useStateValue } from "../../../state/StateProvider";
//mui
import EmailIcon from "@mui/icons-material/Email";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import Logo from "../../Logo/Logo";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";
import ForgotIllustration from "./ForogtIllustration/ForgotIllustration";
function ForgotPassword() {
  const [, dispatch] = useStateValue();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();
  const handleChange = (e) => {
    const { value } = e.target;
    setEmail(value);
    setError(() => {
      const newErrors = validateEmail(value);
      return newErrors || "";
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateAntySpam()) {
      return; // Walidacja nieudana, komunikat błędu jest już w stanie hooka
    }

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    try {
      const data = await sendResetPasswordEmail(email);

      dispatch({
        type: ALERT_SUCCESS,
        item:
          data.message ||
          "Jeśli użytkownik istnieje, link do resetowania hasła został wysłany na Twój adres e-mail.",
      });

      setEmail("");
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: error.message || "Wystąpił błąd. Spróbuj ponownie.",
      });
    }
  };
  return (
    <div className="forgotPassword">
      <Logo position="absolute" width="150px" />
      <div className="forgotPassword__wrapper">
        <div className="forgotPassword__info">
          <ForgotIllustration />
          <div className="forgotPassword__text">
            <h3>Zresetuj hasło</h3>
            <p>
              Wpisz swój adres e-mail, aby otrzymać instrukcje dotyczące
              odzyskiwania konta.
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} noValidate className="shadow">
          <h3>Zapomniałeś hasła?</h3>
          <div className="forgotPassword__input">
            <InputField
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder="Wpisz swój email"
              icon={<EmailIcon />}
              error={error}
            />
          </div>
          <ButtonApp type="submit" text="Wyślij link do resetu hasła" />
          <AntySpam test={testValue} setTest={setTestValue} />
        </form>
      </div>
      <ValidationErrorMessage text={antySpamError} />
    </div>
  );
}

export default ForgotPassword;
