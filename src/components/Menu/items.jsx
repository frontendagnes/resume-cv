export const menuItems = [
  {
    id: 1,
    name: "Stwórz CV",
    href: "/resume",
  },
  // {
  //   id: 2,
  //   name: "Moje CV",
  //   href: "/my-resume",
  // },
  {
    id: 3,
    name: "Moja Galeria",
    href: "/my-gallery",
  },
  {
    id: 10,
    name: "Ustawienia",
    href: "#",
    submenu: [
      {
        id: 1,
        name: "Zmień hasło",
        href: "/change-password",
      },
      {
        id: 2,
        name: "Zmień adres email",
        href: "/reset-email",
      },
      {
        id: 3,
        name: "Dane personalene",
        href: "/personal-data",
      },
    ],
  },
];
