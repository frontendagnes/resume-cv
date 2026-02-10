// preferencesActions.js lub preferencesFunctions.js
import {
  updateDefaultImage,
  fetchPreferences,
} from "../api/preferencesFunctions";
import {
  SET_PREFERENCES,
  ALERT_SUCCESS,
  ALERT_ERROR,
} from "../state/actionTypes";

export const handleImageDefaultChange = async (imageId, dispatch) => {
  try {
    // 1. Zapisujemy w bazie
    await updateDefaultImage(imageId);

    // 2. Pobieramy świeży obiekt preferencji (żeby mieć aktualny URL i ID w Reduxie)
    const freshPrefs = await fetchPreferences();

    // 3. Aktualizujemy stan globalny preferencji
    dispatch({
      type: SET_PREFERENCES,
      payload: freshPrefs,
    });

    // 4. Powiadomienie dla użytkownika
    dispatch({
      type: ALERT_SUCCESS,
      item: "Zdjęcie domyślne zostało zaktualizowane",
    });

    return true;
  } catch (error) {
    console.error("Błąd podczas ustawiania zdjęcia:", error);
    dispatch({
      type: ALERT_ERROR,
      item: "Błąd podczas ustawiania zdjęcia domyślnego.",
    });
    return false;
  }
};
