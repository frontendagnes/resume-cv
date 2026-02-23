import { useStateValue } from "../state/StateProvider";
import { setAvatarFromGalleryApi } from "../api/userFunctions.jsx";
import { updateDefaultImage } from "../api/preferencesFunctions.jsx";
import {
  UPDATE_AVATAR,
  ALERT_SUCCESS,
  ALERT_ERROR,
} from "../state/actionTypes.js";

function useAvatarActions() {
  const [, dispatch] = useStateValue();

  const setAsAvatar = async (imageId) => {
    try {
      const data = await setAvatarFromGalleryApi(imageId);
      await updateDefaultImage(imageId);

      dispatch({
        type: UPDATE_AVATAR,
        payload: data.avatarUrl,
      });

      dispatch({
        type: ALERT_SUCCESS,
        item: "Ustawiono zdjęcie profilowe!",
      });
    } catch {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się ustawić avatara.",
      });
    }
  };

  return { setAsAvatar };
}

export default useAvatarActions;
