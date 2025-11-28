import { useState } from "react";
import "./Registration.css";
import { ALERT_SUCCESS, UNSET_IS_REGISTER } from "../../../state/actionTypes";
import { useStateValue } from "../../../state/StateProvider";
import { validateRegister } from "../validate";
import { registerUser } from "../../../api/authFunctions";

//mui
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
import PersonIcon from "@mui/icons-material/Person";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
function Registration() {
  const [, dispatch] = useStateValue();

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Aktualizujemy wartości inputów
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      const newErrors = validateRegister({ ...formData, [name]: value });
      return {
        ...prev,
        [name]: newErrors?.[name] || "",
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const validationErrors = validateRegister(formData);
    if (validationErrors) {
      setErrors(validationErrors);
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
      dispatch({ type: UNSET_IS_REGISTER });
    } catch (error) {
      console.log("Błąd rejestracji:", error);
      setMessage(`Błąd rejestracji: ${error.message}`);
    }
  };
  return (
    <div className="registration">
      <h3>Rejestracja</h3>
      <form onSubmit={handleSubmit}>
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
      </form>
      <div className="resume-error-message">{message}</div>
    </div>
  );
}

export default Registration;
