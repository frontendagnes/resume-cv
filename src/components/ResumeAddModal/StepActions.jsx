import ButtonApp from "../ButtonApp/ButtonApp";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import SaveIcon from "@mui/icons-material/Save";
function StepActions({ step, stepsLength, onPrev, onNext, canNext, isEdit }) {
  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onPrev();
  };

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onNext();
  };
  return (
    <div className="modal__actions">
      {step > 0 && (
        <ButtonApp
          startIcon={<ArrowBackIosNewIcon />}
          type="button"
          onClick={handlePrev}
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

      {step < stepsLength - 1 ? (
        <ButtonApp
          endIcon={<NavigateNextIcon />}
          type="button"
          onClick={handleNext}
          disabled={!canNext[step]}
          text="Następny"
        />
      ) : (
        <ButtonApp
          startIcon={<SaveIcon />}
          type="submit"
          text={isEdit ? "Edytuj" : "Zapisz dane"}
        />
      )}
    </div>
  );
}

export default StepActions;
