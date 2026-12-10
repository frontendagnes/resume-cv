import { Fragment } from "react";
//mui
import Divider from "@mui/material/Divider";
//components
import MenuItem from "../Menu/MenuItem.jsx";
function AccountItem({ item, onMenuOpen, isOffline }) {
  return (
    <Fragment key={item.id}>
      {/* Dodajemy Divider specjalnie przed elementem "danger" */}
      {item.danger && <Divider sx={{ my: 1, opacity: 0.5 }} />}

      <MenuItem
        item={item}
        onClick={() => onMenuOpen(false)}
        className={`userZone__menuItem ${item.danger ? "userZone__menuItem--danger" : ""} ${!isOffline ? "userZone__menuItem--disabled" : ""}`}
      />
    </Fragment>
  );
}

export default AccountItem;
