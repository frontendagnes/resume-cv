// Step2 - personal data inputs
import { AnimatePresence, motion } from "framer-motion";
import "./Step.css";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
import PersonalDataTips from "../PersonalDataList/PersonalDataTips";
import ButtonApp from "../ButtonApp/ButtonApp";

function Step2({
  formData,
  handleChange,
  errors,
  isViewTips,
  onFormDataWithValidation,
  onIsViewTips,
  handleAutofill,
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
      <div style={{ marginBottom: "20px" }}>
        <ButtonApp
          text="Wypełnij moimi danymi profilowymi"
          onClick={handleAutofill}
          variant="secondary" // opcjonalnie inny kolor
        />
      </div>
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
