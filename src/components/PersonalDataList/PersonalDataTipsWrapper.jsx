import { motion } from "framer-motion";

function PersonalDataTipsWrapper({ isOpen, children }) {
  return (
    <motion.div
      initial={false}
      animate={{
        height: isOpen ? "auto" : 0,
        opacity: isOpen ? 1 : 0,
      }}
      transition={{
        height: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.25 },
      }}
      style={{
        overflow: "hidden",
        pointerEvents: isOpen ? "auto" : "none",
      }}
    >
      {children}
    </motion.div>
  );
}

export default PersonalDataTipsWrapper;
