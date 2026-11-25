import Avatar from "@mui/material/Avatar";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import useGalleryImage from "../../hooks/useGalleryImage";

const avatarStyle = {
  width: "40px",
  height: "40px",
  backgroundColor: "var(--primary)",
  color: "var(--white)",
  fontSize: "14px",
  cursor: "pointer",
};

function AvatarName({ toggleMenu, user, preferences, isMenuOpen }) {
  const avatarImageId = preferences?.defaultImageId ?? null;

  const { imageSrc, handleImageError } = useGalleryImage(
    avatarImageId,
    user?.avatarUrl,
    { fallbackOnError: true },
  );

  return (
    <div className="userZone__trigger" onClick={toggleMenu}>
      <div className="userZone__avatarWrapper">
        {imageSrc ? (
          <Avatar
            sx={avatarStyle}
            src={imageSrc}
            imgProps={{ onError: handleImageError }}
          />
        ) : (
          <Avatar sx={avatarStyle}>
            {user?.username ? user.username.charAt(0).toUpperCase() : ""}
          </Avatar>
        )}

        <div className={`userZone__badge ${isMenuOpen ? "active" : ""}`}>
          <KeyboardArrowDownIcon />
        </div>
      </div>

      <span className="userZone__username">Witaj, {user?.username}</span>
    </div>
  );
}

export default AvatarName;