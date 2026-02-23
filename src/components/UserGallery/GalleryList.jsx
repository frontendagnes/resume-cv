import ImageItem from "./ImageItem";
import EmptyContainer from "./EmptyContainer";

function GalleryList({
  images,
  handleDelete,
  isSelect,
  selectImage,
  selectedImageId,
  // onSetDefault,
  defaultImageId,
}) {
  return (
    <>
      {images.length > 0 && <h3>Twoje zapisane zdjęcia</h3>}
      <div className="gallery__grid">
        {images.length > 0 ? (
          images.map((image) => (
            <ImageItem
              key={image.id}
              image={image}
              handleDelete={handleDelete}
              isSelect={isSelect}
              selectImage={selectImage}
              isSelected={image.id === selectedImageId}
              // onSetDefault={onSetDefault}
              isDefault={image.id === defaultImageId}
            />
          ))
        ) : (
          <EmptyContainer />
        )}
      </div>
    </>
  );
}

export default GalleryList;
