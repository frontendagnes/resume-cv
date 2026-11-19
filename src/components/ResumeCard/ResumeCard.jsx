import "./ResumeCard.css";

// MUI
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { IconButton } from "@mui/material";
import Avatar from "@mui/material/Avatar";

// Hooks
import useGalleryImage from "../../hooks/useGalleryImage";

// Components
import Tooltip from "../Tooltip/Tooltip";

const ResumeCard = ({ cv, onPreview, onEdit, onDelete, onCopy }) => {
  const imagePath =
    cv.imagePath ||
    cv.previewUrl ||
    cv.image_path ||
    cv.selectedImage?.previewUrl ||
    cv.selectedImage?.imagePath ||
    cv.selectedImage?.image_path;

  const imageId = cv.imageId ?? cv.selectedImage?.id;

  const { imageSrc, handleImageError } = useGalleryImage(imageId, imagePath, {
    fallbackOnError: true,
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);

    return date.toLocaleDateString("pl-PL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="resumeCard">
      <div className="resumeCard__info">
        <div className="resumeCard__header">
          <h3>{cv.title || "Bez tytułu"}</h3>
        </div>

        <span className="resumeCard__name">
          {cv.firstName} {cv.lastName}
        </span>

        <div className="resumeCard__details">
          <div>
            <p>
              <strong>Stanowisko: </strong>{" "}
              {cv.targetPosition || "Nie określono"}
            </p>

            <p className="resumeCard__date">
              Dodano: {formatDate(cv.createdAt)}
            </p>
          </div>

          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Zdjęcie z CV"
              className="resumeCard__photo"
              onError={handleImageError}
            />
          ) : (
            <Avatar
              sx={{
                width: 65,
                height: 65,
                position: "relative",
                overflow: "hidden",
                display: "inline-flex !important",
                alignItems: "center !important",
                justifyContent: "center !important",
              }}
            />
          )}
        </div>
      </div>

      <div className="resumeCard__actions">
        <Tooltip text="Podgląd">
          <IconButton
            className="action-btn view"
            onClick={onPreview}
            title="Podgląd"
          >
            <VisibilityIcon />
          </IconButton>
        </Tooltip>

        <Tooltip text="Edytuj">
          <IconButton
            className="action-btn edit"
            onClick={onEdit}
            title="Edytuj"
          >
            <EditIcon />
          </IconButton>
        </Tooltip>

        <Tooltip text="Kopiuj">
          <IconButton
            className="action-btn view"
            onClick={onCopy}
            title="Utwórz kopię"
          >
            <ContentCopyIcon />
          </IconButton>
        </Tooltip>

        <Tooltip text="Usuń">
          <IconButton
            className="action-btn delete"
            onClick={onDelete}
            title="Usuń"
          >
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
};

export default ResumeCard;
