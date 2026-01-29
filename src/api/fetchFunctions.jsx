import { SET_PERSONAL_DATA } from "../state/actionTypes";
import { getPersonalData } from "./personalFunctions";

// personal data fetching
export const fetchPersonalData = async (dispatch) => {
  try {
    const data = await getPersonalData();

    // ✅ Mapuj dane lub zwróć pustą tablicę
    const personalData = (data || []).map((item) => ({
      id: item.id,
      firstName: item.first_name,
      lastName: item.last_name,
      email: item.email,
      phone: item.phone,
      city: item.city,
    }));

    dispatch({
      type: SET_PERSONAL_DATA,
      payload: personalData,
    });
  } catch (err) {
    console.error("Nie udało się pobrać danych personalnych", err);
  }
};