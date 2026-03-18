import { useState, useRef } from "react";
import { menuItems } from "../items";

import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useClickAway } from "react-use";
import { AnimatePresence } from "framer-motion";
//componnents
import MenuItem from "../MenuItem.jsx";
import SubMenu from "../SubMenu/SubMenu.jsx";

const activeClass = "menu__item--deskopt-active"; // Klasa CSS dla aktywnego elementu

function MenuDeskopt() {
  const [activeSubmenuId, setActiveSubmenuId] = useState(null);

  let location = useLocation();
  const navigate = useNavigate();

  const handleClose = () => {
    setActiveSubmenuId(null);
  };

  const menuRef = useRef();
  useClickAway(menuRef, handleClose);

  const handleOpenCloseSubmenu = (item) => {
    // 1. Jeśli to submenu - przełączamy widoczność
    if (item.submenu) {
      setActiveSubmenuId(activeSubmenuId === item.id ? null : item.id);
    }
    // 2. Jeśli to zwykły link - nawigujemy programowo
    else if (item.href) {
      navigate(item.href);
      setActiveSubmenuId(null);
    }
  };

  const getActiveClass = (item) => {
    const { pathname, search, hash } = location;

    const isHome = item.href === "/";
    const isExactMatch = pathname === item.href;
    const isMatchWithQueryOrHash = isExactMatch && (search || hash);
    const isSubmenuActive = item.submenu && activeSubmenuId === item.id;
    const isNestedPathMatch =
      item.submenu &&
      pathname.startsWith(item.href) &&
      item.href !== "/" &&
      item.href !== ""; // zapobiega przypadkowemu dopasowaniu pustych ścieżek

    const isManuallyActive = item.manualActive === true; // tylko jeśli używasz tego w obiekcie `menuItems`

    if (
      isSubmenuActive ||
      (!item.submenu && (isExactMatch || isMatchWithQueryOrHash)) ||
      isNestedPathMatch ||
      (isHome && pathname === "/") ||
      isManuallyActive
    ) {
      return activeClass;
    }

    return "";
  };

  return (
    <div className="menu__wrapper--deskopt" role="menubar" ref={menuRef}>
      {menuItems.map((item) => (
        <div
          key={item.id.toString()}
          className={`menu__item--deskopt ${getActiveClass(item)}`}
        >
          <div
            onClick={() => handleOpenCloseSubmenu(item)}
            className="menu__wrapper--items"
          >
            <MenuItem
              item={item}
              activeSubmenuId={activeSubmenuId}
              className="menu__item--link"
              onClick={handleClose}
            />
          </div>
          <AnimatePresence>
            {item.submenu && activeSubmenuId === item.id && (
              <SubMenu item={item} handleClick={handleClose} />
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export default MenuDeskopt;
