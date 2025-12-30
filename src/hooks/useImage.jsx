import { useState, useEffect, useCallback } from "react";
import {
  deleteImage,
  getUserImages,
  handleFileUpload,
} from "../api/imageFunctions";
import { useStateValue } from "../state/StateProvider";
import { DELETE_DIALOG, CLOSE_DIALOG, ALERT_ERROR } from "../state/actionTypes";

function useImage() {
  const [images, setImages] = useState([]);
  const [preview, setPreview] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [{}, dispatch] = useStateValue();

  const loadImages = useCallback(async () => {
    try {
      const data = await getUserImages();
      setImages(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error("Błąd pobierania zdjęć:", err);
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRawFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // e może być opcjonalne
    if (!rawFile) return;

    setLoading(true);
    try {
      const data = await handleFileUpload(rawFile);
      if (data && data.url) {
        const newImage = {
          id: data.imageId,
          image_path: data.url,
          uploaded_at: new Date().toISOString(),
        };
        setImages((prev) => [newImage, ...prev]);
        setPreview(null);
        setRawFile(null);
      }
    } catch (err) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się wgrać zdjęcia.",
      });
    } finally {
      setLoading(false);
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
      await deleteImage(imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      dispatch({
        type: ALERT_ERROR,
        item: "Nie udało się usunąć zdjęcia.",
      });
    }

    dispatch({ type: CLOSE_DIALOG });
  };

  // Zwracamy wszystko, co może się przydać w komponencie
  return {
    images,
    preview,
    setPreview,
    loading,
    handleImageChange,
    handleSubmit,
    handleConfirmDelete,
    setPreview, // Przydatne do ręcznego resetu
    setRawFile,
  };
}

export default useImage;
