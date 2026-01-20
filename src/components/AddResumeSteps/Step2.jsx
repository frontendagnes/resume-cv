// Step2 - personal data inputs
import { AnimatePresence, motion } from "framer-motion";
import "./Step.css";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
import PersonalDataTips from "../PersonalDataList/PersonalDataTips";

function Step2({
  formData,
  handleChange,
  errors,
  isViewTips,
  onFormDataWithValidation,
  onIsViewTips,
}) {

  return (
    <motion.div
      className="step2"
      layout="position"
      transition={{
        layout: {
          type: "spring",
          stiffness: 100,
          damping: 20,
        },
      }}
    >
      <AnimatePresence mode="wait">
        {isViewTips && (
          <PersonalDataTips
            formData={formData}
            onFormDataWithValidation={onFormDataWithValidation}
            onIsViewTips={onIsViewTips}
          />
        )}
      </AnimatePresence>

      <PersonalDataInputs
        formData={formData}
        handleChange={handleChange}
        errors={errors}
      />
    </motion.div>
  );
}

export default Step2;
