import "./UserGallery.css";

import useImage from "../../hooks/useImage";
//components
import GalleryList from "./GalleryList";
import UploadImage from "../UploadImage/UploadImage";

function UserGallery() {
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
      <GalleryList images={images} handleDelete={handleDelete} />
    </div>
  );
}

export default UserGallery;
