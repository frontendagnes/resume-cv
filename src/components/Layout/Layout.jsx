import Header from "../Header/Header";
import SessionTimer from "../Authorization/SessionTimer/SesionTimer";
function Layout({ children }) {
  return (
    <>
      <Header />
      <SessionTimer />
      {children}
      {/* <Footer /> */}
    </>
  );
}

export default Layout;
