import { combineReducers } from "./combine";
//reducers and state
import { alertReducer, initialAlertState } from "./reducers/alert";
import { initialUserState, userReducer } from "./reducers/user";

export const initialState = {
  user: initialUserState,
  alert: initialAlertState,
};

export const rootReducer = combineReducers({
  user: userReducer,
  alert: alertReducer,
});
