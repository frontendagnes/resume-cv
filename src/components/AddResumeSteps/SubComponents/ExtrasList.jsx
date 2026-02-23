import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import { motion, AnimatePresence } from "framer-motion";
import { extrasListVariants } from "../animationVariants";
function ExtrasList({ items, onRemove, renderContent, collectionName }) {
  return (
    <motion.div layout className="extras-list">
      <AnimatePresence initial={false}>
        {items?.map((item, i) => (
          <motion.div
            key={item.id || i}
            variants={extrasListVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            layout
            className="extra-item"
          >
            <div className="extra-item-content">{renderContent(item)}</div>

            <IconButton
              onClick={() => onRemove(collectionName, i)}
              size="small"
            >
              <DeleteIcon fontSize="small" color="error" />
            </IconButton>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
export default ExtrasList;
