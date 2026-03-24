import "./PersonalDataHero.css";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
//components
import ButtonApp from "../ButtonApp/ButtonApp";
import Illustration from "./Illustration/Illustration";
import HeroWrapper from "../HeroWraper/HeroWrapper";
function PersonalDataHero({ openModal }) {
  return (
    <HeroWrapper>
      <div className="personalDataHeroContent">
        <div className="hero-left">
          <h1>Twoje dane osobowe</h1>
          <p>Uzupełnij dane, które pojawią się w Twoim CV</p>

          <ButtonApp
            onClick={openModal}
            text="Dodaj dane"
            startIcon={<AddCircleOutlineIcon />}
          />
        </div>

        <div className="hero-right">
          <Illustration />
        </div>
      </div>
    </HeroWrapper>
  );
}

export default PersonalDataHero;
