//mui
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PushPinIcon from "@mui/icons-material/PushPin";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
//components
import Tooltip from "../Tooltip/Tooltip";

function PersonalDataItem({ item, isDefault, onSetDefault, onEdit, onDelete }) {
  return (
    <li key={item.id} className={isDefault ? "item--default" : ""}>
      <div>
        <span className="item-name">
          {item.firstName} {item.lastName}
          <span>♦</span>
        </span>
        <span className="item-detail">
          {item.email} <span>♦</span>
        </span>
        <span className="item-detail">
          {item.phone}
          <span>♦</span>
        </span>
        <span className="item-detail">
          {item.city}
          <span>♦</span>
        </span>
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
            {isDefault ? <PushPinIcon /> : <PushPinOutlinedIcon />}
          </div>
        </Tooltip>

        <Tooltip text="Edytuj dane">
          <div
            onClick={() => onEdit(item)}
            className="personalDataList__icon personalDataList__icon--edit"
          >
            <EditIcon />
          </div>
        </Tooltip>

        <Tooltip text="Usuń dane">
          <div
            onClick={() => onDelete(item.id)}
            className="personalDataList__icon personalDataList__icon--error"
          >
            <DeleteIcon />
          </div>
        </Tooltip>
      </div>
    </li>
  );
}

export default PersonalDataItem;
