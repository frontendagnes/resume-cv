import "./PersonalDataModal.css"
// mui
import CloseIcon from "@mui/icons-material/Close";
//components
import ButtonApp from "../ButtonApp/ButtonApp";
import AntySpam from "../AntySpam/AntySpam";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
function PersonalDataModal({
  closeModal,
  isClosing,
  handleSubmit,
  formData,
  errors,
  handleChange,
  testValue,
  setTestValue,
  message,
  antySpamError
}) {
  return (
    <div
      className={`modal__backdrop ${isClosing ? "modal__backdrop--closing" : ""}`}
    >
      <div
        className={`personalDataModal modal ${isClosing ? "modal--closing" : ""}`}
      >
        <header className="modal__header">
          <h3>Dodawanie nowej osoby</h3>
          <p className="step__required-info">
            <span className="asterisk">*</span> Pola obowiązkowe
          </p>
          <CloseIcon onClick={closeModal} />
        </header>
        <form onSubmit={handleSubmit} className="shadow modal__form">
          <PersonalDataInputs
            formData={formData}
            handleChange={handleChange}
            errors={errors}
            requierd={true}
          />
          <div className="personalData__actions modal__actions">
            <ButtonApp type="submit" text="Dodaj dane" />
          </div>
          <AntySpam test={testValue} setTest={setTestValue} />
        </form>
        <div className="resume-error-message">{message}</div>
        {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      </div>
    </div>
  );
}

export default PersonalDataModal;
