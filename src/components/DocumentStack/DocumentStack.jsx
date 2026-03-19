import { motion } from "framer-motion";
import "./DocumentStack.css";

function DocumentStack() {
  return (
    <>
      {/* <div className="resume__hero-divider">
        <div className="resume__hero-divider-diamond"></div>
      </div> */}

      <motion.div
        className="resume__hero-preview"
        animate={{ y: [0, -6, 0] }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <div className="hero-preview-card hero-preview-card--back">
          <div className="hero-preview-template" />
          <div className="hero-preview-header" />
          <div className="hero-preview-line" />
          <div className="hero-preview-line short" />
        </div>

        <div className="hero-preview-card hero-preview-card--middle">
          <div className="hero-preview-template" />
          <div className="hero-preview-header" />
          <div className="hero-preview-line" />
          <div className="hero-preview-line middle" />
          <div className="hero-preview-line short" />
        </div>

        <div className="hero-preview-card hero-preview-card--front">
          <div className="hero-preview-template" />
          <div className="hero-preview-header" />
          <div className="hero-preview-line" />
          <div className="hero-preview-line short" />
        </div>
      </motion.div>

      {/* <div className="resume__hero-divider">
        <div className="resume__hero-divider-diamond"></div>
      </div> */}
    </>
  );
}

export default DocumentStack;
