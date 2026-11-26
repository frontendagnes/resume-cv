import { Link } from "react-router-dom";
//mui
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
function LandingPageFooter() {
  return (
    <footer className="landingPage__footer">
      <div className="landingPage__container landingPage__footerContent">
        <Link to="/" className="landingPage__logo landingPage__logo--footer">
          <span className="landingPage__logoIcon">
            <DescriptionOutlinedIcon />
          </span>
          <span>Resume Creator</span>
        </Link>
        <p>
          © {new Date().getFullYear()} Resume Creator. Wszelkie prawa
          zastrzeżone.
        </p>
        <div className="landingPage__footerLinks">
          <Link to="/app">Logowanie</Link>
          <Link to="/registration">Rejestracja</Link>
        </div>
      </div>
    </footer>
  );
}

export default LandingPageFooter;
