import "./ImageItem.css";
import { setAvatrFromGalleryApi } from "../../api/userFunctions.jsx";
import { useStateValue } from "../../state/StateProvider.jsx";
import {
  UPDATE_AVATAR,
  ALERT_SUCCESS,
  ALERT_ERROR,
} from "../../state/actionTypes.js";
import {
  defaultStyle,
  defaultStyleAvatar,
  defaultStyleDelete,
} from "./muiStyle.jsx";
//mui
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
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
  isDefault,
  onSetDefault,
}) {
  const [{ user }, dispatch] = useStateValue();

  const isAvatar = user && user.avatarUrl === image.image_path;

  const handleSelect = () => {
    if (!isSelect || typeof selectImage !== "function") return;

    selectImage({
      id: image.id,
      imagePath: image.image_path,
    });
  };
  const handleSetDefault = (e) => {
    e.stopPropagation(); // Żeby nie zaznaczyć zdjęcia do CV przy okazji
    onSetDefault(image.id);
  };

  const handleSetAsAvatar = async (e) => {
    e.stopPropagation();
    try {
      const data = await setAvatrFromGalleryApi(image.id);

      // Aktualizujemy Redux, żeby miniaturka w menu od razu się zmieniła
      dispatch({
        type: UPDATE_AVATAR,
        payload: data.avatarUrl,
      });

      dispatch({ type: ALERT_SUCCESS, item: "Ustawiono zdjęcie profilowe!" });
    } catch (err) {
      dispatch({ type: ALERT_ERROR, item: "Nie udało się ustawić avatara." });
    }
  };
  return (
    <div
      className={`gallery__item ${isSelected ? "selected" : ""} ${isAvatar ? "is-avatar" : ""}`}
      onClick={handleSelect}
    >
      {isAvatar && (
        <div className="avatar-badge">
          <Tooltip text="Zdjęcie porfilowe">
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
          <button
            type="button"
            onClick={() =>
              selectImage({ id: image.id, imagePath: image.image_path })
            }
          >
            Wybierz zdjęcie
          </button>
        )}

        <Tooltip
          text={
            isAvatar ? "To jest Twój avtra" : "Ustaw jako zdjęcie jako avatar"
          }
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
