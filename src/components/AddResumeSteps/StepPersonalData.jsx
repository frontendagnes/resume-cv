// Step2 - personal data inputs
import { AnimatePresence, motion } from "framer-motion";
import "./Step.css";
//mui
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
//components
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
import PersonalDataTips from "../PersonalDataList/PersonalDataTips";
import ButtonApp from "../ButtonApp/ButtonApp";
function StepPersonalData({
  formData,
  handleChange,
  errors,
  isViewTips,
  onFormDataWithValidation,
  onIsViewTips,
  handleAutofill,
}) {
  // Przygotowujemy komponent tipsów w zmiennej
  const tips = (
    <AnimatePresence mode="wait">
      {isViewTips && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          style={{ overflow: "hidden" }}
        >
          <PersonalDataTips
            formData={formData}
            onFormDataWithValidation={onFormDataWithValidation}
            onIsViewTips={onIsViewTips}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <motion.div className="step2 step-defautlChose" layout="position">
      <div className="step2__defaultData">
        <ButtonApp
          text="Wypełnij moimi danymi profilowymi"
          onClick={handleAutofill}
          variant="secondary"
          startIcon={<AccountCircleIcon color="secondary" />}
          className="defaultBtn"
        />
      </div>

      <PersonalDataInputs
        formData={formData}
        handleChange={handleChange}
        errors={errors}
        isTips={true} // Włączamy obsługę tipsów
        tipsComponent={tips} // Przekazujemy gotowy fragment z animacją
        requierd={true}
      />
    </motion.div>
  );
}
export default StepPersonalData;
