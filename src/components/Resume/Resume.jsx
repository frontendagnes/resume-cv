import "./Resume.css";
import { useStateValue } from "../../state/StateProvider";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../api/authFunctions";
function Resume() {
  const [{ user }, dispatch] = useStateValue();
  const navigate = useNavigate();

  return (
    <div className="resume">
      Resume hello {user.email} ({user.username})
      <button onClick={() => logoutUser(dispatch, navigate, user)}>
        Wyloguj
      </button>
    </div>
  );
}

export default Resume;
