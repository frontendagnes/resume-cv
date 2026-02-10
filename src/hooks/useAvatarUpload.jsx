import { useState } from "react";
import { handleFileUpload } from "../api/imageFunctions"; // używamy istniejącego uploadu
import { upadateUserAvatarApi } from "../api/userFunctions"; // Twoja nowa funkcja PATCH
import { useStateValue } from "../state/StateProvider";
import {
  UPDATE_AVATAR,
  ALERT_SUCCESS,
  ALERT_ERROR,
} from "../state/actionTypes";

function useAvatarUpload() {
  const [_, dispatch] = useStateValue();
  const [preview, setPreview] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRawFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!rawFile) return;

    setLoading(true);
    try {
      // 1. Najpierw wgrywamy plik na serwer/S3 (dostajemy imageId i url)
      const uploadData = await handleFileUpload(rawFile);

      if (uploadData && uploadData.imageId) {
        // 2. Od razu ustawiamy to zdjęcie jako avatar w tabeli users
        const avatarData = await upadateUserAvatarApi(uploadData.imageId);

        // 3. Aktualizujemy Redux (user.avatarUrl)
        dispatch({
          type: UPDATE_AVATAR,
          payload: avatarData.avatarUrl,
        });

        dispatch({
          type: ALERT_SUCCESS,
          item: "Avatar został zaktualizowany!",
        });
        setPreview(null);
        setRawFile(null);
      }
    } catch (err) {
      console.error(err);
      dispatch({ type: ALERT_ERROR, item: "Błąd podczas ustawiania avatara." });
    } finally {
      setLoading(false);
    }
  };

  return {
    preview,
    setPreview,
    handleImageChange,
    handleAvatarSubmit,
    loading,
  };
}

export default useAvatarUpload;
