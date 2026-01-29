import { useEffect } from "react";
import "./PersonalDataEditModal.css";
import "../../styles/modalStyles.css";

import { ALERT_SUCCESS } from "../../state/actionTypes";
import useForm from "../../hooks/useForm";
import { validatePersonalData } from "../PersonalData/validationPerson";
import { updatePersonalData } from "../../api/personalFunctions";
import { fetchPersonalData } from "../../api/fetchFunctions";
import { useStateValue } from "../../state/StateProvider";
// icons
import CloseIcon from "@mui/icons-material/Close";

// components
import ButtonApp from "../ButtonApp/ButtonApp";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import AntySpam from "../AntySpam/AntySpam";

function PersonalDataEditModal({ data, onClose }) {
  const [, dispatch] = useStateValue();

  const {
    formData,
    setFormData,
    errors,
    message, //server message
    setServerMessage,
    handleChange,
    validateForm,
    testValue,
    setTestValue,
    antySpamError,
  } = useForm(data, validatePersonalData);

  useEffect(() => {
    setFormData(data);
  }, [data, setFormData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage("");

    if (!validateForm()) return;

    try {
      await updatePersonalData(data.id, formData);
      await fetchPersonalData(dispatch);
      dispatch({
        type: ALERT_SUCCESS,
        item: "Dane zostały zaktualizowane",
      });
      onClose();
    } catch (err) {
      setServerMessage(err.message);
    }
  };
  const isChanged = Object.keys(formData).some((key) => {
    const originalValue = data[key]?.toString() || "";
    const newValue = formData[key]?.toString() || "";
    return newValue.trim() !== originalValue.trim();
  });

  return (
    <div className="modal__backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal__header">
          <h3>Edycja danych osobowych</h3>
          <CloseIcon onClick={onClose} />
        </header>

        <form onSubmit={handleSubmit} className="modal__form">
          <PersonalDataInputs
            formData={formData}
            handleChange={handleChange}
            errors={errors}
          />

          <div className="modal__actions">
            <ButtonApp
              style={{
                "&.Mui-disabled": {
                  pointerEvents: "auto",
                  cursor: "not-allowed",
                },
              }}
              text="Zapisz zmiany"
              type="submit"
              disabled={!isChanged}
            />
            <ButtonApp
              text="Anuluj"
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: "var(--border-light)",
                color: "var(--text-muted)",
                border: "1px solid var(--border-light)",
                boxShadow: "none",
                "&:hover": {
                  backgroundColor: "var(--input-bg)",
                  transform: "translateY(-2px)",
                  filter: "brightness(0.9)",
                },
              }}
            />
          </div>
          <AntySpam test={testValue} setTest={setTestValue} />
        </form>
        <div className="resume-error-message">{message}</div>
        {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      </div>
    </div>
  );
}

export default PersonalDataEditModal;
