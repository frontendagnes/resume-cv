import "./UserGallery.css";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
function EmptyContainer() {
  return (
    <div className="empty-state-container">
      <div className="arrow-indicator">
        <span className="arrow-symbol">↑</span>
      </div>
      <div className="gallery__empty-state">
        <div className="empty-state__icon">
          <CloudUploadIcon
            sx={{ fontSize: 60, color: "var(--border-light)" }}
          />
        </div>
        <h4>Twoja galeria jest pusta</h4>
        <p>Skorzystaj z formularza powyżej, aby dodać zdjęcia.</p>
      </div>
    </div>
  );
}

export default EmptyContainer