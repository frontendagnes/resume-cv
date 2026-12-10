import { useState, useRef } from "react";
import "./UserZone.css";
import { logoutUser } from "../../api/authFunctions";
import { useStateValue } from "../../state/StateProvider";
import { accountMenuItems } from "./accountMenuItems.jsx"; // Ścieżka do Twoich danych
import { useClickAway } from "react-use";
import { useNavigate } from "react-router-dom";
import useOfflineStatus from "../../hooks/useOnlineStatus.js";
// MUI
import Divider from "@mui/material/Divider";
//components
import AvatarName from "./Avatar.jsx";
import AccountItem from "./AccountItem.jsx";
import LogoutItem from "./LogoutItem.jsx";

function UserZone() {
  const [{ user, preferences }, dispatch] = useStateValue();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  useClickAway(menuRef, () => setIsMenuOpen(false));
  const isOffline = useOfflineStatus();
  if (!user || !user.userId) return null;

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <div className="userZone" ref={menuRef}>
      {/* Trigger: Avatar i Nazwa */}
      <AvatarName
        toggleMenu={toggleMenu}
        user={user}
        preferences={preferences}
        isMenuOpen={isMenuOpen}
      />

      {/* Rozwijane Menu (Dropdown) */}
      {isMenuOpen && (
        <div className="userZone__dropdown">
          <div className="userZone__dropdownHeader">
            <strong>Moje Konto</strong>
            <span>Zarządzaj swoimi danymi</span>
          </div>

          <Divider sx={{ my: 1, opacity: 0.5 }} />

          <div className="userZone__menuList">
            {!isOffline && <div className="userZone__offlineMenu">Jesteś Offline</div>}
            {accountMenuItems.map((item) => (
              <AccountItem
                key={item.id}
                item={item}
                onMenuOpen={setIsMenuOpen}
                isOffline={isOffline}
              />
            ))}
          </div>

          <Divider sx={{ my: 1, opacity: 0.5 }} />
          <LogoutItem
            logoutUser={logoutUser}
            dispatch={dispatch}
            user={user}
            onNavigate={navigate}
          />
        </div>
      )}
    </div>
  );
}

export default UserZone;
