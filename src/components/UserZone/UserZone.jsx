import "./UserZone.css";

import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../api/authFunctions";
import { useStateValue } from "../../state/StateProvider";

//mui
import LogoutIcon from "@mui/icons-material/Logout";
function UserZone() {
  const [{ user }, dispatch] = useStateValue();
  const navigate = useNavigate();

  if (!user.userId) return null;
  return (
    <div className="userZone">
      <div className="userZone__user">
        <span className="user-avatar">
          {user?.username ? user.username.charAt(0).toUpperCase() : ""}
        </span>
        Witaj! {user?.username}
      </div>
      <div
        className="userZone__logout"
        onClick={() => logoutUser(dispatch, navigate, user)}
      >
        <LogoutIcon /> <span>Wyloguj się</span>
      </div>
    </div>
  );
}

export default UserZone;
