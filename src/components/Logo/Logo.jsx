import "./Logo.css";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/cv-logo.webp";

function Logo({ position = "inherit" }) {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate("/");
  };
  return (
    <div className="logo" style={{ position: position }}>
      <img
        className="app__logo"
        src={logo}
        alt="CV Generator Logo"
        onClick={handleClick}
      />
    </div>
  );
}

export default Logo;
