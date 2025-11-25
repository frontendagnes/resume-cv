import { SET_IS_REGISTER, UNSET_IS_REGISTER } from "../actionTypes";
export const initialIsRegisterState = false;

export const isRegisterReducer = (state = initialIsRegisterState, action) => {
  switch (action.type) {
    case SET_IS_REGISTER:
      return true;
    case UNSET_IS_REGISTER:
      return false;
    default:
      return state;
  }
};