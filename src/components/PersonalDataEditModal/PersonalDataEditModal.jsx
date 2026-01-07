import { useEffect } from "react";
import "./PersonalDataEditModal.css";
import "../../styles/modalStyles.css";

import useForm from "../../hooks/useForm";
import { validatePersonalData } from "../PersonalData/validationPerson";
import { updatePersonalData } from "../../api/cvFunction";
import { fetchPersonalData } from "../../api/fetchFunctions";
import { useStateValue } from "../../state/StateProvider";

// components
import ButtonApp from "../ButtonApp/ButtonApp";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";
// icons
import CloseIcon from "@mui/icons-material/Close";
function PersonalDataEditModal({ data, onClose }) {
  const [, dispatch] = useStateValue();

  const {
    formData,
    errors,
    handleChange,
    validateForm,
    setFormData,
    setServerMessage,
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
      onClose();
    } catch (err) {
      setServerMessage(err.message);
    }
  };

  // const isChanged =
  //   data.firstName !== formData.firstName ||
  //   data.lastName !== formData.lastName ||
  //   data.email !== formData.email ||
  //   data.phone !== formData.phone ||
  //   data.city !== formData.city;

  const isChanged = Object.keys(formData).some(
    (key) => formData[key] !== data[key]
  );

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
              sx={{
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
        </form>
      </div>
    </div>
  );
}

export default PersonalDataEditModal;
