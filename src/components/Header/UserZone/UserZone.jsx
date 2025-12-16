import "./UserZone.css";

import { logoutUser } from "../../../api/authFunctions";
import { useStateValue } from "../../../state/StateProvider";
import { useNavigate } from "react-router-dom";

//mui
import LogoutIcon from "@mui/icons-material/Logout";
function UserZone() {
  const [{ user }, dispatch] = useStateValue();
  const navigate = useNavigate();

  return (
    <div className="userZone">
      <div className="userZone__user">Witaj! {user.username}</div>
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
