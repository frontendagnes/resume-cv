import "./HeroWrapper.css";
import useSyncStatus from "../../hooks/useSyncStatus";
import useOnlineStatus from "../../hooks/useOnlineStatus.js";
//componets
import SyncBadge from "../SyncBadge/SyncBadge";
import ResumeAnimation from "../BackgroundAnimation/ResumeAnimation";
function HeroWrapper({ children }) {
  const { syncState } = useSyncStatus();
  const isOffline = useOnlineStatus();
  return (
    <header className="heroWrapper">
      <ResumeAnimation />
      {children}

      <div
        className={`heroWrapper__syncBadge ${!isOffline ? "isVisible" : ""}`}
      >
        <SyncBadge syncState={syncState} />
      </div>
    </header>
  );
}

export default HeroWrapper;
