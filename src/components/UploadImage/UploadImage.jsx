import "./UploadImage.css";

import useOnlineStatus from "../../hooks/useOnlineStatus";
//mui
import DeleteIcon from "@mui/icons-material/Delete";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import IconButton from "@mui/material/IconButton";

function UploadImage({
  handleSubmit,
  handleImageChange,
  preview,
  onRemove,
  loading,
}) {
  const isOnline = useOnlineStatus();
  const handleRemove = () => {
    onRemove(null);
    document.getElementById("file-upload").value = "";
  };
  return (
    <div className="uploadImage">
      <form onSubmit={handleSubmit} className="uploadImage__form">
        {/* 1. SEKCJA WYBORU */}
        {/* --- WRAPPER Z ANIMACJĄ --- */}
        <div className="uploadImage__sectionSwitcher">
          {/* SEKCJA ONLINE (Wybór pliku) */}
          <div
            className={`uploadImage__inputSection ${isOnline ? "is-visible" : ""}`}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              id="file-upload"
              className="input-hidden"
              aria-label="Wybierz zdjęcie"
              disabled={!isOnline} // ważne: dezaktywuj input offline
            />
            <label htmlFor="file-upload" className="custom-file-upload">
              <CloudUploadIcon /> Wybierz zdjęcie
            </label>
          </div>

          {/* SEKCJA OFFLINE (Komunikat) */}
          <div
            className={`uploadImage__offline ${!isOnline ? "is-visible" : ""}`}
          >
            Offline: dodanie nowego zdjęcia nie jest możliwe
          </div>
        </div>

        {/* 2. SEKCJA PODGLĄDU (pojawia się pod przyciskiem wyboru) */}
        {preview && (
          <div className="preview-container">
            <div className="preview-image-wrapper">
              <img src={preview} alt="Podgląd" className="resume-image" />
              <div className="preview-delete-overlay">
                <IconButton
                  onClick={handleRemove}
                  size="small"
                  sx={{
                    backgroundColor: "var(--white)",
                    "&:hover": { backgroundColor: "#fee" },
                  }}
                  aria-label="Usuń podgląd zdjęcia"
                >
                  <DeleteIcon sx={{ color: "#d32f2f" }} />
                </IconButton>
              </div>
            </div>
          </div>
        )}

        {/* 3. SEKCJA ZATWIERDZENIA (na samym dole) */}
        <div className="uploadImage__submitSection">
          <button
            type="submit"
            className="upload-submit-btn"
            disabled={!preview || loading}
          >
            Wgraj zdjęcie
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadImage;
