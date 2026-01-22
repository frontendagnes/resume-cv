import { useState } from "react";
import useForm from "../../hooks/useForm";
import "../../styles/modalStyles.css";
import "./ResumeAddModal.css";
// import { getResumeSteps } from "../ResumeAddModal/getResumeSteps";
import {
  RESUME_STEPS,
  // canLeaveStep,
} from "./resumeSteps.config";
import { validatePersonalData } from "../PersonalData/validationPerson";
// mui
import CloseIcon from "@mui/icons-material/Close";

//components
import AntySpam from "../AntySpam/AntySpam";
import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
import MultiStepper from "../MultiStepper/MultiStepper";
import StepRenderer from "./StepRenderer.jsx";
import StepActions from "./StepActions.jsx";
const initialState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  skillsAll: [],
  education: [], // Tablica obiektów { school, period, skills: [] }
  experience: [], // Tablica obiektów { company, position, period, skills: [] }
  courses: [],
  selectedImage: {},
};

function ResumeAddModal({ closeModal }) {
  const [step, setStep] = useState(0);

  const formHelper = useForm(initialState, validatePersonalData);
  const { formData, errors, testValue, setTestValue, antySpamError, message } =
    formHelper;

  const steps = RESUME_STEPS;
  const currentStep = steps[step];

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Submited... CvsModal");
    console.log("formData:", formData);
  };

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const canGoNextStep2 = Object.values(formData).every(
    (value) => value?.toString().trim() !== "",
  );
  const canGoNext = {
    0: true, // Krok 1: Zdjęcie (opcjonalne)
    1: canGoNextStep2,
    2: true, // Krok 3: Umiejętności (opcjonalne)
    3: true, // Krok 4: Edukacja (opcjonalna)
    4: true, // Krok 5: Doświadczenie (opcjonalne)
  };

  return (
    <div className="modal__backdrop">
      <div className="modal resumeAddModal">
        <header className="modal__header">
          <h3>Dodawanie nowego dokumentu</h3>
          <CloseIcon onClick={closeModal} />
        </header>

        <MultiStepper
          steps={steps}
          oneStep={step}
          onOneStep={setStep}
          canGoNext={canGoNext}
        />

        <form className="modal__form" onSubmit={handleSubmit}>
          <StepRenderer stepKey={currentStep.key} formHelper={formHelper} />

          <StepActions
            step={step}
            stepsLength={steps.length}
            onPrev={prev}
            onNext={next}
            canNext={canGoNext}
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
// import { useState } from "react";
// import useForm from "../../hooks/useForm";
// import "../../styles/modalStyles.css";
// import "./ResumeAddModal.css";
// import { getResumeSteps } from "../ResumeAddModal/getResumeSteps";
// import { validatePersonalData } from "../PersonalData/validationPerson";
// // mui
// import CloseIcon from "@mui/icons-material/Close";

// //components
// import ButtonApp from "../ButtonApp/ButtonApp";
// import AntySpam from "../AntySpam/AntySpam";
// import ValidationErrorMessage from "../ValidationError/ValidationErrorMessage";
// import MultiStepper from "../MultiStepper/MultiStepper";

// const initialState = {
//   firstName: "",
//   lastName: "",
//   email: "",
//   phone: "",
//   city: "",
//   skillsAll: [],
//   education: [], // Tablica obiektów { school, period, skills: [] }
//   experience: [], // Tablica obiektów { company, position, period, skills: [] }
//   courses: [],
//   selectedImage: {},
// };
// function ResumeAddModal({ closeModal }) {
//   const [step, setStep] = useState(0);

//   const formHelper = useForm(initialState, validatePersonalData);
//   const {
//     formData,
//     testValue,
//     setTestValue,
//     antySpamError,
//     message,
//   } = formHelper;

//   // Wywołujemy hooka przekazując wszystko, czego potrzebują sub-komponenty
//   const steps = getResumeSteps({ ...formHelper });

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Submited... CvsModal");
//     console.log("formData:", formData);
//   };

//   const next = () =>
//     setStep((prev) => (prev < steps.length - 1 ? prev + 1 : 0));
//   const prev = () =>
//     setStep((prev) => (prev > 0 ? prev - 1 : steps.length - 1));

//   const canGoNextStep2 = Object.values(formData).every(
//     (value) => value?.toString().trim() !== "",
//   );
// const canGoNext = {
//   0: true,
//   1: canGoNextStep2,
//   2: true,
//   3: true,
//   4: true,
// };

//   return (
//     <div className="modal__backdrop">
//       <div className="modal resumeAddModal">
//         <header className="modal__header">
//           <h3>Dodawanie nowego dokumentu</h3>
//           <CloseIcon onClick={closeModal} />
//         </header>

//         <MultiStepper
//           steps={steps}
//           oneStep={step}
//           onOneStep={setStep}
//           canGoNext={canGoNext}
//         />

//         <form className="modal__form" onSubmit={handleSubmit}>
//           {steps[step].component}

//           <div className="modal__actions">
//             {step > 0 && (
//               <ButtonApp
//                 type="button"
//                 onClick={prev}
//                 text="Wstecz"
//                 style={{
//                   backgroundColor: "var(--border-light)",
//                   color: "var(--text-muted)",
//                   border: "1px solid var(--border-light)",
//                   boxShadow: "none",
//                   "&:hover": {
//                     backgroundColor: "var(--input-bg)",
//                     transform: "translateY(-2px)",
//                     filter: "brightness(0.9)",
//                   },
//                 }}
//               />
//             )}
//             {step < steps.length - 1 ? (
//               <ButtonApp
//                 onClick={next}
//                 text="Następny"
//                 disabled={!canGoNext[step]}
//               />
//             ) : (
//               <ButtonApp type="submit" text="Zapisz dane" />
//             )}
//           </div>
//           <AntySpam test={testValue} setTest={setTestValue} />
//         </form>
//         <div className="resume-error-message">{message}</div>
//         {antySpamError && <ValidationErrorMessage text={antySpamError} />}
//       </div>
//     </div>
//   );
// }
// export default ResumeAddModal;
