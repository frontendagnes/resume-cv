import { motion, AnimatePresence } from "framer-motion";
import { skillItemVariants } from "../animationVariants";
//mui
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";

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
