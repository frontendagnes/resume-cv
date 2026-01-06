import "./PersonalData.css";
import { useStateValue } from "../../state/StateProvider";
import useForm from "../../hooks/useForm";
import { validatePersonalData } from "./validationPerson";
import {
  savePersonalData,
} from "../../api/cvFunction";
//mui
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import LocationCityIcon from "@mui/icons-material/LocationCity";
//components
import InputField from "../InputField/InputField";
import ButtonApp from "../ButtonApp/ButtonApp";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import AntySpam from "../AntySpam/AntySpam";
import { fetchPersonalData } from "../../api/fetchFunctions";
import PersonalDataList from "../PersonalDataList/PersonalDataList";

const initialState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  // summary: "", //dodatkowy opis - podsumowanie
};

function PersonalData() {
  const [, dispatch] = useStateValue();
  const {
    formData,
    errors,
    message,
    setServerMessage,
    handleChange,
    validateForm,
    testValue,
    setTestValue,
    antySpamError,
  } = useForm(initialState, validatePersonalData);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage("");
    if (!validateForm()) {
      return;
    }
    try {
      await savePersonalData(formData);
      fetchPersonalData(dispatch);
    } catch (error) {
      setServerMessage(error.message);
    }
  };

  return (
    <div className="personalData">
      <form onSubmit={handleSubmit} className="shadow">
        <div className="personalData__row">
          <InputField
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            label="Podaj imię"
            icon={<PersonIcon />}
            error={errors.firstName}
          />
        </div>
        <div className="personalData__row">
          <InputField
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            label="Podaj nazwisko"
            icon={<PersonIcon />}
            error={errors.lastName}
          />
        </div>
        <div className="personalData__row">
          <InputField
            name="email"
            value={formData.email}
            onChange={handleChange}
            label="Wprowadź adres email"
            icon={<EmailIcon />}
            error={errors.email}
          />
        </div>
        <div className="personaData__row">
          <InputField
            name="phone"
            type="text"
            label="Numer telefonu"
            inputMode="tel"
            autoComplete="tel"
            value={formData.phone}
            onChange={handleChange}
            icon={<LocalPhoneIcon />}
            error={errors.phone}
          />
        </div>
        <div className="personalData__row">
          <InputField
            name="city"
            value={formData.city}
            onChange={handleChange}
            label="Wprowadź miejscowość w której mieszkasz"
            icon={<LocationCityIcon />}
            error={errors.city}
          />
        </div>
        <div className="personalData__actions">
          <ButtonApp type="submit" text="Dodaj dane" />
        </div>
        <AntySpam test={testValue} setTest={setTestValue} />
      </form>
      <div className="resume-error-message">{message}</div>
      {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      <PersonalDataList />
    </div>
  );
}

export default PersonalData;
