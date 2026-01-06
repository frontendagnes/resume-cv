import { SET_PERSONAL_DATA, DELETE_PERSONAL_DATA,  REMOVE_PERSONAL_DATA } from "../actionTypes.js";

export const initialPersonalData = [];

export const personalDataReducer = (state = initialPersonalData, action) => {
  switch (action.type) {
    case SET_PERSONAL_DATA:
      return action.payload; // ⬅️ TABLICA
    case DELETE_PERSONAL_DATA:
      return [];
    case  REMOVE_PERSONAL_DATA:
      return state.filter((item) => item.id !== action.id);
    default:
      return state;
  }
};