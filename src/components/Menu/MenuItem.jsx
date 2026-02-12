import { NavLink } from "react-router-dom";
import RotateArrow from "./RotateArrow/RotateArrow.jsx";
import "./Menu.css";
function MenuItem({ item, onClick, className, link, activeSubmenuId }) {
  const { icon: Icon, name, href, submenu } = item;

  return (
    <NavLink
      to={!submenu ? href || link : "#"}
      onClick={onClick}
      className={className}
    >
      <div className="menuItem__item">
        <div className="menuItem__label">
          {Icon && <Icon fontSize="small" />}
          <span>{name}</span>
        </div>
        {submenu && (
          <div className="rotate-arrow-container">
            <RotateArrow activeSubmenuId={activeSubmenuId} item={item} />
          </div>
        )}
      </div>
    </NavLink>
  );
}

export default MenuItem;
