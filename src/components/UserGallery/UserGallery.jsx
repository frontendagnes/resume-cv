import "./UserGallery.css";
import UploadImage from "../UploadImage/UploadImage";
import useImage from "../../hooks/useImage";
//mui
import EmptyContainer from "./EmptyContainer";
import ImageItem from "./ImageItem";
function UserGallery() {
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
      {images.length > 0 && <h3>Twoje zapisane zdjęcia</h3>}
      <div className="gallery__grid">
        {images.length > 0 ? (
          images.map((image) => (
            <ImageItem
              key={image.id}
              image={image}
              handleDelete={handleDelete}
            />
          ))
        ) : (
          <EmptyContainer />
        )}
      </div>
    </div>
  );
}

export default UserGallery;
