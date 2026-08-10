// src/hooks/useImage.js
import { useState, useEffect, useCallback } from "react";
import {
  deleteImage,
  getUserImages,
  handleFileUpload,
} from "../api/imageFunctions";
import { useStateValue } from "../state/StateProvider";
import {
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
  SET_IMAGES,
  ADD_IMAGE,
  REMOVE_IMAGE,
} from "../state/actionTypes";

function useImage() {
  const [{ images }, dispatch] = useStateValue();
  const [preview, setPreview] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  const loadImages = useCallback(async () => {
    setListLoading(true);
    try {
      const data = await getUserImages();
      const imagesList = Array.isArray(data) ? data : data ? [data] : [];

      dispatch({
        type: SET_IMAGES,
        images: imagesList,
      });
    } catch (err) {
      console.error("Błąd pobierania zdjęć:", err);
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się pobrać zdjęć.",
      });
    } finally {
      setListLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (images.length === 0) {
      loadImages();
    }
  }, [loadImages]);

  const handleImageChange = (e) => {
    const file = e.target.files ? e.target.files[0] : e;
    if (file) {
      setRawFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!rawFile && !preview) return null;

    setUploadLoading(true);
    try {
      let serverData = null;

      // Próba wysłania pliku na backend jeśli jest sieć
      if (navigator.onLine && rawFile) {
        serverData = await handleFileUpload(rawFile);
      }

      // Budujemy bezpieczny obiekt zdjęcia kompatybilny z online i offline
      const newImage = {
        id: serverData?.imageId || `img_temp_${Date.now()}`,
        image_path: serverData?.url || preview, // Jeśli offline, używa Base64 (preview)
        previewUrl: preview, // Gwarantuje widoczność w podglądzie offline
        uploaded_at: new Date().toISOString(),
        isPendingSync: !serverData, // Flaga informująca, że wysyłka nastąpi po powrocie sieci
      };

      dispatch({
        type: ADD_IMAGE,
        image: newImage,
      });

      return newImage;
    } catch (err) {
      // Jeśli wysyłka HTTP się wysypie (np. utrata połączenia w trakcie uploadu),
      // zwracamy chociaż lokalny podgląd, by nie kasować wybranego zdjęcia użytkownikowi
      if (preview) {
        const fallbackImage = {
          id: `img_temp_${Date.now()}`,
          image_path: preview,
          previewUrl: preview,
          uploaded_at: new Date().toISOString(),
          isPendingSync: true,
        };
        return fallbackImage;
      }

      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się wgrać zdjęcia.",
      });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleConfirmDelete = async (imageId) => {
    dispatch({
      type: DELETE_DIALOG,
      title: "zdjęcia",
      item: "zdjęcie",
      actions: () => handleDelete(imageId),
    });
  };

  const handleDelete = async (imageId) => {
    try {
      if (navigator.onLine && !String(imageId).startsWith("img_temp_")) {
        await deleteImage(imageId);
      }
      dispatch({
        type: REMOVE_IMAGE,
        imageId: imageId,
      });
    } catch (err) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się usunąć zdjęcia.",
      });
    }
    dispatch({ type: CLOSE_DIALOG });
  };

  const clearPreview = () => {
    setPreview(null);
    setRawFile(null);
  };

  return {
    loadImages,
    images,
    preview,
    clearPreview,
    setPreview,
    uploadLoading,
    listLoading,
    handleImageChange,
    handleSubmit,
    handleConfirmDelete,
    setRawFile,
  };
}

export default useImage;

// import { useState, useEffect, useCallback } from "react";
// import {
//   deleteImage,
//   getUserImages,
//   handleFileUpload,
// } from "../api/imageFunctions";
// import { useStateValue } from "../state/StateProvider";
// import {
//   DELETE_DIALOG,
//   CLOSE_DIALOG,
//   ALERT_ERROR,
//   SET_IMAGES,
//   ADD_IMAGE,
//   REMOVE_IMAGE,
// } from "../state/actionTypes";

// function useImage() {
//   const [{ images }, dispatch] = useStateValue();
//   const [preview, setPreview] = useState(null);
//   const [rawFile, setRawFile] = useState(null);
//   const [uploadLoading, setUploadLoading] = useState(false); // Upload pojedynczego
//   const [listLoading, setListLoading] = useState(false); // Ładowanie listy

//   const loadImages = useCallback(async () => {
//     setListLoading(true);
//     try {
//       const data = await getUserImages();
//       // DEBUGOWANIE - sprawdź co przychodzi z API
//          const imagesList = Array.isArray(data) ? data : data ? [data] : [];

//       dispatch({
//         type: SET_IMAGES,
//         images: imagesList,
//       });
//     } catch (err) {
//       console.error("Błąd pobierania zdjęć:", err);
//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie udało się pobrać zdjęć.",
//       });
//     } finally {
//       setListLoading(false);
//     }
//   }, [dispatch]);

//   useEffect(() => {
//     if (images.length === 0) {
//       loadImages();
//     }
//   }, [loadImages]);

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setRawFile(file);
//       const reader = new FileReader();
//       reader.onloadend = () => setPreview(reader.result);
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleSubmit = async (e) => {
//     if (e) e.preventDefault();
//     if (!rawFile) return;

//     setUploadLoading(true);
//     try {
//       const data = await handleFileUpload(rawFile);
//       if (data && data.url) {
//         const newImage = {
//           id: data.imageId,
//           image_path: data.url,
//           uploaded_at: new Date().toISOString(),
//         };

//         dispatch({
//           type: ADD_IMAGE,
//           image: newImage,
//         });

//         setPreview(null);
//         setRawFile(null);

//         return newImage;
//       }
//     } catch (err) {
//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie udało się wgrać zdjęcia.",
//       });
//     } finally {
//       setUploadLoading(false);
//     }
//   };

//   const handleConfirmDelete = async (imageId) => {
//     dispatch({
//       type: DELETE_DIALOG,
//       title: "zdjęcia",
//       item: "zdjęcie",
//       actions: () => handleDelete(imageId),
//     });
//   };

//   const handleDelete = async (imageId) => {
//     try {
//       await deleteImage(imageId);
//       dispatch({
//         type: REMOVE_IMAGE,
//         imageId: imageId,
//       });
//     } catch (err) {
//       dispatch({
//         type: ALERT_ERROR,
//         item: "Nie udało się usunąć zdjęcia.",
//       });
//     }
//     dispatch({ type: CLOSE_DIALOG });
//   };
// const clearPreview = () =>{
//   setPreview("")
// }
//   return {
//     loadImages,
//     images,
//     preview,
//     clearPreview,
//     setPreview,
//     uploadLoading, // Loading dla uploadu
//     listLoading, // Loading dla listy
//     handleImageChange,
//     handleSubmit,
//     handleConfirmDelete,
//     setRawFile,
//   };
// }

// export default useImage;
