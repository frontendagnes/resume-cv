import { useState } from "react";
import "./Login.css";
import { SET_USER, ALERT_SUCCESS } from "../../../state/actionTypes";
import { useStateValue } from "../../../state/StateProvider";
import { useAntySpam } from "../../../hooks/useAntySpam";
import { loginUser } from "../../../api/authFunctions";
import { useNavigate } from "react-router-dom";
import { validateLogin } from "../validate";
//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";

function Login() {
  const [, dispatch] = useStateValue();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      const newErrors = validateLogin({ ...formData, [name]: value });
      return {
        ...prev,
        [name]: newErrors?.[name] || "",
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");

    if (!validateAntySpam()) {
      return; // Walidacja nieudana, komunikat błędu jest już w stanie hooka
    }

    const validationErrors = validateLogin(formData);
    if (validationErrors) {
      setErrors(validationErrors);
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
      navigate("/resume");
    } catch (error) {
      setMessage(error.message);
    }
  };
  return (
    <div className="login">
      <h3>Logowanie</h3>
      <form onSubmit={handleSubmit}>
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
