//fetchfunctions.jsx
import { SET_PERSONAL_DATA } from "../state/actionTypes";

import { getPersonalData } from "../api/personalFunctions";

// ============================================================
// POBRANIE DANYCH PERSONALNYCH
// ============================================================
//
// forceServer = true
//
// używane podczas pierwszej inicjalizacji użytkownika.
//
// Wtedy getPersonalData nie może zwrócić starego cache,
// jeżeli GET z serwera się nie powiedzie.
// ============================================================

export const fetchPersonalData = async (dispatch, forceServer = false) => {
  try {
    const data = await getPersonalData(forceServer);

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

// // src/api/fetchFunctions.jsx

// import { SET_PERSONAL_DATA } from "../state/actionTypes";
// import { getPersonalData } from "../api/personalFunctions";

// // ============================================================
// // POBRANIE DANYCH PERSONALNYCH
// // ============================================================
// //
// // forceServer = true
// //
// // używane podczas pierwszej inicjalizacji użytkownika.
// //
// // Wtedy getPersonalData nie może zwrócić starego cache,
// // jeżeli GET z serwera się nie powiedzie.
// // ============================================================

// export const fetchPersonalData = async (dispatch, forceServer = false) => {
//   try {
//     const data = await getPersonalData(forceServer);

//     const rawList = Array.isArray(data) ? data : data ? [data] : [];

//     const personalData = rawList.map((item) => ({
//       ...item,

//       id: item.id || item._id || "current",

//       firstName: item.first_name || item.firstName || "",

//       lastName: item.last_name || item.lastName || "",

//       email: item.email || "",

//       phone: item.phone || "",

//       city: item.city || "",
//     }));

//     dispatch({
//       type: SET_PERSONAL_DATA,

//       payload: personalData,
//     });

//     return personalData;
//   } catch (err) {
//     console.error("Nie udało się pobrać danych personalnych", err);

//     throw err;
//   }
// };
