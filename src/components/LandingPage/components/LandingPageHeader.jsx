import { Link } from "react-router-dom";
//mui
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
//components
import Logo from "../../Logo/Logo";

function LandingPageHeader({
  closeMenu,
  menuOpen,
  setMenuOpen,
  handleSectionClick,
}) {
  return (
    <header className="landingPage__navbar">
      <div className="landingPage__container landingPage__navContent">
        <Link to="/" className="landingPage__logo" onClick={closeMenu}>
          <span className="landingPage__logoIcon">
            <Logo />
          </span>
          <span>Resume Creator</span>
        </Link>
        <nav
          className={`landingPage__navLinks ${
            menuOpen ? "landingPage__navLinks--open" : ""
          }`}
        >
          <a
            href="#funkcje"
            onClick={(event) => handleSectionClick(event, "funkcje")}
          >
            Funkcje
          </a>
          <a
            href="#jak-dziala"
            onClick={(event) => handleSectionClick(event, "jak-dziala")}
          >
            Jak to działa?
          </a>
          <a
            href="#o-aplikacji"
            onClick={(event) => handleSectionClick(event, "o-aplikacji")}
          >
            O aplikacji
          </a>
          <Link
            to="/app"
            className="landingPage__mobileLogin"
            onClick={closeMenu}
          >
            Zaloguj się
          </Link>
        </nav>
        <div className="landingPage__navActions">
          <Link
            to="/app"
            className="landingPage__button landingPage__button--small"
          >
            Zaloguj się
          </Link>
        </div>
        <button
          type="button"
          className="landingPage__menuButton"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
    </header>
  );
}

export default LandingPageHeader;
