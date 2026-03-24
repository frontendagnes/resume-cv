import "./HeroWrapper.css";

import ResumeAnimation from "../BackgroundAnimation/ResumeAnimation";
function HeroWrapper({ children }) {
  return (
    <header className="heroWrapper">
      <ResumeAnimation />
      {children}
    </header>
  );
}

export default HeroWrapper;
