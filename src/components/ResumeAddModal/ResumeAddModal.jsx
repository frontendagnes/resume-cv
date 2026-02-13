import { useState, useEffect, useCallback } from "react";
import useForm from "../../hooks/useForm";
import "../../styles/modalStyles.css";
import "./ResumeAddModal.css";
import { ALERT_ERROR } from "../../state/actionTypes.js";
import { useStateValue } from "../../state/StateProvider.jsx";

import { saveCV, getFullCV } from "../../api/cvFunction.jsx";
import { RESUME_STEPS } from "../AddResumeSteps/resumeSteps.config.jsx";
import { validateWizardSteps } from "./resumeAddModal.utils.jsx";
import { validatePersonalData } from "../PersonalData/validationPerson";
// mui
import CloseIcon from "@mui/icons-material/Close";

//components
import AntySpam from "../AntySpam/AntySpam";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import MultiStepper from "../MultiStepper/MultiStepper";
import StepRenderer from "./StepRenderer.jsx";
import StepActions from "./StepActions.jsx";

const DEFAULT_CLAUSE =
  "Wyrażam zgodę na przetwarzanie moich danych osobowych dla potrzeb niezbędnych do realizacji procesu rekrutacji (zgodnie z ustawą z dnia 10 maja 2018 roku o ochronie danych osobowych (Dz. Ustaw z 2018, poz. 1000) oraz zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 z dnia 27 kwietnia 2016 r. w sprawie ochrony osób fizycznych w związku z przetwarzaniem danych osobowych i w sprawie swobodnego przepływu takich danych oraz uchylenia dyrektywy 95/46/WE (RODO)).";
const initialState = {
  title: "",
  targetPosition: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  clause: DEFAULT_CLAUSE,
  links: [],
  linksDraft: {
    label: "",
    url: "",
  },
  languages: [],
  languagesDraft: {
    name: "",
    level: "",
  },
  skillsAll: [],
  education: [],
  //pomocniczo nie zapisujemy do bazy
  educationDraft: {
    title: "",
    degree: "",
    startDate: "",
    endDate: "",
    description: "",
    skills: [],
  },
  experience: [],
  //pomocniczo nie zapisujemy do bazy
  experienceDraft: {
    title: "",
    position: "",
    startDate: "",
    endDate: "",
    description: "",
    skills: [],
  },
  courses: [],
  //pomocniczo nie zapisujemy do bazy
  coursesDraft: {
    title: "",
    provider: "",
    startDate: "",
    endDate: "",
    description: "",
    skills: [],
  },
  selectedImage: {},
};

function ResumeAddModal({ closeModal, cvId = null }) {
  const [, dispatch] = useStateValue();
  const isEditMode = cvId !== null;
  const [step, setStep] = useState(0);
  const [stepsErrors, setStepsErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const formHelper = useForm(initialState, validatePersonalData);
  const {
    formData,
    setFormData,
    testValue,
    setTestValue,
    antySpamError,
    message,
    setServerMessage,
    setErrors,
  } = formHelper;

  // console.log("Render ResumeAddModal >>>", formData);
  const fetchCVData = useCallback(async () => {
    if (!cvId) return;

    try {
      setLoading(true);
      const response = await getFullCV(cvId);
      setFormData({
        ...initialState,
        ...response,
      });
    } catch (error) {
      dispatch({ type: ALERT_ERROR, item: error.message });
    } finally {
      setLoading(false);
    }
  }, [cvId, setFormData, dispatch]);

  useEffect(() => {
    if (isEditMode) {
      fetchCVData();
    }
  }, [isEditMode, cvId, fetchCVData]);

  const steps = RESUME_STEPS;
  const currentStep = steps[step];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allStepsErrors = {};
    steps.forEach((stepItem) => {
      if (stepItem.validate) {
        const stepErr = stepItem.validate(formData);
        if (stepErr && Object.keys(stepErr).length > 0) {
          allStepsErrors[stepItem.key] = stepErr; // ✅ do nowego obiektu
        }
      }
    });

    // ✅ Ustawia błędy dla steppera
    setStepsErrors(allStepsErrors);
    const result = validateWizardSteps(steps, formData);

    if (!result.isValid) {
      setStep(result.stepIndex);
      setErrors(result.errors);
      setStepsErrors({ [steps[result.stepIndex].key]: result.errors });
      setServerMessage(
        `Uzupełnij wymagane pola w sekcji: ${steps[result.stepIndex].label}`,
      );
      return;
    }
    setStepsErrors({});
    try {
      console.log("Submited... CvsModal");
      // console.log("formData:", formData);
      const payload = isEditMode ? { ...formData, id: cvId } : formData;

      await saveCV(payload);
      closeModal();
    } catch (error) {
      console.error("SubmitResume >>>", error);
      setServerMessage(error.message);
    }
  };
  const next = () => {
    setStep((s) => Math.min(s + 1, steps.length - 1));
    setStepsErrors((prev) => ({ ...prev, [currentStep.key]: {} }));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const canGoNext = steps.reduce((acc, stepConfig, index) => {
    acc[index] = stepConfig.canProceed(formData);
    return acc;
  }, {});

  if (loading) return <div className="loader">Ładowanie danych...</div>;

  return (
    <div className="modal__backdrop">
      <div className="modal resumeAddModal">
        <header className="modal__header">
          {/* <h3>Dodawanie nowego dokumentu</h3> */}
          <h3>
            {isEditMode ? "Edycja dokumentu" : "Dodawanie nowego dokumentu"}
          </h3>
          <CloseIcon onClick={closeModal} />
        </header>

        <MultiStepper
          steps={steps}
          oneStep={step}
          onOneStep={setStep}
          canGoNext={canGoNext}
          stepsErrors={stepsErrors}
        />
        <form
          className="modal__form"
          onSubmit={handleSubmit}
          autoComplete="off"
        >
          <StepRenderer stepConfig={currentStep} formHelper={formHelper} />

          <StepActions
            step={step}
            stepsLength={steps.length}
            onPrev={prev}
            onNext={next}
            canNext={canGoNext}
            isEdit={isEditMode}
          />

          <AntySpam test={testValue} setTest={setTestValue} />
        </form>

        {message && <div className="resume-error-message">{message}</div>}
        {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      </div>
    </div>
  );
}
export default ResumeAddModal;
