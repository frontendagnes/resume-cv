import "./Login.css";
import { SET_USER, ALERT_SUCCESS } from "../../../state/actionTypes";
import useForm from "../../../hooks/useForm";
import { useStateValue } from "../../../state/StateProvider";
import { loginUser } from "../../../api/authFunctions";
import { useNavigate } from "react-router-dom";
import { validateEmailAndPassword } from "../validate";
//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";
import { fetchPersonalData } from "../../../api/fetchFunctions";

const initialState = {
  email: "",
  password: "",
};

function Login() {
  const [, dispatch] = useStateValue();
  const navigate = useNavigate();

  const {
    formData,
    errors,
    message,
    setServerMessage,
    handleChange,
    validateForm,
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
      const data = await loginUser(formData);
      const { email: responseEmail, username, userId } = data;
      dispatch({
        type: SET_USER,
        email: responseEmail,
        username: username,
        userId: userId,
      });
      dispatch({
        type: ALERT_SUCCESS,
        item: `Logowanie udane! Witaj ${username}`,
      });
    // await fetchPersonalData(dispatch);
      navigate("/resume");
    } catch (error) {
      setServerMessage(error.message);
    }
  };
  return (
    <div className="login">
      <h3>Logowanie</h3>
      <form onSubmit={handleSubmit} className="shadow">
        <div className="login__row">
          <InputField
            name="email"
            value={formData.email}
            onChange={handleChange}
            label="Wprowadź adres email"
            icon={<EmailIcon />}
            error={errors.email}
          />
        </div>
        <div className="login__row">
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
        <div className="login__actions">
          <ButtonApp type="submit" text="Zaloguj się" />
        </div>
        <AntySpam test={testValue} setTest={setTestValue} />
      </form>
      <div className="resume-error-message">{message}</div>
      {antySpamError && <ValidationErrorMessage text={antySpamError} />}
    </div>
  );
}

export default Login;
