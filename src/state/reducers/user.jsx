import { SET_USER, DELETE_USER } from "../actionTypes";
export const initialUserState = {
  email: null,
  username: null,
  userId: null,
  isLoggedIn: false,
};

export const userReducer = (state = initialUserState, action) => {
  switch (action.type) {
    case SET_USER:
      return {
        ...state,
        email: action.email,
        username: action.username,
        userId: action.userId,
        isLoggedIn: true,
      };
    case DELETE_USER:
      return {
        ...state,
        email: null,
        username: null,
        userId: null,
        isLoggedIn: false,
      };
    default:
      return state;
  }
};