import "./UserGallery.css";

import useImage from "../../hooks/useImage";
import { useStateValue } from "../../state/StateProvider";
//components
import GalleryHero from "./GalleryHero/GalleryHero";
import GalleryList from "./GalleryList";
function UserGallery() {
  const [{ preferences }] = useStateValue();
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
      <GalleryHero
        handleSubmit={handleSubmit}
        handleImageChange={handleImageChange}
        preview={preview}
        setPreview={setPreview}
        uploadLoading={uploadLoading}
        images={images}
      />
      {/* <UploadImage
        handleSubmit={handleSubmit}
        handleImageChange={handleImageChange}
        preview={preview}
        onRemove={() => setPreview(null)}
        loading={uploadLoading}
      /> */}
      <div className="gallery__list">
        <GalleryList
          images={images}
          handleDelete={handleDelete}
          defaultImageId={preferences.defaultImageId} // Przekazujemy ID domyślnego
        />
      </div>
    </div>
  );
}

export default UserGallery;
