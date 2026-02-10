// reducer.js
import {
  SET_IMAGES,
  ADD_IMAGE,
  REMOVE_IMAGE,
  DELETE_IMAGE,
} from "../actionTypes";

export const initialImagesState = [];

export const imagesReducer = (state = initialImagesState, action) => {
  switch (action.type) {
    case SET_IMAGES:
      return action.images;

    case ADD_IMAGE:
      return [action.image, ...state]; // POPRAWKA: state to już tablica, nie state.images

    case REMOVE_IMAGE:
      return state.filter((img) => img.id !== action.imageId); // POPRAWKA: state zamiast action.images

    case DELETE_IMAGE:
      return initialImagesState;

    default:
      return state;
  }
};

export default imagesReducer;
