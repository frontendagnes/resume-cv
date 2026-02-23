// Step1 - image selection
import { useCallback } from "react"; // Dodano useCallback
import "./Step.css";
import { useStateValue } from "../../state/StateProvider";
import useImage from "../../hooks/useImage";
//mui
import ImageIcon from "@mui/icons-material/Image";
//components
import GalleryList from "../UserGallery/GalleryList";
import UploadImageCompact from "../UploadImageCompact/UploadImageCompact";
import ButtonApp from "../ButtonApp/ButtonApp";
import Step1Header from "./SubComponents/Step1Header";

function StepImage({ onSelectedImage, formData }) {
  const [{ preferences }] = useStateValue();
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
          startIcon={<ImageIcon color="secondary"/>}
        />
      )}

      <UploadImageCompact
        onUploaded={(img) =>
          handleImagePick({ id: img.id, imagePath: img.image_path })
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
