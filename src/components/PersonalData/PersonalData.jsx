import { useState } from "react";
import "./PersonalData.css";
import { useStateValue } from "../../state/StateProvider";
import useForm from "../../hooks/useForm";
import { validatePersonalData } from "./validationPerson";
import { savePersonalData } from "../../api/personalFunctions";

//components
import { fetchPersonalData } from "../../api/fetchFunctions";
import PersonalDataList from "../PersonalDataList/PersonalDataList";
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
  const [isClosing, setIsClosing] = useState(false);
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

  const closeModal = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setOpenModal(false);
    }, 400);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage("");
    if (!validateForm()) {
      return;
    }
    try {
      await savePersonalData(formData);
      await fetchPersonalData(dispatch);
      setFormData(initialState);
    } catch (error) {
      setServerMessage(error.message);
    }
    closeModal();
  };

  return (
    <div className="personalData">
      <PersonalDataHero openModal={() => setOpenModal(true)} />
      {(openModel || isClosing) && (
        <PersonalDataModal
          closeModal={closeModal}
          handleSubmit={handleSubmit}
          formData={formData}
          errors={errors}
          handleChange={handleChange}
          testValue={testValue}
          setTestValue={setTestValue}
          isClosing={isClosing}
          message={message}
          antySpamError={antySpamError}
        />
      )}
      <div className="personalData__list">
        <h3>Lista dostępnych danych</h3>
        <PersonalDataList />
      </div>
    </div>
  );
}

export default PersonalData;
