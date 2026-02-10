import { useState } from "react";
import "./DeleteAccount.css";
import { useStateValue } from "../../state/StateProvider";
import { removeAccount, logoutUser } from "../../api/authFunctions";
import { useNavigate } from "react-router-dom";
import {
  ALERT_SUCCESS,
  ALERT_ERROR,
  ALERT_LOGOUT,
  DELETE_DIALOG,
  CLOSE_DIALOG,
  DELETE_USER,
  DELETE_IMAGE,
} from "../../state/actionTypes";

// mui icons
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

// components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";

function DeleteAccount() {
  const [{ user }, dispatch] = useStateValue();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const handleConfirmDelete = (password) => {
    dispatch({
      type: DELETE_DIALOG,
      title: "konta",
      item: "konto",
      actions: () => handleDelete(password),
    });
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Wprowadź hasło, aby zatwierdzić operację.");
      dispatch({
        type: ALERT_ERROR,
        item: "Wprowadź hasło w celu usunięcia konta",
      });
      dispatch({ type: CLOSE_DIALOG });
      return;
    }

    setLoading(true);
    try {
      await removeAccount(password);

      dispatch({
        type: ALERT_SUCCESS,
        item: "Twoje konto zostało pomyślnie usunięte.",
      });

      // Używamy Twojej funkcji wylogowania, aby wyczyścić stan
      // logoutUser(dispatch, user);
      localStorage.removeItem("token");
      dispatch({ type: DELETE_USER });
      dispatch({ type: DELETE_IMAGE });
      dispatch({ type: ALERT_LOGOUT, item: user?.username });
      navigate("/");
      // window.location.href = "/";
    } catch (err) {
      setError(err.message || "Wystąpił błąd podczas usuwania konta.");
    } finally {
      setLoading(false);
    }

    dispatch({ type: CLOSE_DIALOG });
  };
  const handleChange = (e) => {
    setPassword(e.target.value);

    // if (!password.length < 6) {
    //   setError("Hasło musi zawierać co najmniej 6 znaków");
    // }
  };

  return (
    <div className="deleteAccount">
      <div className="deleteAccount__header">
        <DeleteForeverIcon className="deleteAccount__icon" />
        <h3>Usuwanie konta</h3>
      </div>

      <div className="deleteAccount__warning">
        <WarningAmberIcon />
        <p>
          Usunięcie konta jest <strong>nieodwracalne</strong>. Stracisz dostęp
          do wszystkich zapisanych dokumentów CV oraz przesłanych zdjęć.
        </p>
      </div>

      <form
        // onSubmit={handleConfirmDelete}
        className="deleteAccount__form shadow"
      >
        <InputField
          label="Wprowadź hasło, aby potwierdzić"
          type="password"
          name="password"
          value={password}
          onChange={handleChange}
          icon={<LockOpenIcon />}
          error={error}
          placeholder="Twoje hasło"
        />

        <div className="deleteAccount__actions">
          <ButtonApp
            type="button"
            onClick={handleConfirmDelete}
            text={loading ? "Usuwanie..." : "Usuń konto bezpowrotnie"}
            // disabled={!password}
            className="btn-danger" // Dodamy specjalną klasę w CSS
          />
        </div>
      </form>
    </div>
  );
}

export default DeleteAccount;
