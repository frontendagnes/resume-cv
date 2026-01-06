// Step1 - image selection

import "./Step.css";

import useImage from "../../hooks/useImage";
import GalleryList from "../UserGallery/GalleryList";

function Step1({ onSelectImage, selectedImage }) {
  const { handleConfirmDelete: handleDelete, images } = useImage();

  return (
    <div>
      <GalleryList
        isSelect
        images={images}
        selectImage={onSelectImage}
        handleDelete={handleDelete}
        selectedImageId={selectedImage?.id}
      />
    </div>
  );
}

export default Step1;
