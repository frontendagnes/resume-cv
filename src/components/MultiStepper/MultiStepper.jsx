import Box from "@mui/material/Box";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";

function MultiStepper({ steps, oneStep, onOneStep, canGoNext, stepsErrors }) {
  const handleStepClick = (targetIndex) => {
    // Pozwól wrócić wstecz zawsze
    if (targetIndex <= oneStep) {
      onOneStep(targetIndex);
      return;
    }

    // Sprawdź wszystkie kroki między bieżącym a celem
    const stepsInBetween = steps.slice(oneStep, targetIndex);
    const allOk = stepsInBetween.every((_, idx) => canGoNext[oneStep + idx]);

    if (allOk) {
      onOneStep(targetIndex);
    }
  };
  return (
    <Box sx={{ width: "100%", marginBottom: "2rem" }}>
      <Stepper activeStep={oneStep} alternativeLabel>
        {steps.map((stepItem, index) => {
          const stepError = stepsErrors?.[stepItem.key];
          const hasError = stepError && Object.keys(stepError).length > 0;

          const isLocked = index > oneStep && !canGoNext[oneStep];

          return (
            <Step
              key={stepItem.id}
              onClick={() => !isLocked && handleStepClick(index)}
              sx={{ cursor: isLocked ? "not-allowed !important" : "pointer" }}
            >
              <StepLabel
                error={hasError || undefined}
                sx={{
                  cursor: isLocked ? "not-allowed !important" : "pointer",
                  "& .MuiStepLabel-label": {
                    color: hasError
                      ? "#d32f2f"
                      : isLocked
                        ? "var(--text-muted)" // wyszarzone dla zablokowanych
                        : "var(--text-base)",
                    opacity: isLocked ? 0.5 : 1,
                    "&.Mui-active": {
                      color: hasError ? "#d32f2f" : "var(--primary)",
                    },
                    "&.Mui-completed": {
                      color: hasError ? "#d32f2f" : "var(--primary)",
                    },
                  },
                  "& .MuiStepIcon-root": {
                    color: isLocked
                      ? "var(--border-light)" // kolor ikonki zablokowanej
                      : hasError
                        ? "#d32f2f"
                        : "var(--border-light)",
                    opacity: isLocked ? 0.5 : 1,
                    "&.Mui-active": {
                      color: hasError ? "#d32f2f" : "var(--primary)",
                    },
                    "&.Mui-completed": {
                      color: hasError ? "#d32f2f" : "var(--primary)",
                    },
                  },
                }}
              >
                {stepItem.label}
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
}

export default MultiStepper;

// import Box from "@mui/material/Box";
// import Stepper from "@mui/material/Stepper";
// import Step from "@mui/material/Step";
// import StepLabel from "@mui/material/StepLabel";
// function MultiStepper({
//   steps,
//   oneStep,
//   onOneStep,
//   canGoNext,
//   stepsErrors = {},
// }) {
//   const handleStepClick = (targetIndex) => {
//     if (targetIndex < oneStep) {
//       onOneStep(targetIndex);
//       return;
//     }

//     if (targetIndex === oneStep + 1 && canGoNext[oneStep]) {
//       onOneStep(targetIndex);
//     } else if (targetIndex > oneStep && canGoNext[oneStep]) {
//       onOneStep(targetIndex);
//     }
//   };

//   return (
//     <Box sx={{ width: "100%", marginBottom: "2rem" }}>
//       <Stepper activeStep={oneStep} alternativeLabel>
//         {steps.map((stepItem, index) => {
//           const hasError =
//             stepsErrors[stepItem.key] &&
//             Object.keys(stepsErrors[stepItem.key]).length > 0;
//           const isLocked = index > oneStep && !canGoNext[oneStep];
//           const isCompleted = index < oneStep && !hasError;

//           return (
//             <Step
//               key={stepItem.id}
//               onClick={() => !isLocked && handleStepClick(index)}
//               sx={{
//                 cursor: isLocked ? "not-allowed !important" : "pointer",
//               }}
//             >
//               <StepLabel
//                 sx={{
//                   cursor: isLocked ? "not-allowed !important" : "pointer",
//                   "& .MuiStepLabel-label": {
//                     color: hasError
//                       ? "#d32f2f" // czerwony dla błędów
//                       : isCompleted
//                         ? "var(--primary)" // zielony/primary dla ukończonych
//                         : "var(--text-muted)", // domyślny dla aktywnego/nieukończonego
//                     fontWeight: 500,
//                     opacity: isLocked ? 0.5 : 1,
//                     "&.Mui-active": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
//                     },
//                     "&.Mui-completed": {
//                       color: isCompleted ? "var(--primary)" : undefined,
//                     },
//                   },
//                   "& .MuiStepIcon-root": {
//                     color: hasError
//                       ? "#d32f2f"
//                       : isCompleted
//                         ? "var(--primary)"
//                         : "var(--border-light)",
//                     opacity: isLocked ? 0.5 : 1,
//                     "&.Mui-active": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
//                     },
//                     "&.Mui-completed": {
//                       color: isCompleted ? "var(--primary)" : undefined,
//                     },
//                   },
//                 }}
//               >
//                 {stepItem.label}
//               </StepLabel>
//             </Step>
//           );
//         })}
//       </Stepper>
//     </Box>
//   );
// }

// export default MultiStepper;
