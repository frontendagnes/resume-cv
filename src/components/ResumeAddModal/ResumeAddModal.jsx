// src/components/ResumeAddModal/ResumeAddModal.jsx

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import useForm from "../../hooks/useForm";
import useResumeSync from "../../hooks/useResumeSync";

import "../../styles/modalStyles.css";
import "./ResumeAddModal.css";

import { initialState } from "./initialState.jsx";

import {
  ALERT_ERROR,
  OPEN_DIALOG,
  CLOSE_DIALOG,
} from "../../state/actionTypes.js";

import { useStateValue } from "../../state/StateProvider.jsx";
import { useClickAway } from "react-use";
import { saveCV, getFullCV } from "../../api/cvFunction.jsx";
import { RESUME_STEPS } from "../AddResumeSteps/resumeSteps.config.jsx";
import { validateWizardSteps } from "./resumeAddModal.utils.jsx";

// MUI
import CloseIcon from "@mui/icons-material/Close";

// COMPONENTS
import AntySpam from "../AntySpam/AntySpam";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import MultiStepper from "../MultiStepper/MultiStepper";
import StepRenderer from "./StepRenderer.jsx";
import StepActions from "./StepActions.jsx";
import RenderLoader from "../RenderLoader/RenderLoader.jsx";
import SyncBadge from "../SyncBadge/SyncBadge.jsx";

// RESUME ADD MODAL
function ResumeAddModal({ closeModal, cvId = null, isClosing }) {
  // GLOBAL STATE
  const [, dispatch] = useStateValue();

  // MODAL MODE
  const isEditMode = cvId !== null;

  // LOCAL STATE
  const [step, setStep] = useState(0);
  const [stepsErrors, setStepsErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // STEPS
  const steps = RESUME_STEPS;
  const currentStep = steps[step];

  // FORM VALIDATION
  const dynamicValidator = useCallback(
    (values) => {
      if (currentStep && typeof currentStep.validate === "function") {
        return currentStep.validate(values);
      }

      return {};
    },
    [currentStep],
  );
  // FORM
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

  // INITIAL FORM DATA
  const initialFormDataRef = useRef(initialState);

  // RESUME SYNC
  const { syncState, isFormChanged, startSync, finishSync, failSync } =
    useResumeSync({
      formData,
      initialFormData: initialFormDataRef,
    });

  // MODAL REF
  const modalRef = useRef(null);

  // FETCH CV DATA
  const fetchCVData = useCallback(async () => {
    if (!cvId) {
      return;
    }

    try {
      setLoading(true);

      const response = await getFullCV(cvId);

      const loadedFormData = {
        ...initialState,
        ...response,
      };

      // Ustawiamy dane początkowe przed aktualizacją formularza.
      initialFormDataRef.current = loadedFormData;

      setFormData(loadedFormData);
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: error.message,
      });
    } finally {
      setLoading(false);
    }
  }, [cvId, setFormData, dispatch]);

  // INITIALIZE EDIT MODE
  useEffect(() => {
    if (isEditMode) {
      void fetchCVData();
    }
  }, [isEditMode, fetchCVData]);

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    // WALIDACJA WSZYSTKICH SEKCJI – BŁĘDY FORMULARZA
    const allStepsErrors = {};

    steps.forEach((stepItem) => {
      if (stepItem.validate) {
        const stepErr = stepItem.validate(formData);

        if (stepErr && Object.keys(stepErr).length > 0) {
          allStepsErrors[stepItem.key] = stepErr;
        }
      }
    });

    // USTAWIENIE BŁĘDÓW DLA STEPPERA
    setStepsErrors(allStepsErrors);

    // WALIDACJA KREATORA – PIERWSZY NIEPOPRAWNY KROK
    const result = validateWizardSteps(steps, formData);

    if (!result.isValid) {
      setStep(result.stepIndex);

      setErrors(result.errors);

      setStepsErrors((prev) => ({
        ...prev,
        [steps[result.stepIndex].key]: result.errors,
      }));

      setServerMessage(
        `Uzupełnij wymagane pola w sekcji: ${steps[result.stepIndex].label}`,
      );

      return;
    }

    setStepsErrors({});

    // ZAPIS CV
    try {
      startSync();
      const selectedImage = formData.selectedImage || {};

      const payload = {
        ...formData,
        ...(isEditMode ? { id: cvId } : {}),
        imageId: selectedImage.id || null,
        imagePath: selectedImage.imagePath || null,
      };
      // const payload = isEditMode ? { ...formData, id: cvId } : formData;

      const result = await saveCV(payload);

      finishSync(result);

      closeModal();
    } catch (error) {
      console.error("SubmitResume >>>", error);

      failSync();

      setServerMessage(error.message);
    }
  };

  // NEXT STEP
  const next = () => {
    setStep((s) => Math.min(s + 1, steps.length - 1));

    setStepsErrors((prev) => ({
      ...prev,
      [currentStep.key]: {},
    }));
  };

  // PREVIOUS STEP
  const prev = () => {
    setStep((s) => Math.max(s - 1, 0));
  };

  // CHECK WHICH STEPS CAN BE OPENED
  const canGoNext = useMemo(() => {
    return steps.reduce((acc, stepConfig, index) => {
      acc[index] = stepConfig.canProceed(formData);

      return acc;
    }, {});
  }, [steps, formData]);

  // CLOSE MODAL WITH CONFIRMATION
  const closeModalWithConfirmation = useCallback(() => {
    if (syncState === "syncing" || isFormChanged) {
      dispatch({
        type: OPEN_DIALOG,
        title: "Niezapisanie zmiany",
        item: "Czy na pewno chcesz zamknąć okno? Stracisz wszystkie niezapisane dane.",
        action: () => {
          closeModal();

          dispatch({
            type: CLOSE_DIALOG,
          });
        },
      });
    } else {
      closeModal();
    }
  }, [syncState, isFormChanged, dispatch, closeModal]);

  // CLICK AWAY
  useClickAway(modalRef, closeModalWithConfirmation);

  // LOADING
  if (loading) {
    return <RenderLoader />;
  }

  // RENDER
  return (
    <div
      className={`modal__backdrop ${
        isClosing ? "modal__backdrop--closing" : ""
      }`}
    >
      <div
        ref={modalRef}
        className={`modal resumeAddModal ${isClosing ? "modal--closing" : ""}`}
      >
        {/* HEADER */}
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

        {/* STEPPER */}
        <MultiStepper
          steps={steps}
          oneStep={step}
          onOneStep={setStep}
          canGoNext={canGoNext}
          stepsErrors={stepsErrors}
        />

        {/* FORM */}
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
            isFormChanged={isFormChanged}
          />

          <AntySpam test={testValue} setTest={setTestValue} />
        </form>

        {/* ERROR MESSAGES */}
        {message && <div className="resume-error-message">{message}</div>}
        {antySpamError && <ValidationErrorMessage text={antySpamError} />}
      </div>
    </div>
  );
}

export default ResumeAddModal;

// import { useState, useEffect, useCallback, useRef } from "react";
// import useForm from "../../hooks/useForm";
// import "../../styles/modalStyles.css";
// import "./ResumeAddModal.css";
// import isEqual from "lodash/isEqual.js";
// import { initialState } from "./initialState.jsx";

// import {
//   ALERT_ERROR,
//   OPEN_DIALOG,
//   CLOSE_DIALOG,
// } from "../../state/actionTypes.js";
// import { useStateValue } from "../../state/StateProvider.jsx";
// import useSyncStatus from "../../hooks/useSyncStatus.jsx";
// // import { useAutoSave } from "../../hooks/useAutoSave.jsx";
// import { useClickAway } from "react-use";
// import { saveCV, getFullCV } from "../../api/cvFunction.jsx";
// import { RESUME_STEPS } from "../AddResumeSteps/resumeSteps.config.jsx";
// import { validateWizardSteps } from "./resumeAddModal.utils.jsx";
// // mui
// import CloseIcon from "@mui/icons-material/Close";

// //components
// import AntySpam from "../AntySpam/AntySpam";
// import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
// import MultiStepper from "../MultiStepper/MultiStepper";
// import StepRenderer from "./StepRenderer.jsx";
// import StepActions from "./StepActions.jsx";
// import RenderLoader from "../RenderLoader/RenderLoader.jsx";
// import SyncBadge from "../SyncBadge/SyncBadge.jsx";

// function ResumeAddModal({ closeModal, cvId = null, isClosing }) {
//   const [, dispatch] = useStateValue();
//   const isEditMode = cvId !== null;
//   const [step, setStep] = useState(0);
//   const [stepsErrors, setStepsErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const { isOnline, syncState, setSyncState } = useSyncStatus();
//   const steps = RESUME_STEPS;
//   const currentStep = steps[step];

//   const dynamicValidator = useCallback(
//     (values) => {
//       if (currentStep && typeof currentStep.validate === "function") {
//         return currentStep.validate(values);
//       }
//       return {};
//     },
//     [step],
//   );

//   const formHelper = useForm(initialState, dynamicValidator);
//   const {
//     formData,
//     setFormData,
//     testValue,
//     setTestValue,
//     antySpamError,
//     message,
//     setServerMessage,
//     setErrors,
//   } = formHelper;
//   const modalRef = useRef(null);

//   useClickAway(modalRef, () => {
//     closeModalWithConfirmation();
//   });

//   const initialFormDataRef = useRef(initialState);
//   const isFormChanged = !isEqual(formData, initialFormDataRef.current);

//   useEffect(() => {
//     if (syncState === "syncing") return;

//     if (isFormChanged) {
//       if (syncState !== "unsaved") {
//         setSyncState("unsaved");
//       }
//     } else if (syncState === "unsaved") {
//       setSyncState(isOnline ? "idle" : "offline");
//     }
//   }, [isFormChanged, syncState, isOnline, setSyncState]);
//   // useAutoSave(formData, isOnline, setSyncState, 1000);
//   // console.log("Render ResumeAddModal >>>", formData);
//   const fetchCVData = useCallback(async () => {
//     if (!cvId) return;

//     try {
//       setLoading(true);
//       const response = await getFullCV(cvId);
//       const loadedFormData = {
//         ...initialState,
//         ...response,
//       };
//       initialFormDataRef.current = loadedFormData;
//       setFormData(loadedFormData);
//     } catch (error) {
//       dispatch({ type: ALERT_ERROR, item: error.message });
//     } finally {
//       setLoading(false);
//     }
//   }, [cvId, setFormData, dispatch]);

//   useEffect(() => {
//     if (isEditMode) {
//       void fetchCVData();
//     }
//   }, [isEditMode, cvId, fetchCVData]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
// const allStepsErrors = {};
// steps.forEach((stepItem) => {
//   if (stepItem.validate) {
//     const stepErr = stepItem.validate(formData);
//     if (stepErr && Object.keys(stepErr).length > 0) {
//       allStepsErrors[stepItem.key] = stepErr; // ✅ do nowego obiektu
//     }
//   }
// });

//     // ✅ Ustawia błędy dla steppera
//     setStepsErrors(allStepsErrors);
//     const result = validateWizardSteps(steps, formData);

//     if (!result.isValid) {
//       setStep(result.stepIndex);
//       setErrors(result.errors);
//       setStepsErrors({ [steps[result.stepIndex].key]: result.errors });
//       setServerMessage(
//         `Uzupełnij wymagane pola w sekcji: ${steps[result.stepIndex].label}`,
//       );
//       return;
//     }
//     setStepsErrors({});
//     try {
//       console.log("Submited... CvsModal");
//       // console.log("formData:", formData);
//       setSyncState("syncing");
//       const payload = isEditMode ? { ...formData, id: cvId } : formData;

//       await saveCV(payload);
//       setSyncState(isOnline ? "synced" : "unsaved");
//       closeModal();
//     } catch (error) {
//       console.error("SubmitResume >>>", error);
//       setSyncState("unsaved");
//       setServerMessage(error.message);
//     }
//   };
//   const next = () => {
//     setStep((s) => Math.min(s + 1, steps.length - 1));
//     setStepsErrors((prev) => ({ ...prev, [currentStep.key]: {} }));
//   };
//   const prev = () => setStep((s) => Math.max(s - 1, 0));

//   const canGoNext = steps.reduce((acc, stepConfig, index) => {
//     acc[index] = stepConfig.canProceed(formData);
//     return acc;
//   }, {});

//   const closeModalWithConfirmation = () => {
//     if (syncState === "syncing" || isFormChanged) {
//       dispatch({
//         type: OPEN_DIALOG,
//         title: "Niezapisanie zmiany",
//         item: "Czy na pewno chcesz zamknąć okno? Stracisz wszystkie niezapisane dane.",
//         action: () => {
//           closeModal();
//           dispatch({ type: CLOSE_DIALOG });
//         },
//       });
//     } else {
//       closeModal();
//     }
//   };

//   if (loading) return <RenderLoader />;

//   return (
//     <div
//       className={`modal__backdrop ${isClosing ? "modal__backdrop--closing" : ""}`}
//     >
//       <div
//         ref={modalRef}
//         className={`modal resumeAddModal ${isClosing ? "modal--closing" : ""}`}
//       >
//         <header className="modal__header">
//           <div className="modal__header-title">
//             <h3>
//               {isEditMode ? "Edycja dokumentu" : "Dodawanie nowego dokumentu"}
//             </h3>
//             <SyncBadge syncState={syncState} variant="editor" />
//           </div>
//           <CloseIcon onClick={closeModalWithConfirmation} />
//           <p className="step__required-info">
//             <span className="asterisk">*</span> Pola obowiązkowe
//           </p>
//         </header>

//         <MultiStepper
//           steps={steps}
//           oneStep={step}
//           onOneStep={setStep}
//           canGoNext={canGoNext}
//           stepsErrors={stepsErrors}
//         />
//         <form
//           className="modal__form"
//           onSubmit={handleSubmit}
//           autoComplete="off"
//         >
//           <StepRenderer stepConfig={currentStep} formHelper={formHelper} />

//           <StepActions
//             step={step}
//             stepsLength={steps.length}
//             onPrev={prev}
//             onNext={next}
//             canNext={canGoNext}
//             isEdit={isEditMode}
//           />

//           <AntySpam test={testValue} setTest={setTestValue} />
//         </form>

//         {message && <div className="resume-error-message">{message}</div>}
//         {antySpamError && <ValidationErrorMessage text={antySpamError} />}
//       </div>
//     </div>
//   );
// }
// export default ResumeAddModal;
