import { useEffect } from "react";
import "../../styles/modalStyles.css";

import useForm from "../../hooks/useForm";
import { validatePersonalData } from "../PersonalData/validationPerson";
import { updatePersonalData } from "../../api/cvFunction";
import { fetchPersonalData } from "../../api/fetchFunctions";
import { useStateValue } from "../../state/StateProvider";

// components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";

// icons
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import LocationCityIcon from "@mui/icons-material/LocationCity";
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

  return (
    <div className="modal__backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal__header">
          <h3>Edycja danych osobowych</h3>
          <CloseIcon onClick={onClose} />
        </header>

        <form onSubmit={handleSubmit} className="modal__form">
          <InputField
            name="firstName"
            label="Imię"
            value={formData.firstName}
            onChange={handleChange}
            icon={<PersonIcon />}
            error={errors.firstName}
          />

          <InputField
            name="lastName"
            label="Nazwisko"
            value={formData.lastName}
            onChange={handleChange}
            icon={<PersonIcon />}
            error={errors.lastName}
          />

          <InputField
            name="email"
            label="Email"
            value={formData.email}
            onChange={handleChange}
            icon={<EmailIcon />}
            error={errors.email}
          />

          <InputField
            name="phone"
            label="Telefon"
            value={formData.phone}
            onChange={handleChange}
            icon={<LocalPhoneIcon />}
            error={errors.phone}
          />

          <InputField
            name="city"
            label="Miasto"
            value={formData.city}
            onChange={handleChange}
            icon={<LocationCityIcon />}
            error={errors.city}
          />

          <div className="modal__actions">
            <ButtonApp text="Zapisz zmiany" type="submit" />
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
