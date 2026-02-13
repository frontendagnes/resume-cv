// Step1 - image selection
import "./Step.css";
import { handleImageDefaultChange } from "../../utility/preferenceHelpers";
import { useStateValue } from "../../state/StateProvider";
import useImage from "../../hooks/useImage";
import GalleryList from "../UserGallery/GalleryList";
import UploadImageCompact from "../UploadImageCompact/UploadImageCompact";
import CloseIcon from "@mui/icons-material/Close";
import ButtonApp from "../ButtonApp/ButtonApp";

function Step1({ onSelectedImage, formData }) {
  const [{ preferences }, dispatch] = useStateValue();
  const { handleConfirmDelete: handleDelete, images } = useImage();
  const handleImagePick = (imageObj) => {
    onSelectedImage({
      ...formData,
      selectedImage: { id: imageObj.id, imagePath: imageObj.imagePath },
    });
  };
  const clearSelection = () => {
    onSelectedImage({
      ...formData,
      selectedImage: {},
    });
  };

  const handleAutofillImage = () => {
    if (preferences.defaultImageId && preferences.defaultImageUrl) {
      onSelectedImage({
        ...formData,
        selectedImage: {
          id: preferences.defaultImageId,
          imagePath: preferences.defaultImageUrl,
        },
      });
    } else {
      alert("Nie masz ustawionego domyślnego zdjęcia w profilu.");
    }
  };

  // const handleSetDefault = async (imageId) => {
  //   handleImageDefaultChange(imageId, dispatch);
  // };
  return (
    <div>
      <div className="step1__header">
        {!formData.selectedImage?.id && preferences.defaultImageId && (
          <ButtonApp
            text="Użyj zdjęcia profilowego"
            onClick={handleAutofillImage}
            variant="secondary"
            style={{ marginBottom: "15px" }}
          />
        )}
        {!formData.selectedImage?.id ? (
          <p className="step-info">
            Wybierz zdjęcie ze swojej galerii lub wgraj nowe. Możesz też pominąć
            ten krok, aby stworzyć CV bez zdjęcia.
          </p>
        ) : (
          <div className="step1__selected-info">
            <span>Wybrano zdjęcie do dokumentu</span>
            {formData.selectedImage?.imagePath && (
              <img src={formData.selectedImage?.imagePath} />
            )}
            <ButtonApp
              onClick={clearSelection}
              text="Usuń z CV"
              variant="outline"
              startIcon={<CloseIcon />}
              style={{ height: "35px", fontSize: "0.8rem" }}
            />
          </div>
        )}
      </div>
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
        // onSetDefault={handleSetDefault}
      />
    </div>
  );
}

export default Step1;
