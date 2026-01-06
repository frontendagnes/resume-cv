import "./UserGallery.css";

import useImage from "../../hooks/useImage";
//components
import GalleryList from "./GalleryList";
import UploadImage from "../UploadImage/UploadImage";
function UserGallery({ isSelect, selectImage }) {
  const {
    handleImageChange,
    handleSubmit,
    handleConfirmDelete: handleDelete,
    images,
    preview,
    loading,
    setPreview,
  } = useImage();
  // console.log(images);

  if (loading) return <p>Ładowanie zdjęć...</p>;

  return (
    <div className="gallery">
      <UploadImage
        handleSubmit={handleSubmit}
        handleImageChange={handleImageChange}
        preview={preview}
        onRemove={() => setPreview(null)}
        loading={loading}
      />
      <GalleryList
        images={images}
        handleDelete={handleDelete}
      />
    </div>
  );
}

export default UserGallery;
