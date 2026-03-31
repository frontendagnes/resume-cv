import { useState } from "react";
import { ALERT_ERROR, ALERT_SUCCESS } from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
import "./DatabaseConfig.css";
import { validate } from "./validate";
//mui
import StorageIcon from "@mui/icons-material/Storage";
import PersonIcon from "@mui/icons-material/Person";
import DnsIcon from "@mui/icons-material/Dns";
import KeyIcon from "@mui/icons-material/Key";
//components
import ButtonApp from "../ButtonApp/ButtonApp";
import InputField from "../InputField/InputField";
import Logo from "../Logo/Logo";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import DocumentStack from "../DocumentStack/DocumentStack";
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
        <Logo width="150px" />
      </div>
      <div className="databaseConfig__wrapper">
        <div className="databaseConfig__illustration">
          <h3>Konfiguracja bazy danych</h3>
          <DocumentStack />
          <p>
            Brak pliku konfiguracyjnego bazy danych. Wprowadź dane{" "}
            <KeyboardDoubleArrowRightIcon fontSize="large" />
          </p>
        </div>
        <div className="databaseConfig__formWrapper">
          <form onSubmit={handleSubmit} noValidate>
            <div className="databaseConfig__row">
              <InputField
                name="host"
                value={formData.host}
                onChange={handleChange}
                label="Podaj adres serwera bazy danych"
                icon={<DnsIcon />}
                error={errors.host}
              />
            </div>
            <div className="databaseConfig__row">
              <InputField
                name="user"
                value={formData.user}
                onChange={handleChange}
                label="Podaj nazwę użytkownika bazy danych"
                icon={<PersonIcon />}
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
                icon={<KeyIcon />}
              />
            </div>
            <div className="databaseConfig__row">
              <InputField
                name="database"
                value={formData.database}
                onChange={handleChange}
                label="Podaj nazwę bazy danych"
                icon={<StorageIcon />}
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
          {message && <p className="resume-error-message">{message}</p>}
        </div>
      </div>
    </div>
  );
}

export default DatabaseConfig;
