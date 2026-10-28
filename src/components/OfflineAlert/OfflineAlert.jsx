import "./OfflineAlert.css";

import useOnlineStatus from "../../hooks/useOnlineStatus";

function OfflineAlert({ content }) {
  const isOnline = useOnlineStatus();

  return (
    <div
      className={`${isOnline ? "offlineAlert__status" : "offlineAlert__status--offline"}`}
    >
      <p>
        Jesteś offline. Zmiany zostaną zapisane lokalnie i zsynchronizowane z
        serwerem, gdy połączenie zostanie przywrócone.
      </p>
      {content && <p>{content}</p>}
    </div>
  );
}

export default OfflineAlert;
