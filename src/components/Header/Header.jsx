import "./Header.css";
//components
import Logo from "../Logo/Logo";
import Menu from "../Menu/Menu";
import UserZone from "../UserZone/UserZone";

function Header() {
  return (
    <div className="header">
      <Logo />
      <Menu />
      <UserZone />
    </div>
  );
}

export default Header;
