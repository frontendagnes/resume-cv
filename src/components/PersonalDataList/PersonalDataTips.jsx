import PersonalDataTipsList from "./PersonalDataTipsList";
import { motion } from "framer-motion";

function PersonalDataTips({
  formData,
  onFormDataWithValidation,
  onIsViewTips,
}) {
  return (
    <motion.div
      key="personal-data-tips"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{
        height: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.25 },
      }}
      style={{ overflow: "hidden" }}
    >
      {/* <PersonalDataTipsWrapper isOpen={isViewTips}> */}
      <button
        type="button"
        onClick={() => onIsViewTips(false)}
        className="personal-data-tips-close"
      >
        Zamknij podpowiedzi
      </button>

      <PersonalDataTipsList
        formData={formData}
        onFormData={onFormDataWithValidation}
        onIsViewTips={onIsViewTips}
      />
      {/* </PersonalDataTipsWrapper> */}
    </motion.div>
  );
}

export default PersonalDataTips;
