// components/AddResumeSteps/StepRenderer.jsx
import { animate, AnimatePresence, motion } from "framer-motion";

const animateVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
  transition: { duration: 0.25 },
};
function StepRenderer({ stepConfig, formHelper }) {
  if (!stepConfig) {
    console.error("StepRenderer: stepConfig is undefined!");
    return <div>Error: Step configuration missing</div>;
  }

  const Component = stepConfig.component;
  const props = stepConfig.getProps(formHelper);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepConfig.key}
        variants={animateVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={animateVariants.transition}
      >
        <Component {...props} />
      </motion.div>
    </AnimatePresence>
  );
}

export default StepRenderer;
