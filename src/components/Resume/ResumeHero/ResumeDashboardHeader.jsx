import "./ResumeDashboardHeader.css";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import useSyncStatus from "../../../hooks/useSyncStatus.jsx";
//components
import ButtonApp from "../../ButtonApp/ButtonApp.jsx";
import ResumeAnimation from "../../BackgroundAnimation/ResumeAnimation.jsx";
import DocumentStack from "../../DocumentStack/DocumentStack.jsx";
import HeroWrapper from "../../HeroWraper/HeroWrapper.jsx";
import SyncBadge from "../../SyncBadge/SyncBadge.jsx";
function ResumeDashboardHeader({ cvCount, openAddModal }) {
  const { isOnline, syncState, setSyncState } = useSyncStatus();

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
      <div className="resume__hero-syncBadge">
        <SyncBadge syncState={syncState} />
      </div>
    </HeroWrapper>
  );
}

export default ResumeDashboardHeader;
