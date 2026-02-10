import { DELETE_USER, SET_USER, UPDATE_AVATAR } from "../actionTypes";
export const initialUserState = {
  email: null,
  username: null,
  userId: null,
  avatarUrl: null,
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
        avatarUrl: action.avatarUrl,
        isLoggedIn: true,
      };
    case UPDATE_AVATAR:
      return { ...state, avatarUrl: action.payload };

    case DELETE_USER:
      return initialUserState;
    default:
      return state;
  }
};
