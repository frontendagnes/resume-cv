import { useState } from "react";
import "./ResetPassword.css";
import { ALERT_ERROR, ALERT_SUCCESS } from "../../../state/actionTypes";
import { useAntySpam } from "../../../hooks/useAntySpam";
import { useStateValue } from "../../../state/StateProvider";
import { resetPassword } from "../../../api/authFunctions";
import { useSearchParams, useNavigate } from "react-router-dom";
import { validatePassword } from "../validate";
//mui
import KeyIcon from "@mui/icons-material/Key";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import Logo from "../../Logo/Logo";
import AntySpam from "../../AntySpam/AntySpam";
import ValidationErrorMessage from "../../ValidationError/ValidationErrorMessage";

function ResetPassword() {
  const [, dispatch] = useStateValue();
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      const newErrors = validatePassword({ ...formData, [name]: value });
      return {
        ...prev,
        [name]: newErrors?.[name] || "",
      };
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAntySpam()) {
      return;
    }

    const validationErrors = validatePassword(formData);
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }
    try {
      const data = await resetPassword(token, formData.newPassword);
      console.log("data", data);
      dispatch({
        type: ALERT_SUCCESS,
        item: data.message || "Hasło zostało zresetowane pomyślnie!",
      });
      navigate("/");
    } catch (error) {
      dispatch({ type: ALERT_ERROR, item: "Błąd serwera. Spróbuj ponownie." });
    }
  };

  if (!token) {
    return (
      <div className="resetPassword-error">
        <Logo position="absolute"/>
        <h3>Brak tokena resetującego hasło.</h3>
        <p>Proszę użyj linku z emaila, aby zresetować hasło.</p>
      </div>
    );
  }

  return (
    <div className="resetPassword">
      <Logo position="absolute"/>
      <form onSubmit={handleSubmit} noValidate>
        <h3>Resetowanie hasła</h3>
        <div className="resetPassword__input">
          <InputField
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Wpisz nowe hasło"
            error={errors.newPassword}
            icon={<KeyIcon />}
          />
        </div>
        <div className="resetPassword__input">
          <InputField
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Potwierdź nowe hasło"
            error={errors.confirmPassword}
            icon={<KeyIcon />}
          />
        </div>
        <ButtonApp type="submit" text="Zresetuj hasło" />
        <AntySpam test={testValue} setTestValue={setTestValue} />
      </form>
      <ValidationErrorMessage text={antySpamError} />
    </div>
  );
}

export default ResetPassword;
