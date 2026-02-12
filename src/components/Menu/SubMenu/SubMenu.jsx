import { Fragment } from "react";
import "./SubMenu.css";

import { motion } from "framer-motion";
import Divider from "@mui/material/Divider";

//components
import MenuItem from "../MenuItem";

const subMenuVariants = {
  initial: { opacity: 0, scaleY: 0, originY: 0 },
  animate: { opacity: 1, scaleY: 1, originY: 0 },
  transition: { duration: 0.2, ease: "easeInOut" },
  exit: {
    opacity: 0,
    scaleY: 0,
    originY: 0,
    transition: { duration: 0.5, ease: "easeInOut" },
  },
};
const menuItemVariants = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
};

function SubMenu({ item, handleClick }) {
  return (
    <motion.ul
      className="subMenu shadow"
      variants={subMenuVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {item.submenu.map((subItem, index) => {
        const isLast = index === item.submenu.length - 1;

        return (
          <Fragment key={subItem.id.toString()}>
            {isLast && (
              <Divider sx={{ my: 1, backgroundColor: "rgba(0,0,0,0.08)" }} />
            )}

            <motion.li
              variants={menuItemVariants}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 0.1 + index / 10,
              }}
              className="subMenu__li-wrapper"
            >
              <MenuItem
                item={subItem}
                onClick={handleClick}
                link={subItem.href}
                className={`subMenu__item ${isLast ? "subMenu__item--danger" : ""}`}
              />
            </motion.li>
          </Fragment>
        );
      })}
    </motion.ul>
  );
}

export default SubMenu;
