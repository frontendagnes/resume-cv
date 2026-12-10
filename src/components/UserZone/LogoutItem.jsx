import LogoutIcon from "@mui/icons-material/Logout";
function LogoutItem({logoutUser, dispatch, user, onNavigate}) {
  return (
    <div
      className="userZone__logoutItem"
      onClick={() => logoutUser(dispatch, user, onNavigate)}
    >
      <div className="menuItem__item">
        <div className="menuItem__label">
          <LogoutIcon fontSize="small" />
          <span>Wyloguj się</span>
        </div>
      </div>
    </div>
  );
}

export default LogoutItem;
