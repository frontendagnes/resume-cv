import Home from "./src/components/Home/Home";
import Resume from "./src/components/Resume/Resume";
import Authorization from "./src/components/Authorization/Authorization";
import Registration from "./src/components/Authorization/Registration/Registration";
import ForgotPassword from "./src/components/Authorization/ForgotPassword/ForgotPassword";
import ResetPassword from "./src/components/Authorization/ResetPassword/ResetPassword";
export const routesConfig = {
  home: {
    index: true,
    path: "/",
    element: <Home />,
  },
  authorization: {
    path: "/authorization",
    element: <Authorization />,
  },
  registration: {
    path: "/registration",
    element: <Registration />,
  },
  resume: {
    path: "/resume",
    element: <Resume />,
  },
  forgotPassword: {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  resetPassword: {
    path: "/reset-password",
    element: <ResetPassword />,
  },

  // element: ({ invoices }) => (
  //   <Layout>
  //     <SelectYearHeader />
  //     <Invoices data={invoices} />
  //   </Layout>
  // ),
};
