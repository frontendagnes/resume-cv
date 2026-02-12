import Avatar from "@mui/material/Avatar";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
const avatarStyle = {
  width: "40px",
  height: "40px",
  backgroundColor: "var(--primary)",
  color: "var(--white)",
  fontSize: "14px",
  cursor: "pointer",
};
function AvatarName({ toggleMenu, user, isMenuOpen }) {
  return (
    <div className="userZone__trigger" onClick={toggleMenu}>
      <div className="userZone__avatarWrapper">
        {user?.avatarUrl ? (
          <Avatar sx={avatarStyle} src={user.avatarUrl} />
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
