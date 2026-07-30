// src/components/SyncBadge/SyncBadge.jsx
import { useEffect, useState } from "react";
import "./SyncBadge.css";

// mui
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import SyncIcon from "@mui/icons-material/Sync";
import CloudOffOutlinedIcon from "@mui/icons-material/CloudOffOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import EditNoteIcon from "@mui/icons-material/EditNote";

function SyncBadge({ syncState, variant = "dashboard" }) {
  const [isVisible, setIsVisible] = useState(true);

  const editorConfig = {
    idle: {
      label: "Brak zmian",
      icon: <EditNoteIcon fontSize="small" />,
      className: "sync-badge--idle",
    },
    syncing: {
      label: "Zapisywanie...",
      icon: <SyncIcon fontSize="small" className="sync-badge__spin" />,
      className: "sync-badge--syncing",
    },
    synced: {
      label: "Zapisano",
      icon: <CloudDoneOutlinedIcon fontSize="small" />,
      className: "sync-badge--synced",
    },
    offline: {
      label: "Zapisano lokalnie",
      icon: <SaveOutlinedIcon fontSize="small" />,
      className: "sync-badge--offline",
    },
  };

  const dashboardConfig = {
    idle: {
      label: "Zsynchronizowano",
      icon: <CloudDoneOutlinedIcon fontSize="small" />,
      className: "sync-badge--synced",
    },
    synced: {
      label: "Zsynchronizowano",
      icon: <CloudDoneOutlinedIcon fontSize="small" />,
      className: "sync-badge--synced",
    },
    syncing: {
      label: "Synchronizacja...",
      icon: <SyncIcon fontSize="small" className="sync-badge__spin" />,
      className: "sync-badge--syncing",
    },
    offline: {
      label: "Tryb offline",
      icon: <CloudOffOutlinedIcon fontSize="small" />,
      className: "sync-badge--offline",
    },
  };

  const config = variant === "editor" ? editorConfig : dashboardConfig;
  const current = config[syncState] || config.idle;

  // Obsługa zanikania badge'a w edytorze
  useEffect(() => {
    // W dashboardzie badge ma być widoczny zawsze
    if (variant === "dashboard") {
      setIsVisible(true);
      return;
    }

    // Gdy rozpoczynamy zapis lub jesteśmy offline - natychmiast pokaż badge
    if (syncState === "syncing" || syncState === "offline") {
      setIsVisible(true);
      return;
    }

    // Gdy status przejdzie w 'synced' lub 'idle' - dajemy użytkownikowi 3 sekundy na zauważenie komunikatu, po czym go wygaszamy
    if (syncState === "synced" || syncState === "idle") {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [syncState, variant]);

  return (
    <div
      className={`sync-badge ${current.className} ${!isVisible ? "sync-badge--fade" : ""}`}
      title={current.label}
    >
      <span className="sync-badge__icon">{current.icon}</span>
      <span className="sync-badge__text">{current.label}</span>
    </div>
  );
}

export default SyncBadge;
