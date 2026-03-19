import "./PersonalDataHero.css";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
//components
import ResumeAnimation from "../BackgroundAnimation/ResumeAnimation";
import ButtonApp from "../ButtonApp/ButtonApp";
import Illustration from "./Illustration/Illustration";
function PersonalDataHero({ openModal }) {
  return (
    <div className="personalDataHero">
      <ResumeAnimation />
      <div className="personalDataHeroContent">
        <div className="hero-left">
          <h1>Twoje dane osobowe</h1>
          <p>Uzupełnij dane, które pojawią się w Twoim CV</p>

          <ButtonApp
            onClick={openModal}
            text="Dodaj osobę"
            startIcon={<AddCircleOutlineIcon />}
          />
        </div>

        <div className="hero-right">
          <Illustration />
        </div>
      </div>
    </div>
  );
}

export default PersonalDataHero;
