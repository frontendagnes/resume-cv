import "../Step.css";
import { motion, AnimatePresence } from "framer-motion";
import { listVariants, cardVariants } from "../animationVariants";
// mui
import IconButton from "@mui/material/IconButton";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
/**
 * @param {Array} entries - lista obiektów danych
 * @param {function} onAdd - funkcja do aktualizacji listy (używana tutaj do usuwania)
 * @param {string} primaryKey - nazwa klucza dla tytułu (np. "title")
 * @param {string} secondaryKey - nazwa klucza dla podtytułu (np. "position", "provider")
 */
function GenericEntryList({
  entries,
  onAdd,
  onEdit,
  editingIndex,
  primaryKey = "title",
  secondaryKey,
}) {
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
            // Zmieniamy key na bezpieczniejszy
            key={item.id || `${primaryKey}-${index}`}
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

              {/* GŁÓWNY TYTUŁ (np. Nazwa Firmy / Szkoły) */}
              <h5 className="preview-card__title">{item[primaryKey]}</h5>

              {/* PODTYTUŁ (np. Stanowisko / Kierunek / Organizator) */}
              {secondaryKey && item[secondaryKey] && (
                <h6 className="preview-card__subtitle">{item[secondaryKey]}</h6>
              )}

              {item.description && (
                <p className="preview-card__desc">{item.description}</p>
              )}

              <div className="preview-card__skills">
                {item.skills?.map((s, i) => (
                  <span key={i} className="mini-tag">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="preview-card__actions">
              <IconButton
                onClick={() => onEdit(index)}
                // Zmieniamy kolor na success lub inny, gdy ten element jest edytowany
                color={editingIndex === index ? "success" : "primary"}
                size="small"
                sx={{
                  backgroundColor:
                    editingIndex === index
                      ? "rgba(76, 175, 80, 0.1)"
                      : "transparent",
                  "&:hover": {
                    backgroundColor:
                      editingIndex === index
                        ? "rgba(76, 175, 80, 0.2)"
                        : "rgba(25, 118, 210, 0.1)",
                  },
                }}
              >
                {/* Możesz nawet zmienić ikonę na "Check" lub "Close" w trakcie edycji */}
                <EditIcon />
              </IconButton>
              <IconButton
                onClick={() => onAdd(entries.filter((_, i) => i !== index))}
                color="error"
                size="small"
              >
                <DeleteOutlineIcon />
              </IconButton>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export default GenericEntryList;