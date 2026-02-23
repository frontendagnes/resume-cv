import CloseIcon from "@mui/icons-material/Close";
import ButtonApp from "../../ButtonApp/ButtonApp";
function Step1Header({ formData, clearSelection }) {
  return (
    <div className="step1__header">
      {!formData.selectedImage?.id ? (
        <p className="step-info">
          Wybierz zdjęcie ze swojej galerii lub wgraj nowe. Możesz też pominąć
          ten krok, aby stworzyć CV bez zdjęcia.
        </p>
      ) : (
        <div className="step1__selected-info">
          <span>Wybrano zdjęcie do dokumentu</span>
          {formData.selectedImage?.imagePath && (
            <img src={formData.selectedImage?.imagePath} />
          )}
          <ButtonApp
            onClick={clearSelection}
            text="Usuń z CV"
            variant="outline"
            startIcon={<CloseIcon />}
            style={{ height: "35px", fontSize: "0.8rem" }}
          />
        </div>
      )}
    </div>
  );
}

export default Step1Header;
