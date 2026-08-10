import "./Logo.css";
import { useNavigate } from "react-router-dom";

function Logo({
  position = "inherit",
  top = "10px",
  left = "20px",
  right = "0px",
  bottom = "0px",
  width = "60px",
  margin = "0",
  className = "",
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/resume");
  };

  const logoStyle = {
    position,
    top,
    left,
    right,
    margin,
    bottom,
  };

  const imageStyle = {
    width,
    height: "auto",
    cursor: "pointer", // Kursor rączki przy najechaniu
  };

  return (
    <div className={`logo ${className}`} style={logoStyle}>
      <img
        className="app__logo"
        src="/cv-logo.webp" // Odwołanie do public/cv-logo.webp
        alt="CV Generator Logo"
        onClick={handleClick}
        style={imageStyle}
      />
    </div>
  );
}

export default Logo;
