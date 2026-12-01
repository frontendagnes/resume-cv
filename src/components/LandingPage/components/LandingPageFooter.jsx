import { Link } from "react-router-dom";
import Logo from "../../Logo/Logo";
function LandingPageFooter() {
  return (
    <footer className="landingPage__footer">
      <div className="landingPage__container landingPage__footerContent">
        <Link to="/" className="landingPage__logo landingPage__logo--footer">
          <span className="landingPage__logoIcon">
            <Logo />
          </span>
          <span>Resume Creator</span>
        </Link>
        <p>
          © {new Date().getFullYear()} Resume Creator. Wszelkie prawa
          zastrzeżone.
        </p>
        <div className="landingPage__footerLinks">
          <Link to="/app">Logowanie / Rejestracja</Link>
        </div>
      </div>
    </footer>
  );
}

export default LandingPageFooter;
