// Step1 - image selection
import "./Step.css";

import useImage from "../../hooks/useImage";
import GalleryList from "../UserGallery/GalleryList";
import UploadImageCompact from "../UploadImageCompact/UploadImageCompact";
import CloseIcon from "@mui/icons-material/Close";
import ButtonApp from "../ButtonApp/ButtonApp";
function Step1({ onSelectedImage, formData }) {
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
      selectedImage: {}, // Resetujemy do pustego obiektu
    });
  };
  return (
    <div>
      <div className="step1__header">
        {!formData.selectedImage?.id ? (
          <p className="step-info">
            Wybierz zdjęcie ze swojej galerii lub wgraj nowe. Możesz też pominąć
            ten krok, aby stworzyć CV bez zdjęcia.
          </p>
        ) : (
          <div className="step1__selected-info">
            <span>Wybrano zdjęcie do dokumentu</span>
            {formData.selectedImage?.imagePath && <img src={formData.selectedImage?.imagePath} />}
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
        // selectImage={onSelectedImage}
        selectImage={handleImagePick}
        handleDelete={handleDelete}
        selectedImageId={formData.selectedImage?.id}
      />
    </div>
  );
}

export default Step1;
