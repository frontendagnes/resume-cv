import "./ResetEmail.css";
import { ALERT_SUCCESS, SET_USER } from "../../../state/actionTypes";
import useForm from "../../../hooks/useForm";
import { useStateValue } from "../../../state/StateProvider";
import { validateEmailAndPassword } from "../validate";
import { resetEmail } from "../../../api/authFunctions";
//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";
import EmailIllustration from "./EmailIllustration";
import { Typography } from "@mui/material";

const initialState = {
  email: "",
  password: "",
};
function ResetEmail() {
  const [, dispatch] = useStateValue();

  const token = localStorage.getItem("token");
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
  } = useForm(initialState, validateEmailAndPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerMessage("");
    if (!validateForm()) {
      return;
    }

    try {
      const data = await resetEmail(token, formData.email, formData.password);

      const { email: responseEmail, username, id: userId } = data.user;
      dispatch({
        type: SET_USER,
        email: responseEmail,
        username: username,
        userId: userId,
      });
      dispatch({
        type: ALERT_SUCCESS,
        item: `E-mail został pomyślnie zaktualizowany.`,
      });
      resetForm();
    } catch (error) {
      setServerMessage(error.message);
    }
  };

  return (
    <div className="resetEmail">
      <h3>Zmiana adresu email</h3>
      <form onSubmit={handleSubmit} className="shadow">
        <div className="resetEmail__icon">
          <div>
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ color: "var(--primary-dark)", mb: 1 }}
            >
              Twój adres e-mail
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "var(--text-muted)", lineHeight: 1.6 }}
            >
              Adres e-mail jest kluczowym elementem Twojego profilu. Służy do{" "}
              <strong>logowania</strong>, odzyskiwania hasła oraz otrzymywania
              ważnych powiadomień systemowych.
            </Typography>
          </div>
          <EmailIllustration />
        </div>
        <div className="resetEmail__wrapper">
          <div className="resetEmail__fields">
            <InputField
              name="password"
              value={formData.password}
              onChange={handleChange}
              label="Wprowadź obecne hasło dla bezpieczeństwa"
              icon={<KeyIcon />}
              type="password"
              error={errors.password}
            />
          </div>
          <div className="resetEmail__fields">
            <InputField
              label="Wprowadź nowy email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              icon={<EmailIcon />}
              error={errors.email}
            />
          </div>
          <div className="resetEmail__action">
            <ButtonApp type="submit" text="Zmień email" />
          </div>
          <AntySpam test={testValue} setTest={setTestValue} />
        </div>
      </form>
      <div className="resume-error-message">{message}</div>
      {antySpamError && <ValidationErrorMessage text={antySpamError} />}
    </div>
  );
}

export default ResetEmail;
