import { useState } from "react";
import "./DeleteAccount.css";
import { useStateValue } from "../../state/StateProvider";
import { removeAccount } from "../../api/authFunctions";
import { useNavigate } from "react-router-dom";
import {
  ALERT_SUCCESS,
  ALERT_LOGOUT,
  DELETE_DIALOG,
  CLOSE_DIALOG,
  DELETE_USER,
  DELETE_IMAGE,
} from "../../state/actionTypes";

// mui
import LockOpenIcon from "@mui/icons-material/LockOpen";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Typography } from "@mui/material";

// components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";
import DeleteAccountIllustration from "./DeleteAccountIllustration";

function DeleteAccount() {
  const [{ user }, dispatch] = useStateValue();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleConfirmDelete = (e) => {
    e.preventDefault();

    if (!password) {
      setError("Wprowadź hasło, aby zatwierdzić operację.");
      return;
    }
    dispatch({
      type: DELETE_DIALOG,
      title: "konta",
      item: "konto",
      actions: () => handleDelete(),
    });
  };

  const handleDelete = async () => {
    setError("");

    setLoading(true);
    try {
      await removeAccount(password);

      dispatch({
        type: ALERT_SUCCESS,
        item: "Twoje konto zostało pomyślnie usunięte.",
      });

      localStorage.removeItem("token");
      dispatch({ type: DELETE_USER });
      dispatch({ type: DELETE_IMAGE });
      dispatch({ type: ALERT_LOGOUT, item: user?.username });
      navigate("/");
    } catch (err) {
      setError(err.message || "Wystąpił błąd podczas usuwania konta.");
    } finally {
      setLoading(false);
    }

    dispatch({ type: CLOSE_DIALOG });
  };

  const handleChange = (e) => {
    setPassword(e.target.value);
    setError("");
  };

  return (
    <div className="deleteAccount">
      <form onSubmit={handleConfirmDelete} className="shadow">
        {/* Lewa strona - Ilustracja i Opis */}
        <div className="deleteAccount__info">
          <div>
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ color: "var(--error)", mb: 1 }}
            >
              Usuwanie konta
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "var(--text-muted)", mb: 3 }}
            >
              Przykro nam, że chcesz nas opuścić. Pamiętaj, że usunięcie profilu
              jest procesem
              <strong> nieodwracalnym</strong>.
            </Typography>
          </div>

          <DeleteAccountIllustration />

          <div className="deleteAccount__warning-box">
            <WarningAmberIcon sx={{ fontSize: 20 }} />
            <Typography variant="caption">
              Stracisz dostęp do wszystkich zapisanych dokumentów CV oraz
              przesłanych zdjęć bezpowrotnie.
            </Typography>
          </div>
        </div>
        {/* Prawa strona - Formularz potwierdzenia */}
        <div className="deleteAccount__wrapper">
          <div className="deleteAccount__row">
            <InputField
              label="Wprowadź hasło"
              type="password"
              name="password"
              value={password}
              onChange={handleChange}
              icon={<LockOpenIcon />}
              error={error}
              placeholder="Podaj aktualne hasło w celach bezpieczeństwa"
            />
          </div>

          <div className="deleteAccount__actions">
            <ButtonApp
              type="submit"
              text={loading ? "Usuwanie..." : "Usuń konto bezpowrotnie"}
              className="btn-danger"
              disabled={loading || !password}
            />
          </div>
        </div>
      </form>
    </div>
  );
}

export default DeleteAccount;
