import "./ResumeCard.css";
//mui
import { IconButton } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
//componenrs
import Tooltip from "../Tooltip/Tooltip";
const ResumeCard = ({ cv, onPreview, onEdit, onDelete, onCopy }) => {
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
              Dodano: {new Date(cv.createdAt).toLocaleDateString()}
            </p>
          </div>
          <img
            src={cv.imagePath}
            alt="Zdjęcie z CV"
            className="resumeCard__photo"
          />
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
