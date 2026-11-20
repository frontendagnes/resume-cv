import { useState, useEffect, useCallback } from "react";
import "./Home.css";
import { useStateValue } from "../../state/StateProvider";
import { ALERT_ERROR } from "../../state/actionTypes";
import { renderLoader } from "../../utility/renderLoader/renderLoader";

// components
import Resume from "../Resume/Resume";
import Authorization from "../Authorization/Authorization";
import DatabaseConfig from "../DatabaseConfig/DatabaseConfig";
import Layout from "../Layout/Layout";

const DB_CONFIG_CACHE_KEY = "db_configured";

function Home() {
  const [{ user }, dispatch] = useStateValue();

  const [isDbConfigured, setIsDbConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_APP_BASE_URL;

  const checkDbStatus = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/status`);

      if (!response.ok) {
        throw new Error(`Błąd HTTP: ${response.status}`);
      }

      const data = await response.json();
      const isReady = data.status === "READY";

      setIsDbConfigured(isReady);

      if (isReady) {
        localStorage.setItem(DB_CONFIG_CACHE_KEY, "READY");
      } else {
        localStorage.removeItem(DB_CONFIG_CACHE_KEY);
      }
    } catch (error) {
      console.warn("Nie można sprawdzić konfiguracji bazy danych:", error);

      const cachedDbStatus = localStorage.getItem(DB_CONFIG_CACHE_KEY);

      if (cachedDbStatus === "READY") {
        console.log(
          "Przywracam zapamiętany stan konfiguracji bazy danych (offline).",
        );

        setIsDbConfigured(true);
      } else {
        dispatch({
          type: ALERT_ERROR,
          item: "Nie można połączyć się z serwerem i nie znaleziono zapamiętanej konfiguracji bazy danych.",
        });

        setIsDbConfigured(false);
      }
    } finally {
      setLoading(false);
    }
  }, [API_URL, dispatch]);

  useEffect(() => {
    checkDbStatus();
  }, [checkDbStatus]);

  if (loading) return renderLoader();

  if (!isDbConfigured) {
    return <DatabaseConfig onConfigured={checkDbStatus} />;
  }

  if (!user?.userId) {
    return <Authorization />;
  }

  return (
    <Layout>
      <Resume />
    </Layout>
  );
}

export default Home;
