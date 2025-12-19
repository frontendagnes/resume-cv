import { useState } from "react";
import "./Registration.css";

import { ALERT_SUCCESS, UNSET_IS_REGISTER } from "../../../state/actionTypes";
import useForm from "../../../hooks/useForm";
import { useStateValue } from "../../../state/StateProvider";
import { useAntySpam } from "../../../hooks/useAntySpam";
import { validateRegister } from "../validate";
import { registerUser } from "../../../api/authFunctions";

//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
import PersonIcon from "@mui/icons-material/Person";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";
const initialState = {
  email: "",
  username: "",
  password: "",
  confirmPassword: "",
};
function Registration() {
  const [, dispatch] = useStateValue();
const {
  formData,
  errors,
  message,
  setServerMessage,
  handleChange,
  validateForm,
  resetForm,
  testValue,
  setTestValue,
  antySpamError,
} = useForm(initialState, validateRegister);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage("");

    if (!validateForm()) {
      return;
    }

    try {
      const data = await registerUser(formData);

      dispatch({
        type: ALERT_SUCCESS,
        item:
          data.message ||
          "Rejestracja przebiegła pomyślnie! Teraz możesz się zalogować",
      });
      resetForm();
      dispatch({ type: UNSET_IS_REGISTER });
    } catch (error) {
      console.log("Błąd rejestracji:", error);
      setServerMessage(`Błąd rejestracji: ${error.message}`);
    }
  };
  return (
    <div className="registration">
      <h3>Rejestracja</h3>
      <form onSubmit={handleSubmit} className="shadow">
        <div className="registration__row">
          <InputField
            name="username"
            value={formData.username}
            onChange={handleChange}
            label="Wprowadź nazwę użytkownika"
            icon={<PersonIcon />}
            error={errors.username}
          />
        </div>
        <div className="registration__row">
          <InputField
            name="email"
            value={formData.email}
            onChange={handleChange}
            label="Wprowadź adres email"
            icon={<EmailIcon />}
            error={errors.email}
          />
        </div>

        <div className="registration__row">
          <InputField
            name="password"
            value={formData.password}
            onChange={handleChange}
            label="Wprowadź hasło"
            icon={<KeyIcon />}
            type="password"
            error={errors.password}
          />
        </div>
        <div className="registration__row">
          <InputField
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            label="Powtórz hasło"
            icon={<KeyIcon />}
            type="password"
            error={errors.confirmPassword}
          />
        </div>
        <div className="registration__actions">
          <ButtonApp type="submit" text="Zarejestruj się" />
        </div>
        <AntySpam test={testValue} setTest={setTestValue} />
      </form>
      <div className="resume-error-message">{message}</div>
      {antySpamError && <ValidationErrorMessage text={antySpamError} />}
    </div>
  );
}

export default Registration;
