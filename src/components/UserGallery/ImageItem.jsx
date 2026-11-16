import "./ImageItem.css";

import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
// MUI
import DeleteIcon from "@mui/icons-material/Delete";
import useAvatarActions from "../../hooks/useAvatarActions.jsx";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { ALERT_ERROR } from "../../state/actionTypes.js";
import { useStateValue } from "../../state/StateProvider.jsx";
// Components
import Tooltip from "../Tooltip/Tooltip";
import { defaultStyleAvatar, defaultStyleDelete } from "./muiStyle.jsx";

function ImageItem({ image, handleDelete, isSelect, selectImage, isSelected }) {
  const [{ user }, dispatch] = useStateValue();

  const { setAsAvatar } = useAvatarActions();

  const isOnline = useOnlineStatus();

  const isAvatar = user && user.avatarUrl === image.image_path;

  // Lokalny Blob ma pierwszeństwo przed adresem serwerowym
  const imageSource =
    image.localImageUrl || image.previewUrl || image.image_path;

  // ============================================================
  // WYBÓR ZDJĘCIA DO CV
  // ============================================================

  const handleSelect = () => {
    if (!isSelect || typeof selectImage !== "function") return;

    selectImage({
      id: image.id,
      imagePath: image.image_path,
      localImageUrl: image.localImageUrl || image.previewUrl || null,
    });
  };

  const handleSelectKeyDown = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;

    e.preventDefault();
    handleSelect();
  };

  // ============================================================
  // USTAWIANIE AVATARA
  // ============================================================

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
      className={`gallery__item ${isSelected ? "selected" : ""} ${
        isAvatar ? "is-avatar" : ""
      }`}
      tabIndex={0}
      onClick={handleSelect}
      onKeyDown={handleSelectKeyDown}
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

      <img src={imageSource} alt="User upload" />

      <p>
        Wgrano:{" "}
        {image.uploaded_at
          ? new Date(image.uploaded_at).toLocaleDateString()
          : "Brak daty"}
      </p>

      <div className="imageItem__actions">
        {isSelect && typeof selectImage === "function" && (
          <button type="button" onClick={handleSelect}>
            Wybierz zdjęcie
          </button>
        )}

        <Tooltip
          text={isAvatar ? "To jest Twój avatar" : "Ustaw zdjęcie jako avatar"}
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
