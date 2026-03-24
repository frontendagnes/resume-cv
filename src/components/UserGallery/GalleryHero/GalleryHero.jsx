import "./GalleryHero.css";
//components
import UploadImage from "../../UploadImage/UploadImage";
import HeroWrapper from "../../HeroWraper/HeroWrapper.jsx";
import HeroIllustration from "../HeroIllustration/HeroIllustration.jsx";

function GalleryHero({
  handleSubmit,
  handleImageChange,
  preview,
  setPreview,
  uploadLoading,
  images,
}) {
  return (
    <div className="galeryHero">
      <HeroWrapper>
        <div className="gallery-hero__content">
          <div className="gallery-hero__text">
            <h1>Twoja Galeria</h1>
            <p>
              Zarządzaj swoimi zdjęciami profilowymi. Wgraj nowe zdjęcie, aby
              odświeżyć swój profil.
            </p>
            <div className="gallery-hero__stats">
              <span>
                Twoje zdjęcia: <strong>{images.length}</strong>
              </span>
            </div>
          </div>
          {/* <div className="gallery-hero__illustration">
            <HeroIllustration />
          </div> */}
        </div>

        <div className="gallery-hero__upload-card">
          <UploadImage
            handleSubmit={handleSubmit}
            handleImageChange={handleImageChange}
            preview={preview}
            onRemove={() => setPreview(null)}
            loading={uploadLoading}
          />
        </div>
      </HeroWrapper>
    </div>
  );
}

export default GalleryHero;
