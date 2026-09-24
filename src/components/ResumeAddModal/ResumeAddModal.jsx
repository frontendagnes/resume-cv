import { useState, useEffect, useCallback, useRef } from "react";
import useForm from "../../hooks/useForm";
import "../../styles/modalStyles.css";
import "./ResumeAddModal.css";
import { initialState } from "./initialState.jsx";

import {
  ALERT_ERROR,
  OPEN_DIALOG,
  CLOSE_DIALOG,
  DELETE_DIALOG,
} from "../../state/actionTypes.js";
import { useStateValue } from "../../state/StateProvider.jsx";
import useSyncStatus from "../../hooks/useSyncStatus.jsx";
// import { useAutoSave } from "../../hooks/useAutoSave.jsx";
import { useClickAway } from "react-use";
import { saveCV, getFullCV } from "../../api/cvFunction.jsx";
import { RESUME_STEPS } from "../AddResumeSteps/resumeSteps.config.jsx";
import { validateWizardSteps } from "./resumeAddModal.utils.jsx";
// mui
import CloseIcon from "@mui/icons-material/Close";

//components
import AntySpam from "../AntySpam/AntySpam";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import MultiStepper from "../MultiStepper/MultiStepper";
import StepRenderer from "./StepRenderer.jsx";
import StepActions from "./StepActions.jsx";
import RenderLoader from "../RenderLoader/RenderLoader.jsx";
import SyncBadge from "../SyncBadge/SyncBadge.jsx";

function ResumeAddModal({ closeModal, cvId = null, isClosing }) {
  const [, dispatch] = useStateValue();
  const isEditMode = cvId !== null;
  const [step, setStep] = useState(0);
  const [stepsErrors, setStepsErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { isOnline, syncState, setSyncState } = useSyncStatus();
  const steps = RESUME_STEPS;
  const currentStep = steps[step];

  const dynamicValidator = useCallback(
    (values) => {
      if (currentStep && typeof currentStep.validate === "function") {
        return currentStep.validate(values);
      }
      return {};
    },
    [step],
  );

  const formHelper = useForm(initialState, dynamicValidator);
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
  const modalRef = useRef(null);
  useClickAway(modalRef, () => {
    closeModalWithConfirmation();
  });
  // useEffect(() => {
  //   // if (!isOnline) return;

  //   // Sprawdzamy czy użytkownik wpisał cokolwiek (np. imię, nazwisko, tytuł)
  //   const isFormTouched = Boolean(
  //     formData.title ||
  //     formData.firstName ||
  //     formData.lastName ||
  //     formData.email,
  //   );

  //   if (isFormTouched && syncState === "idle") {
  //     setSyncState("unsaved"); // Ustawiamy status oznaczający niezapisane zmiany
  //   }
  // }, [formData, isOnline, syncState, setSyncState]);
  useEffect(() => {
    // Jeśli już mamy stan "unsaved", nic więcej nie robimy (nie wywołujemy powtórnie setState)
    if (syncState === "unsaved") return;

    const isFormTouched = Boolean(
      formData.title ||
      formData.firstName ||
      formData.lastName ||
      formData.email,
    );

    if (isFormTouched && syncState === "idle") {
      setSyncState("unsaved");
    }
  }, [
    formData.title,
    formData.firstName,
    formData.lastName,
    formData.email,
    syncState,
    setSyncState,
  ]);
  // useAutoSave(formData, isOnline, setSyncState, 1000);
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
      setSyncState("syncing");
      const payload = isEditMode ? { ...formData, id: cvId } : formData;

      await saveCV(payload);
      setSyncState(isOnline ? "synced" : "offline");
      closeModal();
    } catch (error) {
      console.error("SubmitResume >>>", error);
      setSyncState("idle");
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

  const closeModalWithConfirmation = () => {
    if (syncState === "unsaved" || syncState === "syncing") {
      dispatch({
        type: OPEN_DIALOG,
        title: "Niezapisanie zmiany",
        item: "Czy na pewno chcesz zamknąć okno? Stracisz wszystkie niezapisane dane.",
        action: () => {
          closeModal();
          dispatch({ type: CLOSE_DIALOG });
        },
      });
    } else {
      closeModal();
    }
  };

  if (loading) return <RenderLoader />;

  return (
    <div
      className={`modal__backdrop ${isClosing ? "modal__backdrop--closing" : ""}`}
    >
      <div
        ref={modalRef}
        className={`modal resumeAddModal ${isClosing ? "modal--closing" : ""}`}
      >
        <header className="modal__header">
          <div className="modal__header-title">
            <h3>
              {isEditMode ? "Edycja dokumentu" : "Dodawanie nowego dokumentu"}
            </h3>
            <SyncBadge syncState={syncState} variant="editor" />
          </div>
          <CloseIcon onClick={closeModalWithConfirmation} />
          <p className="step__required-info">
            <span className="asterisk">*</span> Pola obowiązkowe
          </p>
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
