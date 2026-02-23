import "./PersonalDataTips.css";
import { useRef } from "react";
import { useClickAway } from "react-use"; // Import z biblioteki
import PersonalDataTipsList from "./PersonalDataTipsList";
import { motion } from "framer-motion";

function PersonalDataTips({
  formData,
  onFormDataWithValidation,
  onIsViewTips,
}) {
  const ref = useRef(null);

  // Hook react-use: automatycznie wykrywa kliknięcie poza elementem 'ref'
  useClickAway(ref, () => {
    onIsViewTips(false);
  });

  return (
    <motion.div
      ref={ref}
      key="personal-data-tips"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{
        height: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.2 },
      }}
      className="personal-data-tips-container"
      style={{ overflow: "hidden" }}
    >
      {/* Przycisk usunięty - teraz zamykamy kliknięciem obok */}
      <PersonalDataTipsList
        formData={formData}
        onFormData={onFormDataWithValidation}
        onIsViewTips={onIsViewTips}
      />
    </motion.div>
  );
}

export default PersonalDataTips;
