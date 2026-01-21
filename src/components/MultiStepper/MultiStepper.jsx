import Box from "@mui/material/Box";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";

function MultiStepper({ steps, oneStep, onOneStep, canGoNext }) {

  const handleStepClick = (targetIndex) => {
    // 1. Pozwól wrócić do poprzednich kroków bez walidacji
    if (targetIndex < oneStep) {
      onOneStep(targetIndex);
      return;
    }

    // 2. Blokada skoku o więcej niż 1 krok do przodu (opcjonalnie)
    // Jeśli chcesz pozwolić na skok tylko o jeden krok dalej:
    if (targetIndex === oneStep + 1 && canGoNext[oneStep]) {
      onOneStep(targetIndex);
    }
    // Jeśli chcesz pozwolić na dowolny skok do przodu, o ile obecny krok jest OK:
    else if (targetIndex > oneStep && canGoNext[oneStep]) {
      onOneStep(targetIndex);
    }
  };

  return (
    <Box sx={{ width: "100%", marginBottom: "2rem" }}>
      <Stepper activeStep={oneStep} alternativeLabel>
        {steps.map((stepItem, index) => {
          // Sprawdzamy, czy krok jest zablokowany (jest dalej niż obecny i obecny nie jest gotowy)
          const isLocked = index > oneStep && !canGoNext[oneStep];

          return (
            <Step
              key={stepItem.id}
              onClick={() => !isLocked && handleStepClick(index)}
              sx={{
                cursor: isLocked ? "not-allowed !important" : "pointer",
              }}
            >
              <StepLabel
                sx={{
                  cursor: isLocked ? "not-allowed !important" : "pointer",
                  // Stylizacja tekstu
                  "& .MuiStepLabel-label": {
                    color: "var(--text-muted)",
                    fontWeight: 500,
                    opacity: isLocked ? 0.5 : 1, // Wizualne wyszarzenie zablokowanego kroku
                    "&.Mui-active": { color: "var(--primary)" },
                    "&.Mui-completed": { color: "var(--primary)" },
                  },
                  // Stylizacja ikony
                  "& .MuiStepIcon-root": {
                    color: "var(--border-light)",
                    opacity: isLocked ? 0.5 : 1,
                    "&.Mui-active": { color: "var(--primary)" },
                    "&.Mui-completed": { color: "var(--primary)" },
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
