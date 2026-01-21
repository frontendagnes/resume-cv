import "./Step.css";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
//mui
import IconButton from "@mui/material/IconButton";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import DateRangeIcon from "@mui/icons-material/DateRange";
import PsychologyIcon from "@mui/icons-material/Psychology";
import AssignmentIcon from "@mui/icons-material/Assignment";
//components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";
import SkillsList from "../AddResumeSteps/SkillsList";

// Warianty dla całej karty (pojawianie się/znikanie pozycji na liście)
const cardVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  exit: {
    opacity: 0,
    x: 50,
    scale: 0.95,
    transition: { duration: 0.2 },
  },
};

// Warianty dla kontenera listy (staggering - pojawianie się jeden po drugim)
const listVariants = {
  visible: {
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.1,
    },
  },
};

function GenericEntryList({entries, onAdd}) {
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
            key={`${item.title}-${index}`}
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
