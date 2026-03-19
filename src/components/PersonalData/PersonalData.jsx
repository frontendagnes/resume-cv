import { useState } from "react";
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
import PersonalDataModal from "./PersonalDataModal";
import PersonalDataHero from "./PersonalDataHero";
const initialState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  // summary: "", //dodatkowy opis - podsumowanie
};

function PersonalData() {
  const [openModel, setOpenModal] = useState(false);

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
  const closeModal = () => {
    setOpenModal(false);
  };
  return (
    <div className="personalData">
      {/* <button type="button" onClick={() => setOpenModal(true)}>
        Otwórz Modal
      </button> */}
      <PersonalDataHero openModal={() => setOpenModal(true)} />
      {openModel && (
        <PersonalDataModal
          closeModal={closeModal}
          handleSubmit={handleSubmit}
          formData={formData}
          errors={errors}
          handleChange={handleChange}
          testValue={testValue}
          setTestValue={setTestValue}
        />
      )}
      <div className="resume-error-message">{message}</div>
      {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      <PersonalDataList />
    </div>
  );
}

export default PersonalData;
