// Step1 - image selection
// biome-ignore assist/source/organizeImports: imports are intentionally grouped by section
import { useCallback } from "react"; // Dodano useCallback
import "./Step.css";
import useImage from "../../hooks/useImage";
import useOnlineStatus from "../../hooks/useOnlineStatus";
import { useStateValue } from "../../state/StateProvider";
import { ALERT_ERROR } from "../../state/actionTypes";
//mui
import ImageIcon from "@mui/icons-material/Image";
//components
import ButtonApp from "../ButtonApp/ButtonApp";
import UploadImageCompact from "../UploadImageCompact/UploadImageCompact";
import GalleryList from "../UserGallery/GalleryList";
import Step1Header from "./SubComponents/Step1Header";

function StepImage({ onSelectedImage, formData }) {
  const [{ preferences }, dispatch] = useStateValue();
  const isOnline = useOnlineStatus();
  const { handleConfirmDelete: handleDelete, images } = useImage();

  // Używamy useCallback, aby referencja funkcji była stała
  const handleImagePick = useCallback(
    (imageObj) => {
      onSelectedImage((prev) => ({
        ...prev,
        selectedImage: { id: imageObj.id, imagePath: imageObj.imagePath },
      }));
    },
    [onSelectedImage],
  );
  const handleCompactImagePick = (imageObj) => {
    if (!isOnline) {
      dispatch({
        type: ALERT_ERROR,
        item: "Brak połączenia z internetem. Spróbuj ponownie później.",
      });
      return;
    }
    handleImagePick(imageObj);
  };
  const clearSelection = useCallback(() => {
    onSelectedImage((prev) => ({
      ...prev,
      selectedImage: {},
    }));
  }, [onSelectedImage]);

  const handleAutofillImage = useCallback(() => {
    if (preferences.defaultImageId && preferences.defaultImageUrl) {
      onSelectedImage((prev) => ({
        ...prev,
        selectedImage: {
          id: preferences.defaultImageId,
          imagePath: preferences.defaultImageUrl,
        },
      }));
    } else {
      alert("Nie masz ustawionego domyślnego zdjęcia w profilu.");
    }
  }, [onSelectedImage, preferences]);

  return (
    <div className="step-defautlChose">
      <Step1Header formData={formData} clearSelection={clearSelection} />

      {!formData.selectedImage?.id && preferences.defaultImageId && (
        <ButtonApp
          text="Użyj zdjęcia profilowego"
          onClick={handleAutofillImage}
          variant="secondary"
          style={{ marginBottom: "15px" }}
          className="defaultBtn"
          startIcon={<ImageIcon color="secondary" />}
        />
      )}

      <UploadImageCompact
        isOnline={isOnline}
        onUploaded={(img) =>
          handleCompactImagePick({ id: img.id, imagePath: img.image_path })
        }
      />

      <GalleryList
        isSelect
        images={images}
        selectImage={handleImagePick}
        handleDelete={handleDelete}
        selectedImageId={formData.selectedImage?.id}
        defaultImageId={preferences.defaultImageId}
      />
    </div>
  );
}

export default StepImage;
