import "./OfflineAlert.css";

import useOnlineStatus from "../../hooks/useOnlineStatus";

function OfflineAlert({ content }) {
  const isOnline = useOnlineStatus();

  return (
    <div
      className={`${isOnline ? "offlineAlert__status" : "offlineAlert__status--offline"}`}
    >
      <p className="offlineAlert__message">
        Jesteś offline. Zmiany zostaną zapisane lokalnie i zsynchronizowane z
        serwerem, gdy połączenie zostanie przywrócone.
      </p>
      {content && <p className="offlineAlert__alert">{content}</p>}
    </div>
  );
}

export default OfflineAlert;
