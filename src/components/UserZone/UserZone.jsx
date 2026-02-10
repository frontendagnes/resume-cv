import "./UserZone.css";

// import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../api/authFunctions";
import { useStateValue } from "../../state/StateProvider";

//mui
import LogoutIcon from "@mui/icons-material/Logout";
import Avatar from "@mui/material/Avatar";
const avatarSyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "40px",
  height: "40px",
  backgroundColor: "var(--primary)",
  color: "var(--white)",
  marginRight: "8px",
  fontSize: "12px",
};
function UserZone() {
  const [{ user }, dispatch] = useStateValue();
  // const navigate = useNavigate();
  if (!user || !user.userId) return null;

  return (
    <div className="userZone">
      <div className="userZone__user">
        {user?.avatarUrl ? (
          <Avatar sx={avatarSyle} src={user.avatarUrl} />
        ) : (
          <Avatar sx={avatarSyle}>
            {user?.username ? user.username.charAt(0).toUpperCase() : ""}
          </Avatar>
        )}
        Witaj! {user?.username}
      </div>
      <div
        className="userZone__logout"
        onClick={() => logoutUser(dispatch, user)}
      >
        <LogoutIcon /> <span>Wyloguj się</span>
      </div>
    </div>
  );
}

export default UserZone;
