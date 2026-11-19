import { OPEN_DIALOG, CLOSE_DIALOG, DELETE_DIALOG } from "../actionTypes";

export const initialDialogState = {
  open: false,
  title: "",
  content: "",
  actions: null,
};

export const dialogReducer = (state = initialDialogState, action) => {
  switch (action.type) {
    case OPEN_DIALOG:
      return {
        open: true,
        title: action.title || "",
        content: action.item || "",
        actions: action.action || null,
      };

    case DELETE_DIALOG:
      return {
        open: true,
        title: `Usuwanie ${action.title}`,
        content: action.content || `Czy na pewno chcesz usunąć ${action.item}?`,
        actions: action.actions || null,
      };

    case CLOSE_DIALOG:
      return initialDialogState;

    default:
      return state;
  }
};
