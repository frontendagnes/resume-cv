import "./UploadImage.css";

import useOnlineStatus from "../../hooks/useOnlineStatus";

// MUI
import DeleteIcon from "@mui/icons-material/Delete";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";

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
        <div className="uploadImage__sectionSwitcher">
          {/* SEKCJA ONLINE */}
          <div
            className={`uploadImage__inputSection ${
              isOnline ? "is-visible" : ""
            }`}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              id="file-upload"
              className="input-hidden"
              aria-label="Wybierz zdjęcie"
              disabled={!isOnline || loading}
            />

            <label
              htmlFor="file-upload"
              className={`custom-file-upload ${loading ? "is-disabled" : ""}`}
            >
              <CloudUploadIcon />
              Wybierz zdjęcie
            </label>
          </div>

          {/* SEKCJA OFFLINE */}
          <div
            className={`uploadImage__offline ${!isOnline ? "is-visible" : ""}`}
          >
            Offline: dodanie nowego zdjęcia nie jest możliwe
          </div>
        </div>

        {/* 2. PODGLĄD */}
        {preview && (
          <div className="preview-container">
            <div className="preview-image-wrapper">
              <img src={preview} alt="Podgląd" className="resume-image" />

              <div className="preview-delete-overlay">
                <IconButton
                  onClick={handleRemove}
                  size="small"
                  disabled={loading}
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

        {/* 3. ZATWIERDZENIE */}
        <div className="uploadImage__submitSection">
          <button
            type="submit"
            className="upload-submit-btn"
            disabled={!preview || loading || !isOnline}
          >
            {loading ? (
              <>
                <CircularProgress
                  size={18}
                  thickness={5}
                  sx={{ color: "inherit", mr: 1 }}
                />
                Przesyłanie...
              </>
            ) : (
              "Wgraj zdjęcie"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadImage;