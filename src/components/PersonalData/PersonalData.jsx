import { useState } from "react";
import "./PersonalData.css";
import { useStateValue } from "../../state/StateProvider";
import useForm from "../../hooks/useForm";
import { validatePersonalData } from "./validationPerson";
import { savePersonalData } from "../../api/personalFunctions";
// import { saveCVToDb } from "../../api/db/cv.js";
import { fetchPersonalData } from "../../api/fetchFunctions";
import PersonalDataList from "../PersonalDataList/PersonalDataList";
import PersonalDataModal from "./PersonalDataModal";
import PersonalDataHero from "./PersonalDataHero";
import OfflineAlert from "../OfflineAlert/OfflineAlert";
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

    if (!validateForm()) return;

    try {
      // 1. Wywołujemy savePersonalData (sama wie, czy zapisać w API, czy w IndexedDB + kolejka)
      await savePersonalData(formData);

      // 2. Pobieramy zaktualizowaną tablicę (getPersonalData pobierze z API lub z IndexedDB w offline) i aktualizujemy Redux
      await fetchPersonalData(dispatch);

      // 3. Czyszczenie i zamknięcie
      setFormData(initialState);
      closeModal();
    } catch (error) {
      setServerMessage(error.message || "Błąd zapisu danych personalnych");
    }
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
        <OfflineAlert content="W trybie offline możesz jedynie dodawać i edytować dane personalne. Nie możesz usuwać ani ustawiać danych domyślnych." />
        <PersonalDataList />
      </div>
    </div>
  );
}

export default PersonalData;
