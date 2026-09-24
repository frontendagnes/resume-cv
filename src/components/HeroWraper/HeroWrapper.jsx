import "./HeroWrapper.css";
import useSyncStatus from "../../hooks/useSyncStatus";
//componets
import SyncBadge from "../SyncBadge/SyncBadge";
import ResumeAnimation from "../BackgroundAnimation/ResumeAnimation";
function HeroWrapper({ children }) {
  const { syncState } = useSyncStatus();
  return (
    <header className="heroWrapper">
      <ResumeAnimation />
      {children}
      <div className="heroWrapper__syncBadge">
        <SyncBadge syncState={syncState} />
      </div>
    </header>
  );
}

export default HeroWrapper;
