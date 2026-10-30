import "./ImageItem.css";

import { useStateValue } from "../../state/StateProvider.jsx";
import useAvatarActions from "../../hooks/useAvatarActions.jsx";
import { defaultStyleAvatar, defaultStyleDelete } from "./muiStyle.jsx";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import {ALERT_ERROR} from "../../state/actionTypes.js";
//mui
import DeleteIcon from "@mui/icons-material/Delete";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
//components
import Tooltip from "../Tooltip/Tooltip";

function ImageItem({
  image,
  handleDelete,
  isSelect,
  selectImage,
  isSelected,
  // isDefault,
  // onSetDefault,
}) {
  const [{ user }, dispatch] = useStateValue();
  const { setAsAvatar } = useAvatarActions();
  const isOnline = useOnlineStatus();
  const isAvatar = user && user.avatarUrl === image.image_path;

  const handleSelect = () => {
    if (!isSelect || typeof selectImage !== "function") return;

    selectImage({
      id: image.id,
      imagePath: image.image_path,
    });
  };
  const handleSetAsAvatar = (e) => {
    e.stopPropagation();

    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie można ustawić zdjęcia jako avatar w trybie offline. Spróbuj ponownie po przywróceniu połączenia.",
      });
      return;
    }

    setAsAvatar(image.id);
  };
  return (
    <div
      className={`gallery__item ${isSelected ? "selected" : ""} ${isAvatar ? "is-avatar" : ""}`}
      onClick={handleSelect}
    >
      {isAvatar && (
        <div className="avatar-badge">
          <Tooltip text="Zdjęcie profilowe">
            <AccountCircleIcon
              fontSize="medium"
              style={{
                color: "var(--primary)",
              }}
            />
          </Tooltip>
        </div>
      )}
      {isSelected && (
        <div className="selected-badge">
          <Tooltip text="Wybrane do CV">
            <CheckCircleOutlineIcon fontSize="small" />
          </Tooltip>
        </div>
      )}
      <img src={image.image_path} alt="User upload" />

      <p>Wgrano: {new Date(image.uploaded_at).toLocaleDateString()}</p>
      <div className="imageItem__actions">
        {isSelect && typeof selectImage === "function" && (
          <button type="button" onClick={handleSelect}>
            Wybierz zdjęcie
          </button>
        )}

        <Tooltip
          text={isAvatar ? "To jest Twój avtar" : "Ustaw zdjęcie jako avatar"}
        >
          <div className="imageItem__icon" onClick={handleSetAsAvatar}>
            {isAvatar ? (
              <AccountCircleIcon sx={{ color: "var(--info)" }} />
            ) : (
              <AccountCircleIcon sx={defaultStyleAvatar} />
            )}
          </div>
        </Tooltip>
        <Tooltip text="Usuń zdjęcie z galerii">
          <DeleteIcon
            sx={defaultStyleDelete}
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(image.id);
            }}
            titleAccess="Usuń zdjęcie"
          />
        </Tooltip>
      </div>
    </div>
  );
}

export default ImageItem;
