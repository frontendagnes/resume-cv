import { useState, useRef, useEffect } from "react";
import useForm from "../../hooks/useForm";
import "../../styles/modalStyles.css";
import "./ResumeAddModal.css";
import { useClickAway } from "react-use";
import { validatePersonalData } from "../PersonalData/validationPerson";
// icons
import CloseIcon from "@mui/icons-material/Close";
//components

import ButtonApp from "../ButtonApp/ButtonApp";
import AntySpam from "../AntySpam/AntySpam";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
//steps
import Step1 from "../AddResumeSteps/Step1";
import Step2 from "../AddResumeSteps/Step2";
import Step3 from "../AddResumeSteps/Step3";
import Step4 from "../AddResumeSteps/Step4";

const initialState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  genericSkill: "",
};
function ResumeAddModal({ closeModal }) {
  const [step, setStep] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [skillsAll, setSkillsAll] = useState([]);
  // { id, imagePath }

  const {
    formData,
    errors,
    handleChange,
    testValue,
    setTestValue,
    isViewTips,
    setIsViewTips,
    handleChangeTip,
    validateForm,
    setFormData,
    setServerMessage,
    setFormDataWithValidation,
  } = useForm(initialState, validatePersonalData);

  const closeRef = useRef(null);
  useClickAway(closeRef, () => {
    setIsViewTips(false);
  });

  const handleSelectImage = (image) => {
    setSelectedImage(image);
  };
  const steps = [
    {
      id: 1,
      component: (
        <Step1
          onSelectImage={handleSelectImage}
          selectedImage={selectedImage}
          onSelectedImage={setSelectedImage}
        />
      ),
    },
    {
      id: 2,
      component: (
        <Step2
          formData={formData}
          handleChange={handleChangeTip}
          errors={errors}
          isViewTips={isViewTips}
          onFormDataWithValidation={setFormDataWithValidation}
          onIsViewTips={setIsViewTips}
        />
      ),
    },
    {
      id: 3,
      component: (
        <Step3
          skills={skillsAll}
          onSkills={setSkillsAll}
          formData={formData}
          onFormData={setFormData}
          handleChange={handleChange}
          errors={errors}
        />
      ),
    },
    {
      id: 4,
      component: <Step4 />,
    },
  ];
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Submited... CvsModal");
    console.log("formData:", formData, selectedImage, skillsAll);
  };
  const next = () => {
    // Jeśli to ostatni element (length - 1), wróć do 0, w przeciwnym razie +1
    if (step === steps.length - 1) {
      setStep(0);
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const prev = () => {
    // Jeśli to pierwszy element (0), wróć do ostatniego, w przeciwnym razie -1
    if (step === 0) {
      setStep(steps.length - 1);
    } else {
      setStep((prev) => prev - 1);
    }
  };

  const viewStep = () => {
    return steps[step]?.component || null;
  };

  const canGoNextStep2 = Object.values(formData).every(
    (value) => value?.toString().trim() !== ""
  );
  const canGoNext = {
    // 0: !!selectedImage,
    0: true,
    // 1: canGoNextStep2,
    1: true,
    2: true,
  };

  return (
    <div className="modal__backdrop ">
      <div className="modal resumeAddModal">
        <header className="modal__header">
          <h3>Dodawanie nowego dokumentu</h3>
          <CloseIcon onClick={closeModal} />
        </header>
        <div className="stepper-dots">
          {steps.map((s, index) => (
            <div
              key={s.id}
              className={`dot ${index === step ? "active" : ""}`}
              onClick={() => setStep(index)}
            />
          ))}
        </div>
        <form className="modal__form" onSubmit={handleSubmit} ref={closeRef}>
          {viewStep()}
          <div className="modal__actions">
            {step > 0 && (
              <ButtonApp
                type="button"
                onClick={prev}
                text="Wstecz"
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
            )}
            {step < steps.length - 1 && (
              <ButtonApp
                type="button"
                onClick={next}
                text="Następny"
                disabled={!canGoNext[step]}
              />
            )}

            {step === steps.length - 1 && (
              <ButtonApp type="submit" text="Zapisz dane" />
            )}
          </div>
          <AntySpam test={testValue} setTest={setTestValue} />
        </form>
      </div>
    </div>
  );
}

export default ResumeAddModal;
