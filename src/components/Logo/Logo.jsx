import { useNavigate } from "react-router-dom";
import logo from "@/assets/cv-logo.webp";

// Dodaj nowe propsy, np. width, margin, i rozszerz istniejący position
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

  // Użyj obiektu style do przekazania stylów
  const logoStyle = {
    position: position,
    top: top,
    left: left,
    right: right,
    bottom: bottom,
  };

  const imageStyle = {
    // Przekazywanie width bezpośrednio do elementu <img>
    width: width,
    // Dodatkowo możesz ustawić height: 'auto' dla zachowania proporcji
    height: "auto",
  };

  return (
    <div
      // Zamiast klasy 'logo' możesz użyć ogólnej nazwy i przekazać style inline
      // Możesz też dodać klasę z propsa, jeśli potrzebne są style niezwiązane z wielkością/pozycją
      className={`logo ${className}`}
      style={logoStyle}
    >
      <imgaq

        className="app__logo"
        src={logo}
        alt="CV Generator Logo"
        onClick={handleClick}
        style={imageStyle} // Dodanie stylów dla obrazka
      />
    </div>
  );
}

export default Logo;
