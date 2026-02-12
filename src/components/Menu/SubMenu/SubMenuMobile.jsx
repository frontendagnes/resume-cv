import { useState, useEffect, Fragment } from "react";
import "./SubMenuMobile.css";
import MenuItem from "../MenuItem";
import Divider from "@mui/material/Divider";

function SubMenuMobile({ item, openSubmenuId, setIsView }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(openSubmenuId === item.id);
  }, [openSubmenuId, item.id]);

  return (
    <div className={`submenu__mobile ${isOpen ? "open" : ""}`}>
      {item.submenu.map((sub, index) => {
        const isLast = index === item.submenu.length - 1;
        return (
          <Fragment key={sub.id.toString()}>
            {isLast && (
              <Divider
                sx={{
                  my: 0.5,
                  mx: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                }}
              />
            )}
            <MenuItem
              item={sub}
              onClick={() => setIsView(false)}
              className={`submenu__mobile-link ${isLast ? "menu-item--danger" : ""}`}
              link={sub.href}
            />
          </Fragment>
        );
      })}
    </div>
  );
}

export default SubMenuMobile;
