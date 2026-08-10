import { SET_PERSONAL_DATA } from "../state/actionTypes";
import { getPersonalData } from "../api/personalFunctions";

export const fetchPersonalData = async (dispatch) => {
  try {
    const data = await getPersonalData();

    const rawList = Array.isArray(data) ? data : data ? [data] : [];

    const personalData = rawList.map((item) => ({
      ...item,

      id: item.id || item._id || "current",

      firstName: item.first_name || item.firstName || "",

      lastName: item.last_name || item.lastName || "",

      email: item.email || "",
      phone: item.phone || "",
      city: item.city || "",
    }));

    dispatch({
      type: SET_PERSONAL_DATA,
      payload: personalData,
    });

    return personalData;
  } catch (err) {
    console.error("Nie udało się pobrać danych personalnych", err);

    throw err;
  }
};

// // src/services/fetchFunctions.jsx

// import { SET_PERSONAL_DATA } from "../state/actionTypes";
// import { getPersonalData } from "./personalFunctions";

// // Pobiera dane osobowe i odświeża stan aplikacji
// export const fetchPersonalData = async (dispatch) => {
//   try {
//     const data = await getPersonalData();

//     // Zabezpieczenie: konwersja do tablicy niezależnie od odpowiedzi z API
//     const rawList = Array.isArray(data) ? data : data ? [data] : [];

//     const personalData = rawList.map((item) => ({
//       id: item.id,
//       firstName: item.first_name || item.firstName,
//       lastName: item.last_name || item.lastName,
//       email: item.email,
//       phone: item.phone,
//       city: item.city,
//     }));

//     dispatch({
//       type: SET_PERSONAL_DATA,
//       payload: personalData,
//     });
//   } catch (err) {
//     console.error("Nie udało się pobrać danych personalnych", err);
//     throw err; // Przekazanie błędu dalej, aby komponenty mogły używać np. await fetchPersonalData(dispatch)
//   }
// };
