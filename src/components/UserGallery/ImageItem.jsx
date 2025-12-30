function ImageItem({ image, handleDelete, onClick }) {
  return (
    <div key={image.id} className="gallery__item">
      <img src={image.image_path} alt="User upload" />
      <p>Wgrano: {new Date(image.uploaded_at).toLocaleDateString()}</p>
      <button onClick={() => handleDelete(image.id)}>Usuń</button>
      {/* <button onClick={onClick}>Usuń</button> */}
    </div>
  );
}

export default ImageItem;
