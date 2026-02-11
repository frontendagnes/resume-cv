import "./ResumeEmptyState.css";

import { motion } from "framer-motion";
import { emptyStateVariants } from "./animation.jsx";
//mui
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";


const ResumeEmptyState = ({ onActionClick }) => {
  return (
    <motion.div
      className="resume-empty"
      variants={emptyStateVariants.container}
      initial="hidden"
      animate="visible"
    >
      <div className="resume-empty__icon-container">
        <DescriptionOutlinedIcon className="resume-empty__icon" />
        <motion.div
          className="resume-empty__plus"
          variants={emptyStateVariants.plusPulse}
          animate="animate"
        >
          <AddCircleOutlineIcon />
        </motion.div>
      </div>

      <h3>Twoja lista CV jest pusta</h3>
      <p>
        Wygląda na to, że nie stworzyłeś jeszcze żadnego życiorysu. Zrób
        pierwszy krok w stronę nowej pracy już teraz!
      </p>

      <button className="resume-empty__button" onClick={onActionClick}>
        Zacznij tutaj
      </button>
    </motion.div>
  );
};

export default ResumeEmptyState;
