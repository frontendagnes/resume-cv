import "./ResumeAnimation.css";

import { motion } from "framer-motion";

export const bubbleVariants = {
  animate1: {
    x: [0, 100, -50, 80, -20, 0],
    y: [0, -70, 100, -40, 60, 0],
    scale: [1, 1.1, 0.9, 1.05, 0.95, 1],
    transition: {
      duration: 25,
      repeat: Infinity,
      ease: "linear",
    },
  },
  animate2: {
    x: [0, -80, 60, -100, 40, 0],
    y: [0, 100, -60, 80, -20, 0],
    scale: [1, 0.85, 1.1, 0.9, 1],
    transition: {
      duration: 30,
      repeat: Infinity,
      ease: "linear",
      delay: 1,
    },
  },
  animate3: {
    x: [0, 60, -40, 90, -30, 0],
    y: [0, 40, -100, 60, -50, 0],
    transition: {
      duration: 22,
      repeat: Infinity,
      ease: "linear",
      delay: 2,
    },
  },
};

function ResumeAnimation() {
  return (
    <div className="hero-bg-animation">
      <motion.div
        className="bubble"
        variants={bubbleVariants}
        animate="animate1"
      ></motion.div>
      <motion.div
        className="bubble"
        variants={bubbleVariants}
        animate="animate2"
      ></motion.div>
      <motion.div
        className="bubble"
        variants={bubbleVariants}
        animate="animate3"
      ></motion.div>
    </div>
  );
}

export default ResumeAnimation;
