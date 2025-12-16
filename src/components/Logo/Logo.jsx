import "./Logo.css"
import { useNavigate } from "react-router-dom";
import logo from "@/assets/cv-logo.webp";

function Logo({
  position = "inherit",
  top = "10px",
  left = "20px",
  right = "0px",
  bottom = "0px",
  width = "150px",
  margin = "0",
  className = "",
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/");
  };

  const logoStyle = {
    position: position,
    top: top,
    left: left,
    right: right,
    margin: margin,
    bottom: bottom,
  };

  const imageStyle = {
    width: width,
    height: "auto",
  };

  return (
    <div className={`logo ${className}`} style={logoStyle}>
      <img
        className="app__logo"
        src={logo}
        alt="CV Generator Logo"
        onClick={handleClick}
        style={imageStyle}
      />
    </div>
  );
}

export default Logo;
