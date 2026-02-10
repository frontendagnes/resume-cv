import Home from "./src/components/Home/Home";
import Resume from "./src/components/Resume/Resume";
import Registration from "./src/components/Authorization/Registration/Registration";
import ForgotPassword from "./src/components/Authorization/ForgotPassword/ForgotPassword";
import ResetPassword from "./src/components/Authorization/ResetPassword/ResetPassword";
// import Settings from "./src/components/Menu/Settings/Settings";
import Layout from "./src/components/Layout/Layout";
import MyResume from "./src/components/MyResume/MyResume";
import ResetEmail from "./src/components/Authorization/ResetEmail/ResetEmail";
import ChangePassword from "./src/components/Authorization/ChangePassword/ChangePassword";
import UserGallery from "./src/components/UserGallery/UserGallery";
import PersonalData from "./src/components/PersonalData/PersonalData";
import ViewResume from "./src/components/ViewResume/ViewResume";
import DeleteAccount from "./src/components/DeleteAccount/DeleteAccount";
import ChangeAvatar from "./src/components/ChangeAvatar/ChangeAvatar";
export const routesConfig = {
  home: {
    index: true,
    path: "/",
    element: <Home />,
  },
  registration: {
    path: "/registration",
    element: <Registration />,
  },
  resume: {
    path: "/resume",
    element: (
      <Layout>
        <Resume />
      </Layout>
    ),
  },
  forgotPassword: {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  resetPassword: {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  resetEmail: {
    path: "/reset-email",
    element: (
      <Layout>
        <ResetEmail />
      </Layout>
    ),
  },
  changePassword: {
    path: "/change-password",
    element: (
      <Layout>
        <ChangePassword />
      </Layout>
    ),
  },
  myResume: {
    path: "/my-resume",
    element: (
      <Layout>
        <MyResume />
      </Layout>
    ),
  },
  myGallery: {
    path: "/my-gallery",
    element: (
      <Layout>
        <UserGallery />
      </Layout>
    ),
  },
  personalData: {
    path: "/personal-data",
    element: (
      <Layout>
        <PersonalData />
      </Layout>
    ),
  },
  viewResume: {
    path: "/preview/:id",
    element: (
      <Layout>
        <ViewResume />
      </Layout>
    ),
  },
  removeAccount: {
    path: "/remove-account",
    element: (
      <Layout>
        <DeleteAccount />
      </Layout>
    ),
  },
  ChangeAvatar: {
    path: "/change-avatar",
    element: (
      <Layout>
        <ChangeAvatar />
      </Layout>
    ),
  },
  // element: ({ invoices }) => (
  //   <Layout>
  //     <SelectYearHeader />
  //     <Invoices data={invoices} />
  //   </Layout>
  // ),
};
