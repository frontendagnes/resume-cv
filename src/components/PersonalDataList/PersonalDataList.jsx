import { useState } from "react";
import "./PersonalDataList.css";
import {
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
  ALERT_SUCCESS,
  SET_PREFERENCES,
} from "../../state/actionTypes";
import usePagination from "../../hooks/usePagination";
import { useStateValue } from "../../state/StateProvider";
import { deletePersonalData } from "../../api/personalFunctions";
import { fetchPersonalData } from "../../api/fetchFunctions";
import {
  updateDefaultPersonal,
  fetchPreferences,
} from "../../api/preferencesFunctions";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
//components
import PersonalDataEditModal from "../PersonalDataEditModal/PersonalDataEditModal";
import PersonalDataItem from "./PersonalDataItem";
import PaginationUX from "../PaginationUX/PaginationUX";
function PersonalDataList() {
  const [editItem, setEditItem] = useState(null);
  const [{ personalData, preferences }, dispatch] = useStateValue();
  const isOnline = useOnlineStatus();

  const ITEM_PER_PAGE =
    parseInt(import.meta.env.VITE_APP_ITEM_PER_PAGE, 10) || 4;

  const { currentPage, currentPageData, totalPages, handlePageChange } =
    usePagination(personalData, ITEM_PER_PAGE);

  const handleConfirmDelete = (personaId) => {
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "W trybie offline nie można usuwać danych osobowych. Proszę połączyć się z internetem i spróbować ponownie.",
      });
      return;
    }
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
      await fetchPersonalData(dispatch);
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
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "W trybie offline nie można ustawiać danych domyślnych. Proszę połączyć się z internetem i spróbować ponownie.",
      });
      return;
    }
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
      <ul
        key={currentPage}
        className="personalDataList__items personalDataList__items--animated"
      >
        {currentPageData.map((item) => (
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
      <PaginationUX
        totalPages={totalPages}
        currentPage={currentPage}
        handlePageChange={handlePageChange}
        size="small"
      />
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
