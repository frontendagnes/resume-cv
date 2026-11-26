import { Link } from "react-router-dom";
//mui
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";

function LandingPageHero({ handleSectionClick }) {
  return (
    <section className="landingPage__hero">
      <div className="landingPage__container landingPage__heroContent">
        <div className="landingPage__heroText" data-reveal="left">
          <div className="landingPage__eyebrow">
            <span className="landingPage__eyebrowDot" />
            TWOJA KARIERA ZACZYNA SIĘ TUTAJ
          </div>
          <h1 className="landingPage__heroTitle">
            Twoje doświadczenie.
            <span> Twoje CV. Twoje możliwości.</span>
          </h1>
          <p className="landingPage__heroDescription">
            Stwórz profesjonalne CV w prosty i wygodny sposób. Wybierz szablon,
            uzupełnij swoje doświadczenie i pokaż pracodawcom to, co w Tobie
            najlepsze.
          </p>
          <div className="landingPage__heroActions">
            <Link to="/app" className="landingPage__button">
              Stwórz swoje CV
              <ArrowForwardIcon />
            </Link>
            <a
              href="#jak-dziala"
              onClick={(event) => handleSectionClick(event, "jak-dziala")}
              className="landingPage__button landingPage__button--outline"
            >
              Poznaj możliwości
            </a>
          </div>
          <div className="landingPage__heroBenefits">
            <span>
              <CheckCircleOutlineIcon />
              Prosta obsługa
            </span>
            <span>
              <CheckCircleOutlineIcon />
              Wygodna edycja
            </span>
            <span>
              <CheckCircleOutlineIcon />
              Dostęp offline
            </span>
          </div>
        </div>
        {/* WIZUALIZACJA CV */}
        <div className="landingPage__heroVisual" data-reveal="right">
          <div className="landingPage__visualGlow" />
          <div className="landingPage__resumeMockup">
            <div className="landingPage__mockupHeader">
              <div className="landingPage__mockupAvatar">
                <PersonOutlineIcon />
              </div>
              <div className="landingPage__mockupIdentity">
                <div className="landingPage__mockupName" />
                <div className="landingPage__mockupRole" />
              </div>
            </div>
            <div className="landingPage__mockupSection">
              <span>PROFIL ZAWODOWY</span>
              <div className="landingPage__mockupLine landingPage__mockupLine--wide" />
              <div className="landingPage__mockupLine" />
              <div className="landingPage__mockupLine landingPage__mockupLine--short" />
            </div>
            <div className="landingPage__mockupSection">
              <span>
                <WorkOutlineIcon /> DOŚWIADCZENIE
              </span>
              <div className="landingPage__mockupTimeline">
                <i />
                <div>
                  <div className="landingPage__mockupLine landingPage__mockupLine--wide" />
                  <div className="landingPage__mockupLine" />
                  <div className="landingPage__mockupLine landingPage__mockupLine--short" />
                </div>
              </div>
              <div className="landingPage__mockupTimeline">
                <i />
                <div>
                  <div className="landingPage__mockupLine landingPage__mockupLine--wide" />
                  <div className="landingPage__mockupLine landingPage__mockupLine--short" />
                </div>
              </div>
            </div>
            <div className="landingPage__mockupSection">
              <span>
                <SchoolOutlinedIcon /> WYKSZTAŁCENIE
              </span>
              <div className="landingPage__mockupLine landingPage__mockupLine--wide" />
              <div className="landingPage__mockupLine landingPage__mockupLine--short" />
            </div>
            <div className="landingPage__mockupSection">
              <span>UMIEJĘTNOŚCI</span>
              <div className="landingPage__mockupTags">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className="landingPage__floatingCard landingPage__floatingCard--top">
            <AutoAwesomeOutlinedIcon />
            <span>Profesjonalny wygląd</span>
          </div>
          <div className="landingPage__floatingCard landingPage__floatingCard--bottom">
            <CheckCircleOutlineIcon />
            <span>Gotowe do pobrania</span>
          </div>
        </div>
      </div>
    </section>
  );
}
export default LandingPageHero;
