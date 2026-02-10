import UploadImage from "../UploadImage/UploadImage";
import useAvatarUpload from "../../hooks/useAvatarUpload";

function ChangeAvatar() {
  const {
    preview,
    setPreview,
    handleImageChange,
    handleAvatarSubmit,
    loading,
  } = useAvatarUpload();

  return (
    <div className="profile-settings">
      <h3>Zmień zdjęcie profilowe</h3>
      <UploadImage
        handleSubmit={handleAvatarSubmit} // Nowa logika
        handleImageChange={handleImageChange}
        preview={preview}
        onRemove={() => setPreview(null)}
        loading={loading}
      />
    </div>
  );
}

export default ChangeAvatar