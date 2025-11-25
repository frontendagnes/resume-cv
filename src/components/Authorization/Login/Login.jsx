import { useEffect, useState } from "react";
import "./Login.css";
import { useStateValue } from "../../../state/StateProvider";
import { loginUser } from "../../../api/authFunctions";
import { useNavigate } from "react-router-dom";
import { validateLogin } from "../validate";
//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";

function Login({ dispatch }) {
  const [{ user }] = useStateValue();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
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

    setMessage("");

    const validationErrors = validateLogin(formData);
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }
    await loginUser(formData, setFormData, dispatch, setMessage, navigate);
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
      </form>
      <div className="resume-error-message">{message}</div>
    </div>
  );
}

export default Login;
