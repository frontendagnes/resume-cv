//mui
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
//components
import Tooltip from "../Tooltip/Tooltip";

function PersonalDataItem({ item, isDefault, onSetDefault, onEdit, onDelete }) {
  return (
    <li key={item.id} className={isDefault ? "item--default" : ""}>
      <div>
        {item.firstName} {item.lastName} {item.email} {item.phone} {item.city}
      </div>

      <div className="personalDataList__actions">
        {isDefault && <span className="default-badge">DOMYŚLNE</span>}
        <Tooltip
          text={isDefault ? "To są dane domyślne" : "Ustaw jako domyślne"}
        >
          <div
            className={`personalDataList__icon ${isDefault ? "icon--active" : ""}`}
            onClick={() => !isDefault && onSetDefault(item.id)}
          >
            {isDefault ? <StarIcon color="primary" /> : <StarBorderIcon />}
          </div>
        </Tooltip>

        <Tooltip text="Edytuj dane">
          <div className="personalDataList__icon">
            <EditIcon onClick={() => onEdit(item)} />
          </div>
        </Tooltip>

        <Tooltip text="Usuń dane">
          <div className="personalDataList__icon personalDataList__icon--error">
            <DeleteIcon onClick={() => onDelete(item.id)} />
          </div>
        </Tooltip>
      </div>
    </li>
  );
}

export default PersonalDataItem;
