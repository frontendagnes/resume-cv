import "./Step.css";

import { motion, AnimatePresence } from "framer-motion";
import { listVariants, cardVariants } from "./animationVariants";
//mui
import IconButton from "@mui/material/IconButton";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

function GenericEntryList({ entries, onAdd }) {
  return (
    <motion.div
      className="generic-step__preview-list"
      variants={listVariants}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence mode="popLayout">
        {entries?.map((item, index) => (
          <motion.div
            key={`${item.title}-${item.startDate}`}
            className="preview-card"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            layout
          >
            <div className="preview-card__content">
              {/* Wyświetlanie sformatowanego okresu */}
              <span className="preview-card__period">
                {item.startDate} — {item.endDate || "Obecnie"}
              </span>
              <h5 className="preview-card__title">{item.title}</h5>
              {item.description && (
                <p className="preview-card__desc">{item.description}</p>
              )}

              <div className="preview-card__skills">
                {item.skills.map((s, i) => (
                  <span key={i} className="mini-tag">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <IconButton
              onClick={() => onAdd(entries.filter((_, i) => i !== index))}
              color="error"
            >
              <DeleteOutlineIcon />
            </IconButton>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export default GenericEntryList;
