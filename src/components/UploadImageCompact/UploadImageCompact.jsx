import "./UploadImageCompact.css";
import useImage from "../../hooks/useImage";
//componenta
import CheckIcon from "@mui/icons-material/Check";
import DeleteIcon from "@mui/icons-material/Delete";
function UploadImageCompact({ onUploaded }) {
  const { handleImageChange, handleSubmit, preview, loading } = useImage();

  const submitAndSelect = async (e) => {
    const image = await handleSubmit(e); // zwróć id + path
    if (!image) return;
    onUploaded(image);
  };

  return (
    <div className="uploadImageCompact">
      <div className="uploadImageCompact-input">
        <input
          type="file"
          accept="image/*"
          id="file-upload"
          className="input-hidden"
          onChange={handleImageChange}
        />
        <label htmlFor="file-upload" className="compact-upload-btn">
          + Dodaj zdjęcie
        </label>
      </div>
      {preview && (
        <img src={preview} alt="preview" className="compact-preview" />
      )}

      {preview && (
     
          <button
            type="button"
            onClick={submitAndSelect}
            disabled={loading}
            className="compact-confirm"
          >
            {/* ✔ */}
            <CheckIcon />
          </button>

      )}
    </div>
  );
}

export default UploadImageCompact;
