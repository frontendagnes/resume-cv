import CloseIcon from "@mui/icons-material/Close";
import ButtonApp from "../../ButtonApp/ButtonApp";
import useGalleryImage from "../../../hooks/useGalleryImage";

function Step1Header({ formData, clearSelection }) {
  const imageId = formData.selectedImage?.id;
  const imagePath = formData.selectedImage?.imagePath;

  const { imageSrc } = useGalleryImage(imageId, imagePath);

  return (
    <div className="step1__header">
      {!imageId ? (
        <p className="step-info">
          Wybierz zdjęcie ze swojej galerii lub wgraj nowe. Możesz też pominąć
          ten krok, aby stworzyć CV bez zdjęcia.
        </p>
      ) : (
        <div className="step1__selected-info">
          <span>Wybrano zdjęcie do dokumentu</span>

          {imageSrc && <img src={imageSrc} alt="Wybrane zdjęcie do CV" />}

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
