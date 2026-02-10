import { useState } from "react";
import "./PersonalDataList.css";
import {
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
  ALERT_SUCCESS,
  SET_PREFERENCES,
} from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
import { deletePersonalData } from "../../api/personalFunctions";
import { fetchPersonalData } from "../../api/fetchFunctions";

import {
  updateDefaultPersonal,
  fetchPreferences,
} from "../../api/preferencesFunctions";
//components
import PersonalDataEditModal from "../PersonalDataEditModal/PersonalDataEditModal";
import PersonalDataItem from "./PersonalDataItem";

function PersonalDataList() {
  const [editItem, setEditItem] = useState(null);
  const [{ personalData, preferences }, dispatch] = useStateValue();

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
      fetchPersonalData();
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

  const handleSetDefault = async (personalId) => {
    try {
      await updateDefaultPersonal(personalId);
      const freshPrefs = await fetchPreferences();
      dispatch({
        type: SET_PREFERENCES,
        payload: freshPrefs,
      });

      dispatch({
        type: ALERT_SUCCESS,
        item: "Ustawiono jako dane domyślne",
      });
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się ustawić danych domyślnych.",
      });
    }
  };
  return (
    <div className="personalDataList">
      <ul>
        {personalData.map((item) => (
          <PersonalDataItem
            key={item.id}
            item={item}
            isDefault={preferences.defaultPersonalId === item.id}
            onSetDefault={handleSetDefault}
            onEdit={setEditItem}
            onDelete={handleConfirmDelete}
          />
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
