import "./UploadImageCompact.css";
import useImage from "../../hooks/useImage";
//mui
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { IconButton } from "@mui/material";
//components
import Tooltip from "../Tooltip/Tooltip.jsx";
function UploadImageCompact({ onUploaded, isOnline }) {
  const { handleImageChange, handleSubmit, preview, clearPreview, loading } =
    useImage();

  const submitAndSelect = async (e) => {
    const image = await handleSubmit(e); // zwróć id + path
    if (!image) return;
    onUploaded(image);
  };

  return (
    <div className="uploadImageCompact">
      <Tooltip
        text={
          loading
            ? "Trwa przesyłanie zdjęcia..."
            : !isOnline
              ? "Brak połączenia z internetem. Spróbuj ponownie później."
              : ""
        }
      >
        <div className="uploadImageCompact-input">
          <input
            type="file"
            accept="image/*"
            id="file-upload"
            className="input-hidden"
            onChange={handleImageChange}
            disabled={loading || !isOnline}
          />
          <label htmlFor="file-upload" className="compact-upload-btn">
            + Dodaj zdjęcie
          </label>
        </div>
      </Tooltip>
      {preview && (
        <img src={preview} alt="preview" className="compact-preview" />
      )}

      {preview && (
        <>
          <button
            type="button"
            onClick={submitAndSelect}
            disabled={loading}
            className="compact-confirm"
          >
            <CheckIcon />
          </button>
          <IconButton
            type="button"
            onClick={clearPreview}
            disabled={loading}
            sx={{
              color: "var(--error)",
              "&:hover": {
                backgroundColor: "var(--error-bg)",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </>
      )}
    </div>
  );
}

export default UploadImageCompact;
