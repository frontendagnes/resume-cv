import DeleteIcon from "@mui/icons-material/Delete";

function ImageItem({ image, handleDelete, isSelect, selectImage, isSelected }) {
  const handleSelect = () => {
    if (!isSelect || typeof selectImage !== "function") return;

    selectImage({
      id: image.id,
      imagePath: image.image_path,
    });
  };

  return (
    <div
      className={`gallery__item ${isSelected ? "selected" : ""}`}
      onClick={handleSelect}
    >
      <img src={image.image_path} alt="User upload" />
      <p>Wgrano: {new Date(image.uploaded_at).toLocaleDateString()}</p>
      <div className="imageItem__actions">
        {isSelect && typeof selectImage === "function" && (
          <button
            type="button"
            onClick={() =>
              selectImage({ id: image.id, imagePath: image.image_path })
            }
          >
            Wybierz zdjęcie
          </button>
        )}
        <DeleteIcon
          sx={{ color: "var(--error)", cursor: "pointer" }}
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(image.id);
          }}
          titleAccess="Usuń zdjęcie"
        />
      </div>
    </div>
  );
}

export default ImageItem;
