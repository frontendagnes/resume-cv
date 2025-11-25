import Home from "./src/components/Home/Home";
import Resume from "./src/components/Resume/Resume";
import Authorization from "./src/components/Authorization/Authorization";
import Registration from "./src/components/Authorization/Registration/Registration";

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

    // element: ({ invoices }) => (
    //   <Layout>
    //     <SelectYearHeader />
    //     <Invoices data={invoices} />
    //   </Layout>
    // ),
  },
};
