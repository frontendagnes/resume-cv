import { SET_PERSONAL_DATA} from "../state/actionTypes";
import { getPersonalData } from "./cvFunction";


// personal data fetching
export const fetchPersonalData = async (dispatch) => {
  try {
    const data = await getPersonalData();

    if (data && data.length > 0) {
      dispatch({
        type: SET_PERSONAL_DATA,
        payload: data.map((item) => ({
          id: item.id,
          firstName: item.first_name,
          lastName: item.last_name,
          email: item.email,
          phone: item.phone,
          city: item.city,
        })),
      });
    }
  } catch (err) {
    console.error("Nie udało się pobrać danych personalnych", err);
  }
};
