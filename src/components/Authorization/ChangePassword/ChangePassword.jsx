import "./ChangePassword.css";

import { SET_USER, ALERT_SUCCESS } from "../../../state/actionTypes";
import useForm from "../../../hooks/useForm";
import { useStateValue } from "../../../state/StateProvider";

import { changePassword } from "../../../api/authFunctions";
import { validationChangingPassword } from "../validate";
//mui
import KeyIcon from "@mui/icons-material/Key";
import {  Typography} from "@mui/material";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";
import SecurityIllustration from "./SecurityIllustration";
const initialState = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};
function ChangePassword() {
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
  } = useForm(initialState, validationChangingPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage("");

    if (!validateForm()) {
      return;
    }

    try {
      const response = await changePassword(
        formData.currentPassword,
        formData.newPassword,
      );

      const { email: responseEmail, username, id: userId } = response.user;
      dispatch({
        type: SET_USER,
        email: responseEmail,
        username: username,
        userId: userId,
      });
      dispatch({
        type: ALERT_SUCCESS,
        item: response.message || "Hasło zostało zmienione pomyślnie",
      });
      resetForm();
    } catch (error) {
      setServerMessage(error.message || "Błąd podczas zmiany hasła");
    }
  };
  return (
    <div className="changePassword">
      <h3>Zmiana hasła</h3>
      <form onSubmit={handleSubmit} className="shadow">
        <div className="changePassword__icon">
          <div>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Bezpieczeństwo
            </Typography>
            <Typography variant="body" color="textSecondary" mb={3}>
              Regularna zmiana hasła pomaga chronić Twoje konto przed
              nieautoryzowanym dostępem.
            </Typography>
          </div>
          <SecurityIllustration />
        </div>
        <div className="changePassowrd__wrapper">
          <div className="changePassword__row">
            <InputField
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              label="Wprowadź obecne hasło"
              icon={<KeyIcon />}
              type="password"
              error={errors.currentPassword}
            />
          </div>
          <fieldset className="changePassword__newPasswordGoup">
            <legend>Nowe hasło</legend>
            <div className="changePassword__row">
              <InputField
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                label="Wprowadź nowe hasło"
                icon={<KeyIcon />}
                type="password"
                error={errors.newPassword}
              />
            </div>
            <div className="changePassword__row">
              <InputField
                name="confirmNewPassword"
                value={formData.confirmNewPassword}
                onChange={handleChange}
                label="Potwierdź nowe hasło"
                icon={<KeyIcon />}
                type="password"
                error={errors.confirmNewPassword}
              />
            </div>
          </fieldset>
          <div className="changePassword__actions">
            <ButtonApp type="submit" text="Zmień hasło" />
          </div>
          <AntySpam test={testValue} setTest={setTestValue} />
          <div className="resume-error-message">{message}</div>
          {antySpamError && <ValidationErrorMessage text={antySpamError} />}
        </div>
      </form>
    </div>
  );
}

export default ChangePassword;
