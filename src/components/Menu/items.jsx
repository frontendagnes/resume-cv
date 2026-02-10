import { href } from "react-router-dom";

export const menuItems = [
  {
    id: 1,
    name: "Moje CV",
    href: "/resume",
  },
  // {
  //   id: 2,
  //   name: "Moje CV",
  //   href: "/my-resume",
  // },
  {
    id: 3,
    name: "Galeria",
    href: "/my-gallery",
  },
  {
    id: 4,
    name: "Dane personalne",
    href: "/personal-data",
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
        name: "Zmień Avatar",
        href: "/change-avatar",
      },
      {
        id: 19,
        name: "Usuń konto",
        href: "/remove-account",
      },
    ],
  },
];
