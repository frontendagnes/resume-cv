import "./CookieConsent.css";
import CookieConsent from "react-cookie-consent";

function Cookies() {
  return (
    <CookieConsent
      location="bottom"
      buttonText="Rozumiem"
      style={{ background: "#7b1fa2b7", fontSize: "0.8rem" }}
      buttonStyle={{
        color: "var(--text-muted)",
        fontSize: "0.8rem",
        background: "var(--primary-light)",
        borderRadius: "5px",
        padding: "10px 15px",
      }}
      expires={30}
    >
      Strona wykorzystuje pliki cookies. Korzystając ze strony wyrażasz zgodę na
      wykorzystywanie plików cookies
    </CookieConsent>
  );
}

export default Cookies;
