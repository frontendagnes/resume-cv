import Box from "@mui/material/Box";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Typography from "@mui/material/Typography";
import StepConnector, {
  stepConnectorClasses,
} from "@mui/material/StepConnector";
import Tooltip from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";

const CleanConnector = styled(StepConnector)(() => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 12,
    left: "calc(-50% + 12px)",
    right: "calc(50% + 12px)",
  },
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: "var(--border-light, #eaeaf0)",
    borderTopWidth: 2,
  },
}));

function MultiStepper({ steps, oneStep, onOneStep, canGoNext, stepsErrors }) {
  const handleStepClick = (targetIndex) => {
    if (targetIndex <= oneStep) {
      onOneStep(targetIndex);
      return;
    }

    const stepsInBetween = steps.slice(oneStep, targetIndex);
    const allOk = stepsInBetween.every((_, idx) => canGoNext[oneStep + idx]);

    if (allOk) {
      onOneStep(targetIndex);
    }
  };

  const currentStep = steps[oneStep];
  const currentStepError =
    currentStep &&
    stepsErrors?.[currentStep.key] &&
    Object.keys(stepsErrors[currentStep.key]).length > 0;

  return (
    <Box sx={{ width: "100%" }}>
      <Stepper
        activeStep={oneStep}
        alternativeLabel
        connector={<CleanConnector />}
        sx={{
          width: "100%",
          "& .MuiStep-root": {
            padding: 0,
          },
          "& .MuiStepLabel-root": {
            padding: 0,
          },
          "& .MuiStepLabel-iconContainer": {
            padding: 0,
          },
        }}
      >
        {steps.map((stepItem, index) => {
          const stepError = stepsErrors?.[stepItem.key];
          const hasError = stepError && Object.keys(stepError).length > 0;
          const isLocked = index > oneStep && !canGoNext[oneStep];

          return (
            <Step
              key={stepItem.id}
              onClick={() => !isLocked && handleStepClick(index)}
              sx={{
                cursor: isLocked ? "not-allowed !important" : "pointer",
              }}
            >
              <Tooltip title={stepItem.label} arrow placement="top">
                <StepLabel
                  error={hasError || undefined}
                  sx={{
                    "& .MuiStepIcon-root": {
                      fontSize: "1.6rem",
                      color: isLocked
                        ? "var(--border-light)"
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
                />
              </Tooltip>
            </Step>
          );
        })}
      </Stepper>

      {/* Wyświetlanie aktualnego kroku na wszystkich ekranach */}
      {currentStep && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            marginTop: "1rem",
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: "var(--text-muted)",
              fontSize: "0.85rem",
              marginBottom: "0.2rem",
            }}
          >
            Krok {oneStep + 1} z {steps.length}
          </Typography>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "1.1rem",
              color: currentStepError ? "#d32f2f" : "var(--text-base)",
            }}
          >
            {currentStep.label}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default MultiStepper;

// import Box from "@mui/material/Box";
// import Stepper from "@mui/material/Stepper";
// import Step from "@mui/material/Step";
// import StepLabel from "@mui/material/StepLabel";
// import Typography from "@mui/material/Typography";

// function MultiStepper({ steps, oneStep, onOneStep, canGoNext, stepsErrors }) {
//   const handleStepClick = (targetIndex) => {
//     // Pozwól wrócić wstecz zawsze
//     if (targetIndex <= oneStep) {
//       onOneStep(targetIndex);
//       return;
//     }

//     // Sprawdź wszystkie kroki między bieżącym a celem
//     const stepsInBetween = steps.slice(oneStep, targetIndex);

//     const allOk = stepsInBetween.every((_, idx) => canGoNext[oneStep + idx]);

//     if (allOk) {
//       onOneStep(targetIndex);
//     }
//   };

//   const currentStep = steps[oneStep];
//   const currentStepError =
//     currentStep &&
//     stepsErrors?.[currentStep.key] &&
//     Object.keys(stepsErrors[currentStep.key]).length > 0;

//   return (
//     <Box
//       sx={{
//         width: "100%",
//       }}
//     >
//       <Stepper
//         activeStep={oneStep}
//         alternativeLabel
//         sx={{
//           // Mobile
//           "@media (max-width: 770px)": {
//             "& .MuiStep-root": {
//               paddingLeft: "2px",
//               paddingRight: "2px",
//             },

//             "& .MuiStepLabel-label": {
//               display: "none",
//             },

//             "& .MuiStepIcon-root": {
//               fontSize: "1.7rem",
//             },

//             "& .MuiStepConnector-line": {
//               borderTopWidth: "2px",
//             },
//           },

//           // Większe ekrany
//           "@media (min-width: 771px)": {
//             "& .MuiStepLabel-label": {
//               fontSize: "0.9rem",
//             },
//           },
//         }}
//       >
//         {steps.map((stepItem, index) => {
//           const stepError = stepsErrors?.[stepItem.key];

//           const hasError = stepError && Object.keys(stepError).length > 0;

//           const isLocked = index > oneStep && !canGoNext[oneStep];

//           return (
//             <Step
//               key={stepItem.id}
//               onClick={() => !isLocked && handleStepClick(index)}
//               sx={{
//                 cursor: isLocked ? "not-allowed !important" : "pointer",
//               }}
//             >
//               <StepLabel
//                 error={hasError || undefined}
//                 sx={{
//                   cursor: isLocked ? "not-allowed !important" : "pointer",

//                   "& .MuiStepLabel-label": {
//                     color: hasError
//                       ? "#d32f2f"
//                       : isLocked
//                         ? "var(--text-muted)"
//                         : "var(--text-base)",

//                     opacity: isLocked ? 0.5 : 1,

//                     "&.Mui-active": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
//                     },

//                     "&.Mui-completed": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
//                     },
//                   },

//                   "& .MuiStepIcon-root": {
//                     color: isLocked
//                       ? "var(--border-light)"
//                       : hasError
//                         ? "#d32f2f"
//                         : "var(--border-light)",

//                     opacity: isLocked ? 0.5 : 1,

//                     "&.Mui-active": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
//                     },

//                     "&.Mui-completed": {
//                       color: hasError ? "#d32f2f" : "var(--primary)",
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

//       {/* Informacja o aktualnym kroku tylko na małych ekranach */}
//       {currentStep && (
//         <Box
//           sx={{
//             display: "none",

//             "@media (max-width: 770px)": {
//               display: "flex",
//               flexDirection: "column",
//               alignItems: "center",
//               textAlign: "center",
//               marginTop: "0.75rem",
//             },
//           }}
//         >
//           <Typography
//             variant="body2"
//             sx={{
//               color: "var(--text-muted)",
//               fontSize: "0.8rem",
//               marginBottom: "0.15rem",
//             }}
//           >
//             Krok {oneStep + 1} z {steps.length}
//           </Typography>

//           <Typography
//             variant="body1"
//             sx={{
//               fontWeight: 600,
//               color: currentStepError ? "#d32f2f" : "var(--text-base)",
//             }}
//           >
//             {currentStep.label}
//           </Typography>
//         </Box>
//       )}
//     </Box>
//   );
// }

// export default MultiStepper;
