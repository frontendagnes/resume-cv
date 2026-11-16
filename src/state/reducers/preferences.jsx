import {DELETE_PREFERENCES, SET_PREFERENCES  } from "../actionTypes";

export const initialStatePreferences = {
  defaultPersonalId: null,
  defaultImageId: null,
  firstName: "",
  lastName: "",
  userEmail: "", // zmieniona nazwa, żeby nie gryzła się z email usera
  phone: "",
  city: "",
  defaultImageUrl: null,
};

export const preferencesReducer = (state = initialStatePreferences, action) => {
  switch (action.type) {
    case SET_PREFERENCES:
      return {
        defaultPersonalId: action.payload.default_personal_id,
        defaultImageId: action.payload.default_image_id,
        firstName: action.payload.first_name || "",
        lastName: action.payload.last_name || "",
        userEmail: action.payload.email || "",
        phone: action.payload.phone || "",
        city: action.payload.city || "",
        defaultImageUrl: action.payload.default_image_url || null,
      };
    case DELETE_PREFERENCES:
      return initialStatePreferences;
    default:
      return state;
  }
};
