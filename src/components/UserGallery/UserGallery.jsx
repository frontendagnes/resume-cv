import "./UserGallery.css";
// import "./ImageItem.css";
import { handleImageDefaultChange } from "../../utility/preferenceHelpers";
import { useStateValue } from "../../state/StateProvider";
import useImage from "../../hooks/useImage";
//components
import GalleryList from "./GalleryList";
import UploadImage from "../UploadImage/UploadImage";

function UserGallery() {
  const [{ preferences }, dispatch] = useStateValue();
  const {
    handleImageChange,
    handleSubmit,
    handleConfirmDelete: handleDelete,
    images,
    preview,
    uploadLoading, // Zmienione
    listLoading,
    setPreview,
  } = useImage();

  const handleSetDefault = async (imageId) => {
    handleImageDefaultChange(imageId, dispatch);
  };

  if (listLoading) return <p>Ładowanie zdjęć...</p>;

  return (
    <div className="gallery">
      <UploadImage
        handleSubmit={handleSubmit}
        handleImageChange={handleImageChange}
        preview={preview}
        onRemove={() => setPreview(null)}
        loading={uploadLoading}
      />
      <GalleryList
        images={images}
        handleDelete={handleDelete}
        defaultImageId={preferences.defaultImageId} // Przekazujemy ID domyślnego
        // onSetDefault={handleSetDefault}
        // selectedImageId={preferences.defaultImageId}
      />
    </div>
  );
}

export default UserGallery;
