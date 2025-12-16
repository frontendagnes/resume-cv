import { useState, useEffect } from "react";
import "./Home.css";
import { useStateValue } from "../../state/StateProvider";
import { ALERT_ERROR } from "../../state/actionTypes";
import { renderLoader } from "../../utility/renderLoader/renderLoader";
// components
import Resume from "../Resume/Resume";
import Authorization from "../Authorization/Authorization";
import DatabaseConfig from "../DatabaseConfig/DatabaseConfig";
import Layout from "../Layout/Layout";

function Home() {
  const [{ user }, dispatch] = useStateValue();
  const [isDbConfigured, setIsDbConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_APP_BASE_URL;

  const checkDbStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/api/status`);
      const data = await response.json();
      setIsDbConfigured(data.status === "READY");
      setLoading(false);
    } catch (error) {
      console.error(
        "Błąd podczas sprawdzania konfiguracji bazy danych:",
        error
      );
      dispatch({
        type: ALERT_ERROR,
        item: `Nie można połączyć się z serwerem. ${error}`,
      });
      setLoading(false);
    }
  };

  useEffect(() => {
    checkDbStatus();
  }, []);

  if (loading) return renderLoader();

  if (!isDbConfigured) {
    return <DatabaseConfig onConfigured={checkDbStatus} />;
  }
  if (!user.userId) {
    return <Authorization />;
  }

  return (
    <Layout>
      <Resume />
    </Layout>
  );
}

export default Home;
