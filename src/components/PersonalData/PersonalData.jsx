import "./PersonalData.css";
import { useStateValue } from "../../state/StateProvider";
import useForm from "../../hooks/useForm";
import { validatePersonalData } from "./validationPerson";
import { savePersonalData } from "../../api/personalFunctions";

//components
import ButtonApp from "../ButtonApp/ButtonApp";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import AntySpam from "../AntySpam/AntySpam";
import { fetchPersonalData } from "../../api/fetchFunctions";
import PersonalDataList from "../PersonalDataList/PersonalDataList";
import PersonalDataInputs from "../PersonaDataInputs/PersonalDataInputs";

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
    setFormData,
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
      setFormData(initialState);
    } catch (error) {
      setServerMessage(error.message);
    }
  };

  return (
    <div className="personalData">
      <form onSubmit={handleSubmit} className="shadow">
        <PersonalDataInputs
          formData={formData}
          handleChange={handleChange}
          errors={errors}
        />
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
