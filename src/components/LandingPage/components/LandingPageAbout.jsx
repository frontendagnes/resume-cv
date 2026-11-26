import { Link } from "react-router-dom";
//mui
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
//components
import ResumeIllustration from "../ResumeIllustration/ResumeIllustration";

function LandingPageAbout() {
  return (
    <section className="landingPage__section" id="o-aplikacji" data-reveal="up">
      <div className="landingPage__container landingPage__about">
        <div className="landingPage__aboutIcon">
          <ResumeIllustration />
        </div>
        <div className="landingPage__aboutContent">
          <span className="landingPage__sectionEyebrow">
            TWOJE DOKUMENTY ZAWSZE POD RĘKĄ
          </span>
          <h2 className="landingPage__sectionTitle">
            Twórz, zapisuj i wracaj do swoich CV, kiedy chcesz.
          </h2>
          <p className="landingPage__sectionDescription">
            Resume Creator pozwala wygodnie zarządzać dokumentami, przechowywać
            dane i zdjęcia oraz kontynuować pracę nawet bez połączenia z
            Internetem.
          </p>
          <Link to="/app" className="landingPage__textLink">
            Zacznij korzystać
            <ArrowForwardIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default LandingPageAbout;
