import { combineReducers } from "./combine";
//reducers and state
import { alertReducer, initialAlertState } from "./reducers/alert";
import { initialUserState, userReducer } from "./reducers/user";
import {
  initialGlobalLoadingState,
  globalLoadingReducer,
} from "./reducers/globalLoading";
import {
  initialIsRegisterState,
  isRegisterReducer,
} from "./reducers/isRegister";
import { dialogReducer, initialDialogState } from "./reducers/dialog";
import {
  initialPersonalData,
  personalDataReducer,
} from "./reducers/personalData";
import { initialImagesState, imagesReducer } from "./reducers/images";
import {
  initialStatePreferences,
  preferencesReducer,
} from "./reducers/preferences";
export const initialState = {
  user: initialUserState,
  alert: initialAlertState,
  globalLoading: initialGlobalLoadingState,
  isRegister: initialIsRegisterState,
  dialog: initialDialogState,
  personalData: initialPersonalData,
  images: initialImagesState,
  preferences: initialStatePreferences,
};

export const rootReducer = combineReducers({
  user: userReducer,
  alert: alertReducer,
  globalLoading: globalLoadingReducer,
  isRegister: isRegisterReducer,
  dialog: dialogReducer,
  personalData: personalDataReducer,
  images: imagesReducer,
  preferences: preferencesReducer,
});
