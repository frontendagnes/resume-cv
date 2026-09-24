import "./ResumeDashboardHeader.css";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

//components
import ButtonApp from "../../ButtonApp/ButtonApp.jsx";
import DocumentStack from "../../DocumentStack/DocumentStack.jsx";
import HeroWrapper from "../../HeroWraper/HeroWrapper.jsx";
function ResumeDashboardHeader({ cvCount, openAddModal }) {
  return (
    <HeroWrapper>
      <div className="resume__hero-content">
        <div className="resume__hero-text">
          <div className="resume__stats-badge">
            <span>
              Twoje dokumenty: <strong>{cvCount || 0}</strong>
            </span>
          </div>
          <h1>Kreator Profesjonalnego CV</h1>
          <p>Zarządzaj swoimi dokumentami i twórz nowe w kilka minut.</p>
        </div>
        <div className="resume__hero-action">
          <ButtonApp
            text="STWÓRZ NOWE CV"
            onClick={openAddModal}
            startIcon={<AddCircleOutlineIcon />}
            className="resume__btn-main"
          />
        </div>
      </div>
      <DocumentStack />
    </HeroWrapper>
  );
}

export default ResumeDashboardHeader;
