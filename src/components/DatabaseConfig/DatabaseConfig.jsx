import logo from "@/assets/cv-logo.webp";
import { useState } from "react";
import { ALERT_ERROR, ALERT_SUCCESS } from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
import "./DatabaseConfig.css";
import { validate } from "./validate";

//components
import ButtonApp from "../ButtonApp/ButtonApp";
import InputField from "../InputField/InputField";

function DatabaseConfig({ onConfigured }) {
  const [, dispatch] = useStateValue();
  const [formData, setFormData] = useState({
    host: "",
    user: "",
    password: "",
    database: "",
  });

  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  const API_URL = import.meta.env.VITE_APP_BASE_URL;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    // walidacja w trakcie wpisywania
    setErrors((prev) => {
      const newErrors = validate({ ...formData, [name]: value });
      return {
        ...prev,
        [name]: newErrors?.[name] || "",
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const validationErrors = validate(formData);
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }
    try {
      const response = await fetch(`${API_URL}/api/setup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      // W backendzie zwracamy status 'SUCCESS' lub 'ERROR'
      if (data.status === "SUCCESS") {
        dispatch({
          type: ALERT_SUCCESS,
          item: data.message,
        });
        // Konfiguracja udana, powiadamiamy komponent nadrzędny
        onConfigured();
      } else {
        // Obsługa błędu zwróconego przez serwer
        setMessage(`Błąd konfiguracji: ${data.message}`);
        dispatch({
          type: ALERT_ERROR,
          item: data.message,
        });
      }
    } catch (error) {
      setMessage(`Błąd połączenia: ${error.message}`);
    }
  };
  return (
    <div className="databaseConfig">
      <div className="databaseConfig__logoContainer">
        <img
          src={logo}
          alt="CV Generator Logo"
          className="databaseConfig__logo"
        />
      </div>
      <h2>Konfiguracja bazy danych</h2>
      <p>Brak pliku konfiguracyjnego bazy danych. Wprowadź dane:</p>
      <form onSubmit={handleSubmit}>
        <div className="databaseConfig__row">
          <InputField
            name="host"
            value={formData.host}
            onChange={handleChange}
            label="Podaj adres serwera bazy danych"
            error={errors.host}
          />
        </div>
        <div className="databaseConfig__row">
          <InputField
            name="user"
            value={formData.user}
            onChange={handleChange}
            label="Podaj nazwę użytkownika bazy danych"
            error={errors.user}
          />
        </div>
        <div className="databaseConfig__row">
          <InputField
            name="password"
            value={formData.password}
            type="password"
            onChange={handleChange}
            label="Podaj hasło użytkownika bazy danych (jeśli istnieje)"
          />
        </div>
        <div className="databaseConfig__row">
          <InputField
            name="database"
            value={formData.database}
            onChange={handleChange}
            label="Podaj nazwę bazy danych"
            error={errors.database}
          />
        </div>
        <div className="databaseConfig__action">
          <ButtonApp
            type="submit"
            text="Zapisz konfigurację"
            style={{ height: "56px" }}
          />
        </div>
      </form>
      {message && <p className="resume-error-message">{message} </p>}
    </div>
  );
}

export default DatabaseConfig;
