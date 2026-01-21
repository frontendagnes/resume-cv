import { motion, AnimatePresence } from "framer-motion";
//mui
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";

const skillItemVariants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 30,
      mass: 1,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    x: 20,
    transition: {
      duration: 0.2,
    },
  },
};

function SkillsList({ skills, onSkills }) {
  return (
    <ul className="step__list">
      <AnimatePresence mode="popLayout">
        {skills?.map((item, index) => (
          <motion.li
            key={`${item}-${index}`}
            className="step__item"
            variants={skillItemVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            layout // To zapewnia płynne przesuwanie się pozostałych elementów
          >
            <span className="step__text">{item}</span>
            <IconButton
              size="small"
              className="step__remove-btn"
              onClick={() => onSkills(skills.filter((_, i) => i !== index))}
              sx={{
                padding: "2px",
                marginLeft: "4px",
                color: "var(--text-muted)",
                "&:hover": {
                  backgroundColor: "var(--error)",
                  color: "#ffffff",
                },
              }}
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export default SkillsList;
