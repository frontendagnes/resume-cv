// Step1 - image selection

import "./Step.css";

import useImage from "../../hooks/useImage";
import GalleryList from "../UserGallery/GalleryList";
import UploadImageCompact from "../UploadImageCompact/UploadImageCompact";

function Step1({ onSelectImage, selectedImage, onSelectedImage }) {
  const { handleConfirmDelete: handleDelete, images } = useImage();

  return (
    <div>
      <UploadImageCompact
        onUploaded={(image) => {
          onSelectedImage({
            id: image.id,
            imagePath: image.image_path,
          });
        }}
      />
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
