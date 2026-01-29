import { useState } from "react";
import "./PersonalDataList.css";
import {
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
  ALERT_SUCCESS,
} from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
import { deletePersonalData } from "../../api/personalFunctions";
//mui
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { fetchPersonalData } from "../../api/fetchFunctions";
import PersonalDataEditModal from "../PersonalDataEditModal/PersonalDataEditModal";
//components
import Tooltip from "../Tooltip/Tooltip";
function PersonalDataList() {
  const [editItem, setEditItem] = useState(null);
  const [{ personalData }, dispatch] = useStateValue();

  const handleConfirmDelete = (personaId) => {
    dispatch({
      type: DELETE_DIALOG,
      title: "Danych Personalnych",
      item: "dane wraz z powiązanymi CV",
      actions: () => handleDelete(personaId),
    });
  };

  const handleDelete = async (personalId) => {
    try {
      await deletePersonalData(personalId);
      fetchPersonalData(dispatch);
      dispatch({
        type: ALERT_SUCCESS,
        item: "Dane osobowe zostały pomyslnie usunięte",
      });
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się usunąć danych osobowych.",
      });
    }
    dispatch({ type: CLOSE_DIALOG });
  };
  return (
    <div className="personalDataList">
      <ul>
        {personalData.map((item) => (
          <li key={item.id}>
            <div>
              {item.firstName} {item.lastName} {item.phone} {item.email}{" "}
              {item.city}
            </div>
            <div className="personalDataList__actions">
              <Tooltip text="Edytuj dane">
                <div className="personalDataList__icon">
                  <EditIcon onClick={() => setEditItem(item)} />
                </div>
              </Tooltip>
              <Tooltip text="Usuń dane">
                <div className="personalDataList__icon personalDataList__icon--error">
                  <DeleteIcon onClick={() => handleConfirmDelete(item.id)} />
                </div>
              </Tooltip>
            </div>
          </li>
        ))}
      </ul>
      {editItem && (
        <PersonalDataEditModal
          data={editItem}
          onClose={() => setEditItem(null)}
        />
      )}
    </div>
  );
}

export default PersonalDataList;
