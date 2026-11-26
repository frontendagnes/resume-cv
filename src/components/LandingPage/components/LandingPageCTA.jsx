import {Link} from "react-router-dom";
//mui
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
function LandingPageCTA() {
  return (
    <section className="landingPage__cta" data-reveal="up">
      <div className="landingPage__container">
        <AutoAwesomeOutlinedIcon className="landingPage__ctaIcon" />
        <h2>Twoje doświadczenie zasługuje na dobrą prezentację.</h2>
        <p>Zrób pierwszy krok i przygotuj CV, które pokaże Twój potencjał.</p>
        <Link
          to="/registration"
          className="landingPage__button landingPage__button--white"
        >
          Stwórz swoje CV
          <ArrowForwardIcon />
        </Link>
      </div>
    </section>
  );
}

export default LandingPageCTA;